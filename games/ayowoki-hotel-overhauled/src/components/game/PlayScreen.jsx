import { useCallback, useEffect, useRef, useState } from "react";
import GameStage from "./GameStage";
import Hud from "./Hud";
import Overlay from "./Overlay";
import Jumpscare from "./Jumpscare";

const BEST_KEY = "ayowoki_best_time";

const INITIAL_HUD = {
  keys: 0,
  prompt: null,
  promptType: null,
  noise: 0,
  whistle: 1,
  danger: 0,
  hidden: false,
  spotted: false,
  unlock: 0,
  floor: 0,
  time: 0,
};

export default function PlayScreen() {
  const [phase, setPhase] = useState("intro");
  const [hud, setHud] = useState(INITIAL_HUD);
  const [result, setResult] = useState(null);
  const [best, setBest] = useState(null);
  const [difficulty, setDifficulty] = useState("normal");
  const gameRef = useRef(null);
  const scareTimer = useRef(null);

  useEffect(() => {
    const stored = Number(window.localStorage.getItem(BEST_KEY) || 0);
    if (stored) setBest(stored);
    return () => clearTimeout(scareTimer.current);
  }, []);

  const handleHud = useCallback((next) => setHud(next), []);

  const handleEnd = useCallback((res) => {
    setResult(res);
    if (res.result === "caught") {
      setPhase("jumpscare");
      scareTimer.current = setTimeout(() => setPhase("caught"), 1700);
    } else {
      setPhase("escaped");
    }
    if (res.result === "escaped") {
      const stored = Number(window.localStorage.getItem(BEST_KEY) || 0);
      if (!stored || res.time < stored) {
        window.localStorage.setItem(BEST_KEY, String(res.time));
        setBest(res.time);
      }
    }
  }, []);

  const handleReady = useCallback((game) => {
    gameRef.current = game;
  }, []);

  const start = () => {
    const game = gameRef.current;
    if (!game) return;
    clearTimeout(scareTimer.current);
    game.setDifficulty(difficulty);
    game.reset();
    setHud(INITIAL_HUD);
    setPhase("playing");
    game.begin();
  };

  const whistle = () => gameRef.current?.whistle();
  const interact = () => gameRef.current?.interact();
  const stun = () => gameRef.current?.useStunItem();
  const move = (x, y) => gameRef.current?.setTouch(x, y);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-black">
      <GameStage onReady={handleReady} onHud={handleHud} onEnd={handleEnd} />
      {phase === "playing" && <Hud hud={hud} onWhistle={whistle} onInteract={interact} onStun={stun} onMove={move} />}
      {phase === "jumpscare" && <Jumpscare yanked={result?.yanked} />}
      <Overlay phase={phase} result={result} best={best} onStart={start} difficulty={difficulty} onDifficultyChange={setDifficulty} />
    </div>
  );
}