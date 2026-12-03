import { Link } from "@tanstack/react-router";
import { ArrowRight, Headphones } from "lucide-react";
import { Image } from "@/components/ui/image";
import { POSTER_URL } from "@/lib/art";

export default function Hero() {
  return (
    <section className="relative flex min-h-[92vh] items-end overflow-hidden pb-16 pt-32 sm:pb-24">
      <div className="absolute inset-0">
        <Image
          src={POSTER_URL}
          alt="Ayowoki standing at the end of a hotel corridor"
          className="h-full w-full object-cover opacity-70"
          fittingType="fill"
          focalPointX={0.5}
          focalPointY={0.35}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-ink/70" />
        <div className="pointer-events-none absolute inset-0 grain-overlay opacity-[0.07] mix-blend-overlay" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-6 sm:px-10">
        <p className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.42em] text-blood">
          <span className="h-px w-8 bg-blood" />
          First-person escape horror
        </p>

        <h1 className="font-display text-[clamp(3.6rem,13.5vw,11.5rem)] leading-[0.8] tracking-[-0.02em] text-white drop-shadow-[0_10px_60px_rgba(0,0,0,0.9)]">
          AYO<span className="text-blood">WOKI</span>
        </h1>

        <p className="mt-8 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
          Room 14 is booked for the night. So is the rest of the hotel. Find three
          keys, keep the noise down, and get out before the guest in the white
          suit finds you.
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            to="/play"
            className="group inline-flex items-center justify-center gap-3 bg-blood px-8 py-4 font-display text-lg uppercase tracking-[0.18em] text-white transition-all duration-300 hover:bg-[#d3142f] hover:shadow-[0_0_50px_-8px_rgba(184,18,43,0.9)]"
          >
            Enter the hotel
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <a
            href="#survive"
            className="inline-flex items-center justify-center gap-2 border border-white/15 px-8 py-4 font-mono text-[11px] uppercase tracking-[0.3em] text-white/70 transition-colors hover:border-white/40 hover:text-white"
          >
            How to survive
          </a>
        </div>

        <p className="mt-10 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-white/35">
          <Headphones className="h-3.5 w-3.5" />
          Headphones on. Lights off. He hears everything.
        </p>
      </div>
    </section>
  );
}