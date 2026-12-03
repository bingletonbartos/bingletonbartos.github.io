import { Eye, KeyRound, Music2, ShieldOff } from "lucide-react";

const RULES = [
  {
    icon: ShieldOff,
    title: "Hide",
    body: "Under beds and tables, behind sofas, inside wardrobes. He cannot see you there, but he can hear you. If he is already coming for you, he will drag you out.",
  },
  {
    icon: Eye,
    title: "Stay quiet",
    body: "Walking is quiet. Sprinting carries. Knock a vase over and he hears it across the floor. Crouch to move almost silently.",
  },
  {
    icon: Music2,
    title: "Whistle",
    body: "Press F and the sound pulls him toward you. Use it to drag him away from a room, then move while he is looking elsewhere.",
  },
  {
    icon: KeyRound,
    title: "Get out",
    body: "Three gold keys are hidden across both floors. The exit is at the end of the lobby, and unlocking it takes three long seconds of holding still.",
  },
];

const CONTROLS = [
  ["W A S D", "Move"],
  ["Mouse", "Look"],
  ["Shift", "Sprint (loud)"],
  ["Ctrl", "Sneak (quiet)"],
  ["E", "Hide / take / open"],
  ["F", "Whistle"],
];

export default function Survive() {
  return (
    <section id="survive" className="relative border-t border-white/5 bg-[#08080d] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.42em] text-blood">
              House rules
            </p>
            <h2 className="mt-4 font-display text-4xl uppercase leading-[0.95] tracking-tight text-white sm:text-6xl">
              How to survive
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-white/50">
            Everything you do makes a sound. He follows the sound. Learn the
            floor, learn his footsteps, and never get cornered in a room.
          </p>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden border border-white/8 bg-white/8 sm:grid-cols-2">
          {RULES.map((rule, i) => (
            <div
              key={rule.title}
              className="group relative bg-[#08080d] p-8 transition-colors duration-300 hover:bg-[#0d0d14] sm:p-10"
            >
              <span className="absolute right-8 top-8 font-mono text-[11px] tracking-[0.2em] text-white/15">
                0{i + 1}
              </span>
              <rule.icon className="h-6 w-6 text-gold transition-transform duration-300 group-hover:scale-110" />
              <h3 className="mt-6 font-display text-2xl uppercase tracking-[0.1em] text-white">
                {rule.title}
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/55">
                {rule.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CONTROLS.map(([key, action]) => (
            <div
              key={key}
              className="flex items-center justify-between gap-4 border border-white/8 px-5 py-4"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/80">
                {key}
              </span>
              <span className="text-xs text-white/40">{action}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}