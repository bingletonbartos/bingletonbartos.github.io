import { useRef, useState } from "react";

export default function Joystick({ onMove }) {
  const ref = useRef(null);
  const activeId = useRef(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const track = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = (e.clientX - cx) / (rect.width / 2);
    let dy = (e.clientY - cy) / (rect.height / 2);
    const mag = Math.hypot(dx, dy);
    if (mag > 1) {
      dx /= mag;
      dy /= mag;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx, -dy);
  };

  const release = () => {
    activeId.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      ref={ref}
      onPointerDown={(e) => {
        activeId.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        track(e);
      }}
      onPointerMove={(e) => {
        if (activeId.current === e.pointerId) track(e);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      className="pointer-events-auto relative h-28 w-28 touch-none rounded-full border border-white/15 bg-black/40 backdrop-blur-sm"
    >
      <div
        className="absolute left-1/2 top-1/2 h-11 w-11 rounded-full border border-white/25 bg-white/15"
        style={{
          transform: `translate(calc(-50% + ${knob.x * 28}px), calc(-50% + ${knob.y * 28}px))`,
        }}
      />
    </div>
  );
}