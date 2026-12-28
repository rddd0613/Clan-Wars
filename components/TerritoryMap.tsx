"use client";

import { memo, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { formatSector, type ArenaState } from "@/lib/competition";

type SquareProps = {
  square: number;
  label: string;
  color?: string;
  outline?: string;
  raised: boolean;
  dimmed: boolean;
  resting: string;
  available: boolean;
  focusable: boolean;
};

const Square = memo(function Square({
  square,
  label,
  color,
  outline,
  raised,
  dimmed,
  resting,
  available,
  focusable,
}: SquareProps) {
  return (
    <button
      data-square={square}
      aria-label={label}
      aria-disabled={!available}
      tabIndex={focusable ? 0 : -1}
      className={`relative min-w-0 transition-[background-color,scale] duration-200 focus-visible:z-10 focus-visible:outline-offset-0 ${
        available ? "hover:!bg-raised" : "!cursor-default"
      }`}
      style={{
        backgroundColor: color && dimmed ? `color-mix(in srgb, ${color} 30%, ${resting})` : color ?? resting,
        boxShadow: outline && `inset 0 0 0 2px ${outline}`,
        zIndex: outline ? 1 : undefined,
        scale: raised ? 1.35 : undefined,
      }}
    />
  );
});

type Props = {
  state: ArenaState;
  selected: number | null;
  selectedColor: string;
  canClaim: boolean;
  highlighted: string[] | null;
  frameColor?: string;
  onSelect: (square: number) => void;
  onHover: (square: number | null) => void;
};

export function TerritoryMap({
  state,
  selected,
  selectedColor,
  canClaim,
  highlighted,
  frameColor = "#5b637c",
  onSelect,
  onHover,
}: Props) {
  const { gridSize, owners, clans, mySquare, status } = state;
  const grid = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(0);
  const clansById = useMemo(() => new Map(clans.map((clan) => [clan.id, clan])), [clans]);
  const resting = status === "ended" ? "#202534" : "#12151e";

  function squareFrom(target: EventTarget) {
    const cell = (target as HTMLElement).closest<HTMLElement>("[data-square]");
    return cell ? Number(cell.dataset.square) : null;
  }

  function handlePointer(event: PointerEvent) {
    if (event.pointerType === "mouse") onHover(squareFrom(event.target));
  }

  function handleKeys(event: KeyboardEvent) {
    const column = focused % gridSize;
    const next = {
      ArrowLeft: column > 0 ? focused - 1 : focused,
      ArrowRight: column < gridSize - 1 ? focused + 1 : focused,
      ArrowUp: focused - gridSize,
      ArrowDown: focused + gridSize,
    }[event.key];
    if (next === undefined) return;

    event.preventDefault();
    grid.current?.querySelector<HTMLElement>(`[data-square="${next}"]`)?.focus();
  }

  const corner = "pointer-events-none absolute size-3 max-lg:hidden";

  return (
    <div className="relative border border-line bg-pit p-1 lg:py-3" style={{ "--frame": frameColor } as React.CSSProperties}>
      <span className={`${corner} -left-px -top-px border-l-2 border-t-2 border-(--frame)`} />
      <span className={`${corner} -right-px -top-px border-r-2 border-t-2 border-(--frame)`} />
      <span className={`${corner} -bottom-px -left-px border-b-2 border-l-2 border-(--frame)`} />
      <span className={`${corner} -bottom-px -right-px border-b-2 border-r-2 border-(--frame)`} />

      <div
        ref={grid}
        role="group"
        aria-label={`Territory map, ${gridSize} by ${gridSize} squares. Use the arrow keys to move.`}
        className={`mx-auto grid aspect-square touch-manipulation gap-px border border-raised bg-raised lg:w-[min(100%,max(440px,calc(100dvh-364px)))] 2xl:w-[min(100%,calc(100dvh-310px))] ${
          status === "ended"
            ? "w-[min(100%,max(300px,calc(100svh-400px)))]"
            : "w-[min(100%,max(312px,calc(100svh-318px)))]"
        }`}
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
        onClick={(event) => {
          const square = squareFrom(event.target);
          if (square !== null && canClaim && !owners[square]) onSelect(square);
        }}
        onFocus={(event) => setFocused(squareFrom(event.target) ?? 0)}
        onKeyDown={handleKeys}
        onPointerOver={handlePointer}
        onPointerLeave={() => onHover(null)}
      >
        {Array.from({ length: gridSize ** 2 }, (_, square) => {
          const owner = clansById.get(owners[square]);
          const isMine = square === mySquare;
          return (
            <Square
              key={square}
              square={square}
              label={`Sector ${formatSector(square, gridSize)}, ${owner?.name ?? "unclaimed"}${isMine ? ", your square" : ""}`}
              color={owner?.color}
              outline={isMine ? "#ffffff" : square === selected ? selectedColor : undefined}
              raised={square === selected}
              dimmed={!!owner && !!highlighted && !highlighted.includes(owner.id)}
              resting={resting}
              available={canClaim && !owner}
              focusable={square === focused}
            />
          );
        })}
      </div>
    </div>
  );
}
