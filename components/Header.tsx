"use client";

import { useEffect, useState } from "react";
import { DAY, formatTime, plural, type ArenaState } from "@/lib/competition";
import { Logo } from "./Icons";

const badges = {
  waiting: { text: "Waiting", style: "border-fog/60 text-fog" },
  active: { text: "Live", style: "border-live/70 bg-live/10 text-live" },
  ended: { text: "Locked", style: "border-locked/80 bg-locked/10 text-locked" },
};

function Countdown({ state, clockOffset }: { state: ArenaState; clockOffset: number | null }) {
  const { status, endsAt, serverNow } = state;
  const [time, setTime] = useState(() => formatTime(endsAt ? endsAt - serverNow : DAY));

  useEffect(() => {
    if (status !== "active" || !endsAt || clockOffset === null) return;

    const tick = () => setTime(formatTime(endsAt - clockOffset - performance.now()));
    tick();
    const timer = setInterval(tick, 200);
    return () => clearInterval(timer);
  }, [status, endsAt, clockOffset]);

  const shown = status === "active" ? time : formatTime(status === "waiting" ? DAY : 0);

  return (
    <span role="timer" aria-label={shown} className={status === "ended" ? "text-locked" : ""}>
      {[...shown].map((mark, position) => (
        <span key={position} className={`inline-block text-center ${mark === ":" ? "w-[0.4em]" : "w-[0.72em]"}`}>
          {mark}
        </span>
      ))}
    </span>
  );
}

type Props = {
  state: ArenaState;
  clockOffset: number | null;
  highlightWinner: boolean;
  onToggleHighlight: () => void;
  onOpenResults: () => void;
};

export function Header({ state, clockOffset, highlightWinner, onToggleHighlight, onOpenResults }: Props) {
  const ended = state.status === "ended";
  const claimed = Object.keys(state.owners).length;
  const total = state.gridSize ** 2;
  const badge = badges[state.status];
  const time = <Countdown state={state} clockOffset={clockOffset} />;

  const stats = [
    {
      label: ended ? "Total participants" : "Participants",
      shortLabel: "Players",
      value: plural(claimed, "VOTE"),
      shortValue: claimed,
    },
    {
      label: ended ? "Final claimed" : "Claimed sectors",
      shortLabel: "Claimed",
      value: `${claimed} / ${total}`,
      shortValue: `${claimed}/${total}`,
    },
    {
      label: ended ? "Competition timer" : "Time remaining",
      shortLabel: ended ? "Timer" : "Time left",
      value: time,
      shortValue: time,
    },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-panel lg:static lg:grid lg:h-14 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
      <div className="flex h-10 items-center gap-1.5 whitespace-nowrap px-3 max-lg:border-b min-[360px]:gap-2 max-lg:border-line lg:h-12 lg:gap-2.5 lg:px-4">
        <Logo />
        <h1 className="type-section">Clan Wars</h1>
        <span
          className={`type-label flex items-center gap-1.5 rounded-[2px] border px-1.5 py-0.5 max-lg:ml-auto min-[360px]:px-2 ${badge.style}`}
        >
          <span className="size-1.5 rounded-full bg-current" />
          {badge.text}
        </span>
        {!ended && (
          <button
            onClick={onOpenResults}
            className="type-label relative rounded-[2px] border border-line bg-card px-1.5 py-0.5 text-snow min-[360px]:px-2 after:absolute after:-inset-x-1 after:-inset-y-2.5 lg:hidden"
          >
            Results
          </button>
        )}
      </div>

      <dl className="flex justify-between px-3 py-1 lg:h-full lg:border-l lg:border-line lg:p-0">
        {stats.map((stat) => (
          <div
            key={stat.shortLabel}
            className="flex flex-col justify-center last:max-lg:text-right lg:border-r lg:border-line lg:px-4"
          >
            <dt className="type-label text-fog">
              <span className="lg:hidden">{stat.shortLabel}</span>
              <span className="max-lg:hidden">{stat.label}</span>
            </dt>
            <dd className="type-value">
              <span className="lg:hidden">{stat.shortValue}</span>
              <span className="max-lg:hidden">{stat.value}</span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="hidden justify-self-end px-4 lg:block">
        {ended ? (
          <button
            aria-pressed={highlightWinner}
            onClick={onToggleHighlight}
            className={`type-label rounded-[2px] border px-3 py-1 font-medium ${
              highlightWinner ? "border-line bg-raised text-snow" : "border-line text-fog hover:text-snow"
            }`}
          >
            Highlight winner only
          </button>
        ) : (
          <div className="type-label flex rounded-[2px] border border-line bg-pit p-px font-medium">
            <span className="rounded-[1px] bg-snow px-3 py-0.5 text-ink">Live arena</span>
            <button
              onClick={onOpenResults}
              className="px-3 py-0.5 text-fog hover:text-snow"
            >
              Final results
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
