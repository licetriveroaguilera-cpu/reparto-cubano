import React, { useEffect, useRef, useState } from 'react';

export interface JoystickVector {
  x: number;
  y: number;
}

interface JoystickProps {
  onMove: (vec: JoystickVector) => void;
}

const OUTER_RADIUS = 54;
const KNOB_MAX = 34;

export const Joystick: React.FC<JoystickProps> = ({ onMove }) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const centerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [knob, setKnob] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const resetStick = () => {
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0, active: false });
    onMove({ x: 0, y: 0 });
  };

  useEffect(() => {
    const handleBlur = () => resetStick();
    const handleVis = () => {
      if (document.hidden) resetStick();
    };
    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVis);
    return () => {
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVis);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateFromClient = (clientX: number, clientY: number) => {
    const dx = clientX - centerRef.current.x;
    const dy = clientY - centerRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, KNOB_MAX);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 0.001 ? Math.cos(angle) * clamped : 0;
    const ky = dist > 0.001 ? Math.sin(angle) * clamped : 0;

    setKnob({ x: kx, y: ky, active: true });
    onMove({ x: kx / KNOB_MAX, y: ky / KNOB_MAX });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (pointerIdRef.current !== null || !baseRef.current) return;
    pointerIdRef.current = e.pointerId;
    const rect = baseRef.current.getBoundingClientRect();
    centerRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    resetStick();
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      onLostPointerCapture={resetStick}
      role="application"
      aria-label="Joystick de movimiento"
      className="pointer-events-auto relative flex items-center justify-center rounded-full touch-none select-none cursor-grab active:cursor-grabbing"
      style={{
        width: OUTER_RADIUS * 2,
        height: OUTER_RADIUS * 2,
        backgroundColor: 'rgba(24, 21, 18, 0.56)',
        border: '2px solid rgba(242, 224, 186, 0.42)',
      }}
    >
      {/* Subtle cardinal ticks */}
      <span className="pointer-events-none absolute top-2 h-1.5 w-0.5 bg-[#f2e0ba]/35" />
      <span className="pointer-events-none absolute bottom-2 h-1.5 w-0.5 bg-[#f2e0ba]/35" />
      <span className="pointer-events-none absolute left-2 h-0.5 w-1.5 bg-[#f2e0ba]/35" />
      <span className="pointer-events-none absolute right-2 h-0.5 w-1.5 bg-[#f2e0ba]/35" />

      <div
        className="pointer-events-none rounded-full transition-transform duration-75"
        style={{
          width: 46,
          height: 46,
          transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
          backgroundColor: knob.active ? '#e8b354' : 'rgba(244, 232, 208, 0.85)',
          border: '2px solid #2b231b',
        }}
      />
    </div>
  );
};
