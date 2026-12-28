import { CLAN, WARS } from "@/lib/pixelName";

const nameRows = CLAN.map((row, index) => `${row}    ${WARS[index]}`);

const namePath = nameRows
  .flatMap((row, y) =>
    [...row.matchAll(/#+/g)].map(({ index, 0: run }) => `M${index} ${y}h${run.length}v1.05h-${run.length}z`),
  )
  .join("");

export function PixelName() {
  return (
    <svg
      viewBox={`0 0 ${nameRows[0].length} ${nameRows.length}`}
      className="h-4 w-auto shrink-0 fill-snow min-[360px]:h-[19.5px] lg:h-[26px]"
      role="img"
      aria-label="Clan Wars"
    >
      <path d={namePath} />
    </svg>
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
