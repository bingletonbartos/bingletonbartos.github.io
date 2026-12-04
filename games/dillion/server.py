#!/usr/bin/env python3
"""DILLION Fish Tank local Wi-Fi lobby server. Python 3 standard library only."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs
import json, secrets, socket, threading, time, mimetypes

HERE = Path(__file__).resolve().parent
INDEX = HERE / "index.html"
HOST = "0.0.0.0"
PORT = 8765
CLIENT_TTL = 240  # tolerate Safari background suspension for a few minutes
lock = threading.RLock()
clients = {}  # id -> {last, name, room, events: []}
rooms = {}    # id -> {name, password, host, members, board}


def send_event(client_id, event):
    c = clients.get(client_id)
    if c is not None:
        c["events"].append(event)
        if len(c["events"]) > 80:
            c["events"] = c["events"][-80:]


def roster(room):
    return [clients[mid]["name"] for mid in room["members"] if mid in clients]


def broadcast(room, event):
    for mid in list(room["members"]):
        send_event(mid, event)


def close_room(room_id, reason="host-left"):
    room = rooms.pop(room_id, None)
    if not room:
        return
    for mid in list(room["members"]):
        c = clients.get(mid)
        if c:
            c["room"] = None
            if mid != room["host"]:
                send_event(mid, {"t": "room-closed", "reason": reason})


def remove_client(client_id):
    c = clients.get(client_id)
    if not c:
        return
    room_id = c.get("room")
    if room_id and room_id in rooms:
        room = rooms[room_id]
        if room["host"] == client_id:
            close_room(room_id)
        else:
            room["members"] = [x for x in room["members"] if x != client_id]
            room["board"].pop(c.get("name", ""), None)
            broadcast(room, {"t": "roster", "r": roster(room)})
            broadcast(room, {"t": "board", "b": room["board"]})
    clients.pop(client_id, None)


def cleanup():
    now = time.time()
    for cid, c in list(clients.items()):
        if now - c["last"] > CLIENT_TTL:
            remove_client(cid)


def lobby_list():
    rows = []
    for rid, room in rooms.items():
        count = len([mid for mid in room["members"] if mid in clients])
        if count < 8:
            rows.append({"id": rid, "name": room["name"], "count": count,
                         "max": 8, "locked": bool(room["password"])})
    rows.sort(key=lambda r: r["name"].lower())
    return rows


class Handler(BaseHTTPRequestHandler):
    server_version = "DillionLAN/1.0"

    def log_message(self, fmt, *args):
        # Keep the host terminal readable; log only errors.
        if args and str(args[1]).startswith("4"):
            super().log_message(fmt, *args)

    def _headers(self, status=200, content_type="application/json; charset=utf-8"):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()

    def _json(self, data, status=200):
        raw = json.dumps(data, separators=(",", ":")).encode("utf-8")
        self._headers(status)
        self.wfile.write(raw)

    def _read_json(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length < 0 or length > 20000:
                return {}
            return json.loads(self.rfile.read(length).decode("utf-8") or "{}")
        except Exception:
            return {}

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path in ("/", "/index.html"):
            try:
                raw = INDEX.read_bytes()
            except OSError:
                self._headers(500, "text/plain; charset=utf-8")
                self.wfile.write(b"DILLION index.html is missing.")
                return
            self._headers(200, "text/html; charset=utf-8")
            self.wfile.write(raw)
            return
        if parsed.path == "/api/poll":
            cid = parse_qs(parsed.query).get("clientId", [""])[0]
            with lock:
                cleanup()
                c = clients.get(cid)
                if not c:
                    self._json({"ok": False}, 404)
                    return
                c["last"] = time.time()
                events = c["events"][:]
                c["events"].clear()
                result = {"ok": True, "events": events, "lobbies": lobby_list()}
            self._json(result)
            return
        if parsed.path == "/health":
            self._json({"ok": True, "service": "DILLION LAN lobby"})
            return
        self._json({"ok": False, "message": "Not found"}, 404)

    def do_POST(self):
        parsed = urlparse(self.path)
        data = self._read_json()
        if parsed.path == "/api/register":
            cid = secrets.token_urlsafe(18)
            with lock:
                cleanup()
                clients[cid] = {"last": time.time(), "name": "Diver", "room": None, "events": []}
            self._json({"ok": True, "clientId": cid})
            return
        if parsed.path == "/api/unregister":
            cid = str(data.get("clientId", ""))
            with lock:
                remove_client(cid)
            self._json({"ok": True})
            return
        if parsed.path != "/api/action":
            self._json({"ok": False, "message": "Not found"}, 404)
            return

        cid = str(data.get("clientId", ""))
        action = str(data.get("t", ""))
        with lock:
            cleanup()
            client = clients.get(cid)
            if not client:
                self._json({"ok": False, "message": "Your lobby connection expired. Press REFRESH."}, 404)
                return
            client["last"] = time.time()
            if action == "create":
                if client.get("room"):
                    self._json({"ok": False, "message": "Leave your current lobby first."}, 400)
                    return
                rid = secrets.token_urlsafe(7)
                name = str(data.get("name") or "Diver")[:16]
                pw = str(data.get("pw") or "")[:24]
                client["name"] = name
                room = {"name": name + "'s lobby", "password": pw, "host": cid,
                        "members": [cid], "board": {}}
                rooms[rid] = room
                client["room"] = rid
                send_event(cid, {"t": "created", "id": rid, "name": name, "r": [name]})
                self._json({"ok": True})
                return
            if action == "join":
                rid = str(data.get("id", ""))
                room = rooms.get(rid)
                if not room:
                    self._json({"ok": False, "message": "That lobby is no longer open. Refresh the list."}, 404)
                    return
                if client.get("room"):
                    self._json({"ok": False, "message": "Leave your current lobby first."}, 400)
                    return
                if len(room["members"]) >= 8:
                    self._json({"ok": False, "message": "That lobby is full."}, 400)
                    return
                if room["password"] and str(data.get("pw") or "") != room["password"]:
                    self._json({"ok": False, "message": "That lobby needs the correct password."}, 403)
                    return
                name = str(data.get("name") or "Diver")[:16]
                existing = set(roster(room))
                base, candidate, n = name, name, 2
                while candidate in existing:
                    suffix = " " + str(n)
                    candidate = base[:16-len(suffix)] + suffix
                    n += 1
                client["name"] = candidate
                client["room"] = rid
                room["members"].append(cid)
                send_event(cid, {"t": "joined", "id": rid, "name": candidate, "r": roster(room)})
                broadcast(room, {"t": "roster", "r": roster(room)})
                self._json({"ok": True})
                return
            if action == "leave":
                rid = client.get("room")
                if rid and rid in rooms:
                    room = rooms[rid]
                    if room["host"] == cid:
                        close_room(rid)
                    else:
                        room["members"] = [x for x in room["members"] if x != cid]
                        room["board"].pop(client.get("name", ""), None)
                        client["room"] = None
                        broadcast(room, {"t": "roster", "r": roster(room)})
                        broadcast(room, {"t": "board", "b": room["board"]})
                client["room"] = None
                self._json({"ok": True})
                return
            if action == "start":
                rid = client.get("room")
                room = rooms.get(rid)
                if not room or room["host"] != cid:
                    self._json({"ok": False, "message": "Only the lobby host can start the dive."}, 403)
                    return
                if len(room["members"]) < 2:
                    self._json({"ok": False, "message": "Wait for at least one friend to join."}, 400)
                    return
                seed = int(data.get("seed") or int(time.time() * 1000)) % 1000000000
                room["board"] = {}
                broadcast(room, {"t": "start", "seed": seed})
                self._json({"ok": True})
                return
            if action == "prog":
                rid = client.get("room")
                room = rooms.get(rid)
                if not room:
                    self._json({"ok": False, "message": "You are not in a lobby."}, 400)
                    return
                name = client.get("name", "Diver")
                try:
                    depth = max(0, min(100000, float(data.get("d", 0))))
                except Exception:
                    depth = 0
                room["board"][name] = {"d": depth, "done": bool(data.get("done")), "dq": bool(data.get("dq"))}
                broadcast(room, {"t": "board", "b": room["board"]})
                self._json({"ok": True})
                return
            self._json({"ok": False, "message": "Unknown lobby action."}, 400)


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("192.0.2.1", 80))
        return s.getsockname()[0]
    except OSError:
        try:
            return socket.gethostbyname(socket.gethostname())
        except OSError:
            return "<MAC-WI-FI-IP>"
    finally:
        s.close()


if __name__ == "__main__":
    if not INDEX.exists():
        raise SystemExit("index.html is missing. Keep server.py next to index.html.")
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    server.daemon_threads = True
    print("\nDILLION Fish Tank LAN lobby is running.")
    print("On each iPad connected to this same Wi-Fi, open Safari and go to:")
    print(f"    http://{lan_ip()}:{PORT}/")
    print("\nKeep this window open while everyone plays. Press Control+C to stop.\n")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nDILLION lobby server stopped.")
    finally:
        server.server_close()
