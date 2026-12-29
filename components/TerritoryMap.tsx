"use client";

import { memo, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { formatPosition, getLayout, type ArenaState } from "@/lib/competition";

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
};

export function TerritoryMap({
  state,
  selected,
  selectedColor,
  canClaim,
  highlighted,
  frameColor = "#5b637c",
  onSelect,
}: Props) {
  const { mapSize, owners, clans, mySquare, status } = state;
  const grid = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(0);
  const layout = useMemo(() => getLayout(mapSize), [mapSize]);
  const clansById = useMemo(() => new Map(clans.map((clan) => [clan.id, clan])), [clans]);
  const resting = status === "ended" ? "#202534" : "#12151e";

  function squareFrom(target: EventTarget) {
    const cell = (target as HTMLElement).closest<HTMLElement>("[data-square]");
    return cell ? Number(cell.dataset.square) : null;
  }

  function handleKeys(event: KeyboardEvent) {
    const column = focused % mapSize;
    const next = {
      ArrowLeft: column > 0 ? focused - 1 : focused,
      ArrowRight: column < mapSize - 1 ? focused + 1 : focused,
      ArrowUp: focused - mapSize,
      ArrowDown: focused + mapSize,
    }[event.key];
    if (next === undefined) return;

    event.preventDefault();
    grid.current?.querySelector<HTMLElement>(`[data-square="${layout[next]}"]`)?.focus();
  }

  const corner = "pointer-events-none absolute size-3 max-lg:hidden";

  return (
    <div className="relative border border-line bg-pit p-1 max-[576px]:-mx-3 max-[576px]:border-x-0 max-[576px]:p-0 lg:py-3" style={{ "--frame": frameColor } as React.CSSProperties}>
      <span className={`${corner} -left-px -top-px border-l-2 border-t-2 border-(--frame)`} />
      <span className={`${corner} -right-px -top-px border-r-2 border-t-2 border-(--frame)`} />
      <span className={`${corner} -bottom-px -left-px border-b-2 border-l-2 border-(--frame)`} />
      <span className={`${corner} -bottom-px -right-px border-b-2 border-r-2 border-(--frame)`} />

      <div
        ref={grid}
        role="group"
        aria-label={`Territory map, ${mapSize} by ${mapSize} squares. Use the arrow keys to move.`}
        className={`mx-auto grid aspect-square touch-manipulation gap-px border border-raised bg-raised max-[576px]:w-full max-[576px]:border-0 lg:w-[min(100%,max(440px,100dvh-364px))] ${
          status === "ended"
            ? "w-[min(100%,max(300px,100svh-400px))]"
            : "w-[min(100%,max(330px,100svh-318px))]"
        }`}
        style={{ gridTemplateColumns: `repeat(${mapSize}, minmax(0, 1fr))` }}
        onClick={(event) => {
          const square = squareFrom(event.target);
          if (square !== null && canClaim && !owners[square]) onSelect(square);
        }}
        onFocus={(event) => setFocused(layout.indexOf(squareFrom(event.target) ?? 0))}
        onKeyDown={handleKeys}
      >
        {layout.map((square, position) => {
          const owner = clansById.get(owners[square]);
          const isMine = square === mySquare;
          return (
            <Square
              key={square}
              square={square}
              label={`Sector ${formatPosition(position, mapSize)}, ${owner?.name ?? "unclaimed"}${isMine ? ", your square" : ""}`}
              color={owner?.color}
              outline={isMine ? "#ffffff" : square === selected ? selectedColor : undefined}
              raised={square === selected}
              dimmed={!!owner && !!highlighted && !highlighted.includes(owner.id)}
              resting={resting}
              available={canClaim && !owner}
              focusable={position === focused}
            />
          );
        })}
      </div>
    </div>
  );
}
