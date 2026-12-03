import { Image } from "@/components/ui/image";
import { POSTER_URL } from "@/lib/art";

const TRAITS = [
  { label: "Hair", value: "Long, black, wet-looking" },
  { label: "Skin", value: "Pale as hotel linen" },
  { label: "Smile", value: "Crooked teeth, always showing" },
  { label: "Eyes", value: "Too bright in the dark" },
  { label: "Suit", value: "White, with a gold zip" },
  { label: "Hands", value: "White gloves, never dirty" },
];

export default function TheGuest() {
  return (
    <section id="guest" className="relative border-t border-white/5 bg-ink py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 sm:px-10 lg:grid-cols-2 lg:gap-20">
        <div className="relative">
          <div className="absolute -inset-4 border border-gold/20" />
          <div className="relative overflow-hidden">
            <Image
              src={POSTER_URL}
              alt="Portrait of the guest called Ayowoki"
              loading="lazy"
              className="aspect-[4/5] w-full object-cover"
              fittingType="fill"
              focalPointX={0.5}
              focalPointY={0.3}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
            <p className="absolute bottom-5 left-5 font-mono text-[10px] uppercase tracking-[0.35em] text-gold">
              Guest file — 001
            </p>
          </div>
        </div>

        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.42em] text-gold">
            The guest
          </p>
          <h2 className="mt-5 font-display text-4xl uppercase leading-[0.95] tracking-tight text-white sm:text-6xl">
            He is always
            <br />
            <span className="text-blood">listening.</span>
          </h2>
          <p className="mt-6 max-w-lg text-sm leading-relaxed text-white/60 sm:text-base">
            Nobody remembers checking him in. He walks the corridor in a white
            suit with a gold zip, gloves on, hair hanging past his shoulders, and
            grins like he already knows where you are. He has no eyes for the
            dark, but he has perfect ears.
          </p>

          <dl className="mt-10 divide-y divide-white/8 border-y border-white/8">
            {TRAITS.map((t) => (
              <div key={t.label} className="flex items-baseline justify-between gap-6 py-3.5">
                <dt className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/35">
                  {t.label}
                </dt>
                <dd className="text-right text-sm text-white/80">{t.value}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-8 font-display text-2xl uppercase tracking-[0.2em] text-white/25">
            Hee hee.
          </p>
        </div>
      </div>
    </section>
  );
}