import { useEffect, useRef, useState } from "react";
import { Game } from "./engine/game";

export default function GameStage({ onReady, onHud, onEnd, onYank }) {
  const canvasRef = useRef(null);
  const [error, setError] = useState(null);
  const cbs = useRef({ onReady, onHud, onEnd, onYank });
  cbs.current = { onReady, onHud, onEnd, onYank };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let game;
    try {
      game = new Game(canvas, {
        onHud: (h) => cbs.current.onHud?.(h),
        onEnd: (r) => cbs.current.onEnd?.(r),
        onYank: () => cbs.current.onYank?.(),
      });
    } catch (err) {
      console.error(err);
      setError(err);
      return undefined;
    }
    if (import.meta.env.DEV) window.__ayowokiGame = game;
    cbs.current.onReady?.(game);
    return () => game.dispose();
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="block h-full w-full touch-none" />
      {error && (
        <div className="absolute inset-0 z-30 grid place-items-center bg-ink p-6 text-center">
          <div className="max-w-md">
            <p className="font-display text-3xl uppercase tracking-tight text-blood">The game could not start</p>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              The 3D engine did not load. Check your internet connection (three.js is fetched from a CDN), or place
              three.cjs in the vendor/ folder to run fully offline. Your browser must also have WebGL enabled.
            </p>
            <a href="#/" className="mt-6 inline-block font-mono text-[11px] uppercase tracking-[0.28em] text-white/60 hover:text-white">
              Back to the hotel
            </a>
          </div>
        </div>
      )}
    </>
  );
}