import { useEffect, useState } from "react";

export default function Jumpscare({ yanked }) {
  const [flash, setFlash] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setFlash(false), 105);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className={`jumpscare-screen fixed inset-0 z-50 overflow-hidden bg-black ${flash ? "is-flashing" : ""}`}>
      <div className="jumpscare-static" />
      <div className="jumpscare-vignette" />
      <div className="jumpscare-face-wrap" aria-hidden="true">
        <svg className="jumpscare-face" viewBox="0 0 1000 820" role="presentation">
          <defs>
            <radialGradient id="faceSkin" cx="48%" cy="34%" r="70%">
              <stop offset="0" stopColor="#e3d8c4" />
              <stop offset="0.56" stopColor="#aa9a88" />
              <stop offset="1" stopColor="#51453f" />
            </radialGradient>
            <linearGradient id="hairShade" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#28232a" />
              <stop offset="0.55" stopColor="#08090d" />
              <stop offset="1" stopColor="#000" />
            </linearGradient>
            <radialGradient id="eyeWhite" cx="44%" cy="35%" r="65%">
              <stop offset="0" stopColor="#fffdf0" />
              <stop offset="1" stopColor="#b9b0a1" />
            </radialGradient>
            <filter id="roughEdge" x="-30%" y="-30%" width="160%" height="160%">
              <feTurbulence baseFrequency="0.035" numOctaves="2" seed="9" type="fractalNoise" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="8" />
            </filter>
            <filter id="eyeGlow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="9" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          <path d="M75 820 Q115 615 276 560 Q360 526 500 538 Q650 520 738 570 Q900 635 934 820Z" fill="#08090d" />
          <path d="M360 550 L360 680 Q500 746 642 680 L640 535Z" fill="#83766d" />
          <path d="M240 332 Q187 120 340 42 Q472 -30 635 52 Q826 130 758 385 Q745 556 646 630 Q560 695 439 646 Q307 604 258 477Z" fill="url(#faceSkin)" filter="url(#roughEdge)" />
          <path d="M228 372 Q166 250 222 108 Q246 30 362 15 Q423 -12 495 18 Q576 -26 681 39 Q826 126 788 332 Q746 278 724 187 Q694 244 654 271 Q621 190 605 145 Q572 239 523 257 Q470 195 463 126 Q423 235 365 260 Q318 220 304 168 Q284 281 228 372Z" fill="url(#hairShade)" />
          <path d="M254 88 Q172 188 210 388 Q245 320 278 249 Q269 160 335 62Z" fill="#090a0e" />
          <path d="M696 77 Q823 195 765 390 Q732 319 705 260 Q740 166 654 67Z" fill="#05060a" />
          <path d="M292 190 Q360 122 447 175 Q392 150 325 235Z" fill="#050609" opacity=".9" />
          <path d="M547 169 Q650 112 727 205 Q663 153 578 231Z" fill="#050609" opacity=".95" />

          <path d="M292 299 Q368 227 460 286 Q391 265 313 334Z" fill="#161216" />
          <path d="M530 283 Q630 221 716 300 Q636 268 548 331Z" fill="#161216" />
          <g filter="url(#eyeGlow)">
            <ellipse cx="380" cy="338" rx="84" ry="104" fill="#09090c" />
            <ellipse cx="633" cy="334" rx="92" ry="109" fill="#09090c" />
          </g>
          <ellipse cx="380" cy="338" rx="68" ry="86" fill="url(#eyeWhite)" />
          <ellipse cx="633" cy="334" rx="73" ry="91" fill="url(#eyeWhite)" />
          <ellipse cx="402" cy="347" rx="29" ry="43" fill="#9e7652" />
          <ellipse cx="607" cy="346" rx="33" ry="47" fill="#9e7652" />
          <ellipse cx="410" cy="351" rx="16" ry="28" fill="#030308" />
          <ellipse cx="598" cy="352" rx="18" ry="31" fill="#030308" />
          <circle cx="397" cy="323" r="10" fill="#fff" />
          <circle cx="586" cy="321" r="11" fill="#fff" />

          <path d="M289 255 Q376 204 469 271 Q376 246 310 291Z" fill="#07070b" />
          <path d="M526 268 Q628 198 728 264 Q633 245 548 301Z" fill="#07070b" />
          <path d="M488 350 Q454 402 476 457 Q504 477 529 451 Q547 410 515 354Z" fill="#88776a" opacity=".7" />
          <path d="M490 378 Q473 420 495 425 Q522 424 520 403" fill="none" stroke="#433b38" strokeWidth="10" strokeLinecap="round" />
          <path d="M340 482 Q418 428 507 467 Q597 428 680 493 Q645 601 510 608 Q388 598 340 482Z" fill="#170b0e" />
          <path d="M352 482 Q421 462 507 484 Q597 458 670 496 Q621 530 510 526 Q402 527 352 482Z" fill="#09080b" />
          <path d="M368 482 L402 477 L410 526 L379 521Z" fill="#e3d9c8" />
          <path d="M411 477 L450 481 L448 526 L420 528Z" fill="#d8cebd" />
          <path d="M454 482 L490 482 L486 526 L454 527Z" fill="#efe6d5" />
          <path d="M497 483 L531 483 L541 527 L509 525Z" fill="#d4c7b3" />
          <path d="M540 482 L578 475 L585 521 L553 528Z" fill="#eee5d4" />
          <path d="M584 477 L619 482 L610 529 L579 525Z" fill="#d3c8b6" />
          <path d="M630 487 L657 496 L641 533 L611 527Z" fill="#e4d9c7" />
          <path d="M385 532 Q515 571 638 532" fill="none" stroke="#050407" strokeWidth="15" />
          <path d="M288 394 Q311 426 296 467" fill="none" stroke="#51443e" strokeWidth="8" opacity=".45" />
          <path d="M714 392 Q690 437 711 468" fill="none" stroke="#51443e" strokeWidth="8" opacity=".45" />
          <path d="M328 622 Q500 690 681 617" fill="none" stroke="#e1d4c1" strokeWidth="8" opacity=".08" />
        </svg>
      </div>
      <div className="jumpscare-scanlines" />
      <div className="jumpscare-flash" />
      <p className="jumpscare-caption">{yanked ? "GOT YOU" : "HEE HEE"}</p>
    </div>
  );
}
