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

const PIXEL = 0.2;
const FADE_STEPS = 10;

const words = [
  {
    x: 5.6,
    y: 7.2,
    rows: [
      " ########  ####         ######   ####  ####",
      "########## ####        ########  ####  ####",
      "########## ####       ########## ##### ####",
      "####  #### ####       ####  #### ##### ####",
      "####       ####       ####  #### ##########",
      "####       ####       ####  #### ##########",
      "####       ####       ########## ##########",
      "####       ####       ########## ##########",
      "####       ####       ########## #### #####",
      "####  #### ####       ####  #### #### #####",
      "########## ########## ####  #### ####  ####",
      "########## ########## ####  #### ####  ####",
      " ########  ########## ####  #### ####  ####",
    ],
  },
  {
    x: 5.6,
    y: 10.2,
    rows: [
      "###    ###   ######   #########   ######## ",
      "###    ###  ########  ########## ##########",
      "###    ### ########## ########## ##########",
      "###    ### ####  #### ####  #### ####  ####",
      "### ## ### ####  #### ####  #### ####      ",
      "### ## ### ####  #### ########## ######### ",
      "### ## ### ########## #########  ##########",
      "### ## ### ########## ########    #########",
      "### ## ### ########## #### ####        ####",
      "### ## ### ####  #### ####  #### ####  ####",
      "########## ####  #### ####  #### ##########",
      "########## ####  #### ####  #### ##########",
      " ###  ###  ####  #### ####  ####  ######## ",
    ],
  },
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

function buildName() {
  const steps = Array.from({ length: FADE_STEPS }, () => ({ letters: "", shadow: "" }));

  for (const { x, y, rows } of words) {
    for (let row = 0; row <= rows.length; row++) {
      for (let column = 0; column <= rows[0].length; column++) {
        const isLetter = rows[row]?.[column] === "#";
        const isShadow = !isLetter && rows[row - 1]?.[column - 1] === "#";
        if (!isLetter && !isShadow) continue;

        const left = x + column * PIXEL;
        const top = y + row * PIXEL;
        const step = steps[Math.floor(noise(left * 3, top * 5) * FADE_STEPS)];
        const side = PIXEL + 0.03;
        step[isLetter ? "letters" : "shadow"] += `M${left.toFixed(1)} ${top.toFixed(1)}h${side}v${side}h-${side}z`;
      }
    }
  }

  return steps;
}

const waves = buildWaves();
const name = buildName();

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
        {(["shadow", "letters"] as const).map((layer) =>
          name.map((step, order) => (
            <path
              key={layer + order}
              d={step[layer]}
              className={`splash-pixels ${layer === "letters" ? "fill-snow" : "fill-ink"}`}
              style={{ "--order": order } as CSSProperties}
            />
          )),
        )}
      </svg>
    </div>
  );
}
