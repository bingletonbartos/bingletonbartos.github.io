import { useEffect, useRef } from "react";
import { Game } from "./engine/game";

export default function GameStage({ onReady, onHud, onEnd }) {
  const canvasRef = useRef(null);
  const cbs = useRef({ onReady, onHud, onEnd });
  cbs.current = { onReady, onHud, onEnd };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const game = new Game(canvas, {
      onHud: (h) => cbs.current.onHud?.(h),
      onEnd: (r) => cbs.current.onEnd?.(r),
    });
    if (import.meta.env.DEV) window.__ayowokiGame = game;
    cbs.current.onReady?.(game);
    return () => game.dispose();
  }, []);

  return <canvas ref={canvasRef} className="block h-full w-full touch-none" />;
}