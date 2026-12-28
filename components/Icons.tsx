import type { Clan } from "@/lib/competition";

const clanShapes: Record<string, string> = {
  powr: "M13.5 3 5 13.5h5.5L9.5 21 18.5 10H13z",
  falcon: "m12 4 7.5 15.5L12 15.5l-7.5 4z",
  "level-one": "M4.5 4h4.5v16H4.5zM10 9.5h4.5V20H10zM15.5 14H20v6h-4.5z",
  tu: "M4.5 5h15v5h-5v9.5h-5V10h-5z",
  lynx: "m12 3 8 9-8 9-8-9z",
  r8: "M5 5h14v14H5z",
};

export function ClanIcon({ clan, className = "size-6" }: { clan: Clan; className?: string }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-[2px] ${className}`}
      style={{ backgroundColor: clan.color }}
    >
      <svg viewBox="0 0 24 24" className="size-[62%] fill-ink" aria-hidden>
        <path d={clanShapes[clan.id]} />
      </svg>
    </span>
  );
}

export function Swatch({ color, className = "size-3" }: { color: string; className?: string }) {
  return (
    <span className={`shrink-0 rounded-[2px] ${className}`} style={{ backgroundColor: color }} />
  );
}

export function Logo() {
  return (
    <span className="grid size-6 shrink-0 grid-cols-2 gap-0.5 rounded-[3px] bg-raised p-1 lg:size-7 lg:p-[5px]" aria-hidden>
      <span className="bg-[#EF4444]" />
      <span className="bg-[#22C55E]" />
      <span className="bg-[#1D4ED8]" />
      <span className="bg-[#F97316]" />
    </span>
  );
}

export function TargetIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
        <path d="M20.5 9.6A9 9 0 1 0 9.6 20.5" />
        <path d="M16 10.2a4.6 4.6 0 1 0-5.8 5.8" />
      </g>
      <path fill="currentColor" d="m11.5 11.5 10.5 3.6-4.3 1.9 3.8 3.8-1.7 1.7-3.8-3.8-1.4 3.8z" />
    </svg>
  );
}

export function TrophyIcon({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke={color} strokeWidth="2.2" aria-hidden>
      <path d="M7 3.5h10V10a5 5 0 0 1-10 0zM7 5.5H3V8a4 4 0 0 0 4.4 4M17 5.5h4V8a4 4 0 0 1-4.4 4M12 15v5M7 20.5h10" />
    </svg>
  );
}

export function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-locked" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
      <path d="M5 10h14v10.5H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </svg>
  );
}
