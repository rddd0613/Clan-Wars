export type Status = "waiting" | "active" | "ended";

export type Clan = {
  id: string;
  name: string;
  color: string;
};

export type ArenaState = {
  serverNow: number;
  status: Status;
  startedAt: number | null;
  endsAt: number | null;
  side: number;
  clans: Clan[];
  owners: Record<string, string>;
  mySquare: number | null;
};

export type VoteResult =
  | "started"
  | "claimed"
  | "already_voted"
  | "square_taken"
  | "ended"
  | "invalid"
  | "no_device"
  | "not_human"
  | "unavailable";

export type Standing = Clan & {
  sectors: number;
  share: number;
  rank: number;
};

export const DAY = 24 * 60 * 60 * 1000;

const mapGrowth = [
  { size: 20, left: 0, top: 0 },
  { size: 30, left: 5, top: 5 },
  { size: 40, left: 5, top: 0 },
  { size: 50, left: 5, top: 0 },
];

export function getLayout(side: number) {
  let map: number[][] = [];

  for (const { size, left, top } of mapGrowth.filter((step) => step.size <= side)) {
    const previous = map;
    let nextSquare = previous.length ** 2;
    map = Array.from({ length: size }, (_, row) =>
      Array.from({ length: size }, (_, column) => previous[row - top]?.[column - left] ?? nextSquare++),
    );
  }

  return map.flat();
}

export function hasResult({ status, owners, side }: ArenaState) {
  return status === "ended" || Object.keys(owners).length === side ** 2;
}

export function getStandings({ clans, owners, side }: ArenaState): Standing[] {
  const counts: Record<string, number> = {};
  for (const clanId of Object.values(owners)) {
    counts[clanId] = (counts[clanId] ?? 0) + 1;
  }

  const sorted = clans
    .map((clan) => {
      const sectors = counts[clan.id] ?? 0;
      return { ...clan, sectors, share: (sectors / side ** 2) * 100 };
    })
    .sort((a, b) => b.sectors - a.sectors);

  return sorted.map((clan) => ({
    ...clan,
    rank: sorted.findIndex((other) => other.sectors === clan.sectors) + 1,
  }));
}

export function mergeState(current: ArenaState | null, incoming: ArenaState): ArenaState {
  if (!current) return incoming;

  const sameCompetition =
    current.startedAt === null || current.startedAt === incoming.startedAt;
  const latest = incoming.serverNow >= current.serverNow ? incoming : current;
  if (!sameCompetition) return latest;

  return {
    ...latest,
    owners: { ...current.owners, ...incoming.owners },
    mySquare: incoming.mySquare ?? current.mySquare,
  };
}

export function formatTime(milliseconds: number) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export function formatSector(square: number, { side }: ArenaState) {
  return formatPosition(getLayout(side).indexOf(square), side);
}

export function formatPosition(position: number, columns: number) {
  const column = String((position % columns) + 1).padStart(2, "0");
  const row = String(Math.floor(position / columns) + 1).padStart(2, "0");
  return `[${column},\u00a0${row}]`;
}

export function formatShare(share: number) {
  return `${share.toFixed(1)}%`;
}

export function plural(count: number, word: string) {
  return `${count.toLocaleString("en-US")} ${word}${count === 1 ? "" : "S"}`;
}

export function readableColor(color: string) {
  const tooDarkForText = ["#991B1B", "#1D4ED8"].includes(color);
  return tooDarkForText ? `color-mix(in srgb, ${color} 55%, white)` : color;
}
