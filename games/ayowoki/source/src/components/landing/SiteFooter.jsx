import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/5 bg-ink">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-6 py-10 sm:flex-row sm:justify-between sm:px-10">
        <div className="text-center sm:text-left">
          <p className="font-display text-xl uppercase tracking-[0.3em] text-white/80">
            Ayowoki
          </p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-white/25">
            A work of fiction. Any resemblance is your imagination.
          </p>
        </div>
        <Link
          to="/play"
          className="inline-flex items-center gap-2 border border-white/15 px-6 py-3 font-mono text-[10px] uppercase tracking-[0.3em] text-white/70 transition-colors hover:border-blood hover:text-white"
        >
          Play again
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </footer>
  );
}