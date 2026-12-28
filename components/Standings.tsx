import {
  formatShare,
  plural,
  readableColor,
  type Clan,
  type Standing,
} from "@/lib/competition";
import { Swatch, TrophyIcon } from "./Icons";

export function ShareBar({ standings }: { standings: Standing[] }) {
  return (
    <div className="flex h-2 border border-line bg-pit lg:h-2.5" aria-hidden>
      {standings.map((clan) => (
        <span
          key={clan.id}
          className="transition-[width] duration-500"
          style={{ width: `${clan.share}%`, backgroundColor: clan.color }}
        />
      ))}
    </div>
  );
}

function YourClan() {
  return <span className="type-tag whitespace-nowrap bg-pit px-1 py-0.5 text-snow">Your clan</span>;
}

type CardsProps = {
  standings: Standing[];
  marked: string[];
  myClan: string | null;
  ended: boolean;
  started: boolean;
  onPick?: (clan: string) => void;
};

export function ClanCards({ standings, marked, myClan, ended, started, onPick }: CardsProps) {
  return (
    <ul className="hidden flex-col gap-2 lg:flex">
      {standings.map((clan) => {
        const isMarked = marked.includes(clan.id);
        const Tag = onPick ? "button" : "div";
        return (
          <li key={clan.id}>
            <Tag
              aria-pressed={onPick ? isMarked : undefined}
              onClick={onPick && (() => onPick(clan.id))}
              className={`block w-full border px-3 py-2 text-left ${
                isMarked ? "bg-raised" : `border-line bg-card ${onPick ? "hover:bg-raised" : ""}`
              }`}
              style={isMarked ? { borderColor: clan.color } : undefined}
            >
              <span className="flex items-center gap-2">
                <span
                  className="type-label w-6 text-fog"
                  style={isMarked && ended ? { color: readableColor(clan.color) } : undefined}
                >
                  {started ? `#${clan.rank}` : "--"}
                </span>
                <Swatch color={clan.color} className="size-6" />
                <span className="type-name">{clan.name}</span>
                {clan.id === myClan && <YourClan />}
                <span className="type-value ml-auto">{formatShare(clan.share)}</span>
              </span>
              <span className="mt-1.5 block h-1.5 bg-pit">
                <span
                  className="block h-full rounded-r-[2px] transition-[width] duration-500"
                  style={{ width: `${clan.share}%`, backgroundColor: clan.color }}
                />
              </span>
              <span className="type-label mt-1.5 flex justify-between text-fog">
                <span>{plural(clan.sectors, "SECTOR")}</span>
                <span>{plural(clan.sectors, "PLAYER")}</span>
              </span>
            </Tag>
          </li>
        );
      })}
    </ul>
  );
}

export function ClanRows({ title, standings, marked, myClan, started }: Omit<CardsProps, "onPick" | "ended"> & { title: string }) {
  return (
    <section className="lg:hidden">
      <h2 className="type-section mb-1.5">{title}</h2>
      <ol className="flex flex-col gap-1">
        {standings.map((clan) => {
          const isMarked = marked.includes(clan.id);
          return (
            <li
              key={clan.id}
              className="flex h-7 items-center gap-2 whitespace-nowrap border border-line bg-card px-2.5"
              style={isMarked ? { borderColor: clan.color } : undefined}
            >
              <span
                className="type-label w-5 text-fog"
                style={isMarked ? { color: readableColor(clan.color) } : undefined}
              >
                {started ? `#${clan.rank}` : "--"}
              </span>
              <Swatch color={clan.color} className="size-2.5" />
              <span className="type-name">{clan.name}</span>
              {clan.id === myClan && <YourClan />}
              <span className="type-value ml-auto">
                {clan.sectors}{" "}
                <span className={clan.id === myClan ? "max-[359px]:hidden" : ""}>
                  ({formatShare(clan.share)})
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

type PickerProps = {
  clans: Clan[];
  standings: Standing[];
  picked: string | null;
  onPick: (clan: string) => void;
};

export function ClanPicker({ clans, standings, picked, onPick }: PickerProps) {
  return (
    <section className="lg:hidden">
      <div className="mb-1.5 flex items-center justify-between">
        <h2 className="type-section">Choose clan</h2>
        <span className="type-label text-fog">Tap to switch</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5 min-[360px]:grid-cols-3">
        {clans.map((clan) => {
          const share = standings.find(({ id }) => id === clan.id)?.share ?? 0;
          const isPicked = clan.id === picked;
          return (
            <button
              key={clan.id}
              aria-pressed={isPicked}
              onClick={() => onPick(clan.id)}
              className={`grid h-11 grid-cols-[auto_1fr] content-center items-center gap-x-1.5 border px-1.5 text-left ${isPicked ? "bg-raised" : "border-line bg-card"}`}
              style={isPicked ? { borderColor: clan.color } : undefined}
            >
              <Swatch color={clan.color} className="size-3" />
              <span className="type-name">{clan.name}</span>
              <span className={`col-start-2 flex h-[15px] items-center whitespace-nowrap ${isPicked ? "type-tag text-snow" : "type-label text-fog"}`}>
                {isPicked ? "Your clan" : `${Math.round(share)}%`}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function ChampionCard({ winners, className }: { winners: Standing[]; className: string }) {
  const [first] = winners;
  const isTie = winners.length > 1;
  const color = isTie ? "var(--color-locked)" : first.color;
  const textColor = isTie ? color : readableColor(color);
  const details = [
    { label: "Map share", value: formatShare(first.share) },
    { label: "Sectors", value: first.sectors },
    { label: "Players", value: first.sectors },
  ];

  return (
    <section className={`border-2 bg-card px-3 py-2 lg:p-4 ${className}`} style={{ borderColor: color }}>
      <div className="flex items-center justify-between">
        <h2 className="type-label font-semibold" style={{ color: textColor }}>
          {isTie ? "Joint champions" : "Champion clan"}
        </h2>
        <TrophyIcon color={textColor} />
      </div>

      <div className="mt-1 flex flex-col gap-2 lg:mt-2 lg:gap-3">
        {winners.map((clan) => (
          <div key={clan.id} className="flex items-center gap-3">
            <Swatch color={clan.color} className={isTie ? "size-6 lg:size-9" : "size-9 lg:size-12"} />
            <div>
              <p className={isTie ? "type-title" : "type-hero"}>
                {clan.name}
              </p>
              {!isTie && (
                <p className="type-label mt-1 text-fog">
                  <span className="max-lg:hidden">Territory victory</span>
                  <span className="lg:hidden">
                    {plural(clan.sectors, "SECTOR")} · {formatShare(clan.share)} of map
                  </span>
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {isTie && (
        <p className="type-label mt-1.5 text-fog lg:hidden">
          {plural(first.sectors, "SECTOR")} each · {formatShare(first.share)} of map
        </p>
      )}

      <dl className="mt-4 grid grid-cols-3 border-t border-line pt-2 max-lg:hidden">
        {details.map((detail) => (
          <div key={detail.label}>
            <dt className="type-label text-fog">{detail.label}</dt>
            <dd className="type-value">
              {detail.value}
              {isTie && " each"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
