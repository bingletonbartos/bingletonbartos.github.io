import { Link } from "@tanstack/react-router";
import { ArrowLeft, KeyRound, RotateCcw, Skull, Search } from "lucide-react";

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

const CONTROLS = [
  ["WASD", "move"], ["Mouse", "look"], ["E", "interact / hide"],
  ["← / →", "look while hiding"], ["F", "whistle"], ["Shift", "sprint"], ["Ctrl", "sneak"], ["Q", "stun item"],
];

const LEVELS = [
  { id: "easy", title: "Easy", copy: "Slower patrols · forgiving detection · more room to hide" },
  { id: "normal", title: "Normal", copy: "Balanced speed · standard searching · steady pressure" },
  { id: "hard", title: "Hard", copy: "Sharper senses · faster pursuit · longer room searches" },
  { id: "nightmare", title: "Nightmare", copy: "Very fast · relentless searches · little warning" },
];

export default function Overlay({ phase, result, best, onStart, difficulty = "normal", onDifficultyChange }) {
  if (phase === "playing" || phase === "yanking" || phase === "jumpscare") return null;

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto bg-ink/85 px-4 py-6 backdrop-blur-sm sm:px-6">
      <div className="pointer-events-none absolute inset-0 grain-overlay opacity-[0.06]" />
      <div className="relative my-auto w-full max-w-3xl border border-white/10 bg-[#08080d]/95 p-6 shadow-[0_40px_120px_-40px_rgba(184,18,43,0.6)] sm:p-9">
        {phase === "intro" && (
          <Intro difficulty={difficulty} onDifficultyChange={onDifficultyChange} onStart={onStart} />
        )}
        {phase === "caught" && <Caught result={result} onStart={onStart} />}
        {phase === "escaped" && <Escaped result={result} best={best} onStart={onStart} />}
        <div className="mt-7 flex items-center justify-between border-t border-white/8 pt-5">
          <Link to="/" className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.28em] text-white/35 transition-colors hover:text-white/70">
            <ArrowLeft className="h-3 w-3" /> Leave
          </Link>
          <span className="font-mono text-[9px] uppercase tracking-[0.28em] text-white/20">Esc releases the mouse</span>
        </div>
      </div>
    </div>
  );
}

function Intro({ difficulty, onDifficultyChange, onStart }) {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.42em] text-blood">The Grand Meridian · night one</p>
      <h1 className="mt-3 font-display text-5xl uppercase leading-none tracking-tight text-white sm:text-7xl">Ayowoki</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/55">
        The hotel has three playable floors, guest suites with bathrooms, a dining room, a kitchen and two stairwells. Find the three exit keys, search drawers for the brass room key, and keep track of the thing roaming above you.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="border border-white/8 p-3">
          <KeyRound className="h-4 w-4 text-gold" />
          <p className="mt-2 text-xs font-semibold text-white/80">Explore</p>
          <p className="mt-1 text-[11px] leading-relaxed text-white/35">Search drawers and cabinets. The brass room key changes location each run.</p>
        </div>
        <div className="border border-white/8 p-3">
          <Skull className="h-4 w-4 text-blood" />
          <p className="mt-2 text-xs font-semibold text-white/80">Stay quiet</p>
          <p className="mt-1 text-[11px] leading-relaxed text-white/35">Hide under beds, tables, behind sofas or inside wardrobes. Wardrobes let you look left and right. Noise gives away your position.</p>
        </div>
        <div className="border border-white/8 p-3">
          <Search className="h-4 w-4 text-white/55" />
          <p className="mt-2 text-xs font-semibold text-white/80">Keep moving</p>
          <p className="mt-1 text-[11px] leading-relaxed text-white/35">He patrols all three floors, follows sounds and checks hiding places when he reaches them.</p>
        </div>
      </div>

      <div className="mt-7">
        <div className="mb-3 flex items-center justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/45">Select difficulty</p>
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/25">Gameplay changes with each level</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-4">
          {LEVELS.map((level) => (
            <button
              key={level.id}
              type="button"
              onClick={() => onDifficultyChange(level.id)}
              className={`min-h-[104px] border p-3 text-left transition-colors ${
                difficulty === level.id
                  ? "border-blood bg-blood/10 shadow-[inset_0_0_24px_rgba(184,18,43,0.1)]"
                  : "border-white/10 bg-white/[0.02] hover:border-white/25"
              }`}
            >
              <p className={`font-display text-base uppercase tracking-[0.12em] ${difficulty === level.id ? "text-white" : "text-white/60"}`}>{level.title}</p>
              <p className="mt-2 text-[10px] leading-relaxed text-white/38">{level.copy}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {CONTROLS.map(([key, action]) => (
          <div key={key} className="min-w-[90px] border border-white/8 px-2.5 py-2 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-white/75">{key}</p>
            <p className="mt-0.5 text-[9px] text-white/30">{action}</p>
          </div>
        ))}
      </div>

      <button type="button" onClick={onStart} className="mt-7 flex w-full items-center justify-center gap-3 bg-blood px-6 py-4 font-display text-lg uppercase tracking-[0.2em] text-white transition-all duration-300 hover:bg-[#d3142f] hover:shadow-[0_0_50px_-10px_rgba(184,18,43,0.95)]">
        Begin · {LEVELS.find((l) => l.id === difficulty)?.title || "Normal"}
      </button>
    </div>
  );
}

function Caught({ result, onStart }) {
  return (
    <div className="mx-auto max-w-xl py-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.42em] text-blood">Hee hee</p>
      <h2 className="mt-4 font-display text-4xl uppercase leading-none tracking-tight text-white sm:text-6xl">He found you</h2>
      <p className="mt-4 text-sm leading-relaxed text-white/50">
        {result?.yanked ? "He reached the exposed side of your hiding place and inspected it. " : "He caught you in the corridor. "}
        You lasted {formatTime(result?.time || 0)} with {result?.keys || 0} of 3 exit keys. The hotel keeps what it catches.
      </p>
      <button type="button" onClick={onStart} className="mt-8 inline-flex w-full items-center justify-center gap-3 bg-white px-6 py-4 font-display text-lg uppercase tracking-[0.2em] text-ink transition-colors hover:bg-white/85">
        <RotateCcw className="h-4 w-4" /> Try again
      </button>
    </div>
  );
}

function Escaped({ result, best, onStart }) {
  return (
    <div className="mx-auto max-w-xl py-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.42em] text-gold">The door closes behind you</p>
      <h2 className="mt-4 font-display text-4xl uppercase leading-none tracking-tight text-white sm:text-6xl">You got out</h2>
      <p className="mt-4 text-sm leading-relaxed text-white/50">Out in {formatTime(result?.time || 0)} with all three exit keys. Somewhere behind you, something is still giggling.</p>
      <div className="mt-7 grid grid-cols-2 gap-2">
        <div className="border border-white/8 px-4 py-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-white/30">Your time</p>
          <p className="mt-1 font-mono text-xl text-white">{formatTime(result?.time || 0)}</p>
        </div>
        <div className="border border-white/8 px-4 py-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-white/30">Best</p>
          <p className="mt-1 font-mono text-xl text-gold">{best ? formatTime(best) : "—"}</p>
        </div>
      </div>
      <button type="button" onClick={onStart} className="mt-6 inline-flex w-full items-center justify-center gap-3 border border-white/15 px-6 py-4 font-display text-lg uppercase tracking-[0.2em] text-white transition-colors hover:border-blood">
        <RotateCcw className="h-4 w-4" /> Go back in
      </button>
    </div>
  );
}
