import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, DoorOpen } from "lucide-react";
import Hero from "@/components/landing/Hero";
import TheGuest from "@/components/landing/TheGuest";
import Survive from "@/components/landing/Survive";
import SiteFooter from "@/components/landing/SiteFooter";
import { usePageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

const PAGE_TITLE = "AYOWOKI — Escape the Hotel";
const PAGE_DESCRIPTION =
  "A first-person horror escape game. Find three keys, hide under the furniture, whistle to lure him away, and get out of the hotel.";

const NAV = [
  { label: "The guest", href: "#guest" },
  { label: "Survive", href: "#survive" },
];

function LandingPage() {
  usePageMeta({ title: PAGE_TITLE, description: PAGE_DESCRIPTION });

  return (
    <div className="min-h-screen bg-ink text-white">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/5 bg-ink/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-10">
          <a href="#top" className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center border border-blood/60 font-display text-sm text-blood">
              A
            </span>
            <span className="font-display text-lg uppercase tracking-[0.32em] text-white/90">
              Ayowoki
            </span>
          </a>

          <nav className="hidden items-center gap-8 sm:flex">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/45 transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <Link
            to="/play"
            className="inline-flex items-center gap-2 border border-white/15 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.28em] text-white/80 transition-colors hover:border-blood hover:text-white"
          >
            Play
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </header>

      <main id="top">
        <Hero />
        <TheGuest />
        <Survive />

        <section className="relative overflow-hidden border-t border-white/5 py-24 sm:py-32">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(184,18,43,0.18),transparent_65%)]" />
          <div className="relative mx-auto max-w-3xl px-6 text-center sm:px-10">
            <DoorOpen className="mx-auto h-8 w-8 text-blood" />
            <h2 className="mt-8 font-display text-4xl uppercase leading-[0.95] tracking-tight sm:text-6xl">
              The corridor is empty.
              <br />
              <span className="text-white/35">For now.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-white/55">
              Three keys. One exit. One guest who never sleeps. Take a breath and
              step inside.
            </p>
            <Link
              to="/play"
              className="group mt-10 inline-flex items-center gap-3 bg-blood px-10 py-4 font-display text-lg uppercase tracking-[0.18em] text-white transition-all duration-300 hover:bg-[#d3142f] hover:shadow-[0_0_60px_-10px_rgba(184,18,43,0.95)]"
            >
              Start the night
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}