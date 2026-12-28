"use client";

import { useEffect, useState, type CSSProperties } from "react";

const SIZE = 20;
const EXTRA_ROWS = 5;

const camps = [
  { color: "#EF4444", x: 6.5, y: 5 },
  { color: "#22C55E", x: 13.5, y: 4.5 },
  { color: "#F97316", x: 4.5, y: 11 },
  { color: "#A855F7", x: 15.5, y: 10 },
  { color: "#991B1B", x: 7, y: 15.5 },
  { color: "#1D4ED8", x: 13.5, y: 15 },
];

const letters = [
  { letter: "C", x: 6.28, y: 9.9 },
  { letter: "L", x: 8.2, y: 9.9 },
  { letter: "A", x: 9.74, y: 9.9 },
  { letter: "N", x: 11.74, y: 9.9 },
  { letter: "W", x: 5.98, y: 11.9 },
  { letter: "A", x: 8.44, y: 11.9 },
  { letter: "R", x: 10.44, y: 11.9 },
  { letter: "S", x: 12.3, y: 11.9 },
];

function noise(x: number, y: number) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function buildWaves() {
  const waves = new Map<string, { color: string; step: number; ground: string; squares: string }>();

  for (let y = 0; y < SIZE + EXTRA_ROWS; y++) {
    for (let x = 0; x < SIZE; x++) {
      const [nearest] = camps
        .map((camp, index) => ({
          color: camp.color,
          distance: Math.hypot(camp.x - x - 0.5, camp.y - y - 0.5) + noise(x + index * 9, y) * 2.6,
        }))
        .sort((a, b) => a.distance - b.distance);

      const step = Math.min(9, Math.floor(nearest.distance));
      const key = `${nearest.color}-${step}`;
      const wave = waves.get(key) ?? { color: nearest.color, step, ground: "", squares: "" };
      wave.ground += `M${x} ${y}h1.02v1.02h-1.02z`;
      const behindName = x > 4 && x < 15 && y > 6 && y < 13;
      if (behindName || noise(y, x) > 0.13) wave.squares += `M${x + 0.03} ${y + 0.03}h.94v.94h-.94z`;
      waves.set(key, wave);
    }
  }

  return [...waves.values()];
}

const waves = buildWaves();

export function Splash() {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    try {
      sessionStorage.setItem("splash", "seen");
    } catch {
      return;
    }
  }, []);

  if (!open) return null;

  return (
    <div
      className="splash"
      aria-hidden
      onClick={() => setOpen(false)}
      onAnimationEnd={(event) => event.target === event.currentTarget && setOpen(false)}
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} preserveAspectRatio="xMidYMid slice">
        {waves.map(({ color, step, ground, squares }) => (
          <g key={color + step} className="splash-wave" style={{ "--step": step } as CSSProperties}>
            <path d={ground} className="fill-ink" />
            <path d={squares} fill={color} className="splash-squares" />
          </g>
        ))}
        {letters.map(({ letter, x, y }, order) => (
          <text key={order} x={x} y={y} className="splash-letter" style={{ "--order": order } as CSSProperties}>
            {letter}
          </text>
        ))}
      </svg>
    </div>
  );
}
