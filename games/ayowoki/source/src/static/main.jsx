import { Component, StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Route as IndexRoute } from "@/routes/index";
import { Route as PlayRoute } from "@/routes/play";

// Hash router: "#/" is the landing page, "#/play" the game. Anything else that starts with "#" but not "#/"
// (e.g. "#guest", "#survive") is an in-page anchor on the landing page and leaves the route alone.
const ROUTES = {
  "/": IndexRoute.options.component,
  "/play": PlayRoute.options.component,
};

function readPath(previous) {
  const hash = window.location.hash;
  if (hash === "" || hash === "#") return "/";
  if (hash.startsWith("#/")) return hash.slice(1).split("?")[0].replace(/\/+$/, "") || "/";
  return previous;
}

function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink px-6 text-center text-white">
      <div>
        <p className="font-display text-7xl text-blood">404</p>
        <p className="mt-3 text-sm text-white/60">That corridor does not exist.</p>
        <a href="#/" className="mt-6 inline-block font-mono text-[11px] uppercase tracking-[0.28em] text-white/70 hover:text-white">
          Back to the lobby
        </a>
      </div>
    </div>
  );
}

class Boundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="grid min-h-screen place-items-center bg-ink px-6 text-center text-white">
        <div>
          <p className="font-display text-4xl text-blood">Something went wrong</p>
          <p className="mx-auto mt-3 max-w-md font-mono text-xs text-white/50">{String(this.state.error?.message || this.state.error)}</p>
          <a href="#/" onClick={() => window.location.reload()} className="mt-6 inline-block font-mono text-[11px] uppercase tracking-[0.28em] text-white/70 hover:text-white">
            Reload
          </a>
        </div>
      </div>
    );
  }
}

function App() {
  const [path, setPath] = useState(() => readPath("/"));

  useEffect(() => {
    const onHash = () => setPath((prev) => readPath(prev));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    // New page -> top. If the page was opened on an in-page anchor (index.html#survive), scroll to it instead.
    const hash = window.location.hash;
    const anchor = hash && !hash.startsWith("#/") ? document.getElementById(hash.slice(1)) : null;
    if (anchor) anchor.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [path]);

  const Page = ROUTES[path];
  return <Boundary key={path}>{Page ? <Page /> : <NotFound />}</Boundary>;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
