import { KeyRound, Music2, Wind, LockKeyhole, Zap } from "lucide-react";
import Joystick from "./Joystick";

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function Hud({ hud, onWhistle, onInteract, onStun, onMove }) {
  const danger = hud.danger || 0;
  const noise = Math.round((hud.noise || 0) * 12);
  const whistleReady = (hud.whistle || 0) >= 1;
  const floorName = ["GROUND FLOOR", "UPPER FLOOR", "TOP FLOOR"][hud.floor] || "HOTEL";

  return (
    <div className="pointer-events-none absolute inset-0 select-none">
      <div className="absolute inset-0 transition-opacity duration-200" style={{ opacity: Math.min(1, danger * 1.15), background: "radial-gradient(ellipse at center, transparent 40%, rgba(150,8,24,0.6) 100%)" }} />

      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-6">
        <div className="hud-panel flex items-center gap-3 px-3 py-2">
          <KeyRound className="h-3.5 w-3.5 text-gold" />
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className={`h-2.5 w-2.5 rotate-45 border ${i < (hud.keys || 0) ? "border-gold bg-gold shadow-[0_0_10px_rgba(212,175,55,0.8)]" : "border-white/25 bg-transparent"}`} />
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-1">
          <div className="hud-panel px-4 py-2 font-mono text-sm tracking-[0.2em] text-white/85">{formatTime(hud.time || 0)}</div>
          <div className="font-mono text-[8px] uppercase tracking-[0.25em] text-white/40">{floorName}</div>
        </div>

        <div className="flex flex-col items-end gap-2">
          {hud.roomKey && <div className="hud-panel flex items-center gap-2 px-2.5 py-2 text-gold"><LockKeyhole className="h-3.5 w-3.5" /><span className="font-mono text-[9px] uppercase tracking-[0.15em]">Room key</span></div>}
          {hud.hasPistol && <div className="hud-panel flex items-center gap-2 px-2.5 py-2 text-sky-200"><Zap className="h-3.5 w-3.5" /><span className="font-mono text-[9px] uppercase tracking-[0.15em]">Q · {hud.stunAmmo} charge{hud.stunAmmo === 1 ? "" : "s"}</span></div>}
          <div className="hud-panel hidden items-center gap-2 px-3 py-2 sm:flex">
            <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-white/40">Noise</span>
            <div className="flex items-end gap-[3px]">
              {Array.from({ length: 12 }).map((_, i) => (
                <span key={i} className={`w-[3px] rounded-sm transition-all duration-150 ${i < noise ? i > 8 ? "bg-blood" : i > 5 ? "bg-[#c98a2a]" : "bg-white/60" : "bg-white/12"}`} style={{ height: `${5 + i * 0.8}px` }} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute left-1/2 top-1/2 h-[3px] w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/35" />
      {hud.spotted && <div className="absolute left-1/2 top-24 -translate-x-1/2"><span className="animate-flicker font-mono text-[10px] uppercase tracking-[0.5em] text-blood">he sees you</span></div>}

      {hud.stunned > 0 && <div className="absolute left-1/2 top-16 -translate-x-1/2 hud-panel px-3 py-2 text-center"><p className="font-mono text-[9px] uppercase tracking-[0.24em] text-sky-200">He is down</p><p className="mt-0.5 font-mono text-sm text-white">{Math.ceil(hud.stunned)}s</p></div>}

      {hud.unlock > 0 && <div className="absolute inset-x-0 bottom-40 flex justify-center px-6"><div className="hud-panel w-56 px-4 py-3"><p className="font-mono text-[9px] uppercase tracking-[0.3em] text-gold">Unlocking exit</p><div className="mt-2 h-1 w-full overflow-hidden bg-white/15"><div className="h-full bg-gold transition-[width] duration-100" style={{ width: `${Math.round(hud.unlock * 100)}%` }} /></div></div></div>}

      {hud.search > 0 && <div className="absolute inset-x-0 bottom-40 flex justify-center px-6"><div className="hud-panel w-56 px-4 py-3"><p className="font-mono text-[9px] uppercase tracking-[0.3em] text-gold">Searching</p><div className="mt-2 h-1 w-full overflow-hidden bg-white/15"><div className="h-full bg-gold transition-[width] duration-100" style={{ width: `${Math.round(hud.search * 100)}%` }} /></div></div></div>}

      {hud.prompt && <div className="absolute inset-x-0 bottom-28 flex justify-center px-6 sm:bottom-24"><div className="hud-panel flex items-center gap-3 px-4 py-2.5"><span className="grid h-6 w-6 place-items-center border border-white/30 font-mono text-[11px] text-white/80">E</span><span className="text-xs tracking-wide text-white/80">{hud.prompt}</span></div></div>}
      {hud.message && <div className="absolute inset-x-0 top-[30%] flex justify-center px-6"><div className="hud-panel max-w-md px-4 py-2.5 text-center text-xs leading-relaxed text-white/85">{hud.message}</div></div>}

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 sm:p-6">
        <div className="sm:hidden"><Joystick onMove={onMove} /></div>
        <div className="hidden flex-col gap-1 font-mono text-[9px] uppercase tracking-[0.22em] text-white/30 sm:flex"><span>WASD move · mouse look</span><span>Arrows look while hidden · E interact</span><span>F whistle · Ctrl sneak · Q stun</span></div>
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          {hud.prompt && <button type="button" onClick={onInteract} className="hud-panel min-w-28 border border-gold/30 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-gold sm:hidden">Interact</button>}
          {hud.hasPistol && hud.stunAmmo > 0 && <button type="button" onClick={onStun} className="hud-panel min-w-28 border border-sky-200/30 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-sky-100 sm:hidden">Stun · {hud.stunAmmo}</button>}
          <button type="button" onClick={onWhistle} className={`hud-panel flex items-center gap-2 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.28em] transition-colors ${whistleReady ? "text-white/80 hover:text-white" : "text-white/30"}`}>
            <Music2 className="h-3.5 w-3.5" /> Whistle <span className="hidden text-white/30 sm:inline">F</span>
          </button>
        </div>
      </div>
      {hud.hidden && <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center"><div className="flex items-center gap-2 text-white/40"><Wind className="h-4 w-4" /><span className="font-mono text-[10px] uppercase tracking-[0.4em]">holding your breath</span></div></div>}
    </div>
  );
}
