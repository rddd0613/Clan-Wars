import type { ReactNode, RefObject } from "react";
import { formatSector, type ArenaState, type Clan, type VoteResult } from "@/lib/competition";
import { LockIcon, Swatch } from "./Icons";

export type Notice = VoteResult | "results_locked";

type Props = {
  state: ArenaState;
  clan: Clan | null;
  square: number | null;
  sending: "checking" | "claiming" | null;
  humanCheck: RefObject<HTMLDivElement | null>;
  needsTap: boolean;
  notice: Notice | null;
  onConfirm: () => void;
  onCancel: () => void;
};

const failures: Partial<Record<Notice, { title: string; text: string }>> = {
  square_taken: {
    title: "That square was just taken",
    text: "Another player got there first. Your vote is still unused, so pick a different square.",
  },
  invalid: {
    title: "That claim was not accepted",
    text: "Pick a clan and an open square, then try again.",
  },
  no_device: {
    title: "Cookies are blocked",
    text: "Allow cookies for this site and reload the page. They are used only to count one vote per device.",
  },
  not_human: {
    title: "The human check did not pass",
    text: "Your vote is still unused. Try again, or turn off any blocker for this site.",
  },
  unavailable: {
    title: "Your claim did not go through",
    text: "The arena could not be reached. Check your connection and try again.",
  },
};

function getMessage({ state, clan, square, sending, needsTap, notice }: Props) {
  const { gridSize, owners, clans, mySquare, status } = state;

  if (notice === "results_locked") {
    return {
      title: "Results are still locked",
      text: "They open for everyone when the countdown ends.",
    };
  }

  if (mySquare !== null) {
    const myClan = clans.find(({ id }) => id === owners[mySquare]);
    const sector = formatSector(mySquare, gridSize);
    if (notice === "started") {
      return {
        title: `First blood · ${myClan?.name} holds ${sector}`,
        text: "Your vote started the competition. The 24-hour countdown is running for everyone.",
      };
    }
    if (notice === "claimed") {
      return {
        title: `Territory claimed · ${myClan?.name} holds ${sector}`,
        text: "Your square is locked in for good. Watch the map to see how your clan does.",
      };
    }
    return {
      title: `You already voted · ${myClan?.name}`,
      text: `Your square is ${sector}, outlined in white. Each device can claim one square.`,
    };
  }

  if (Object.keys(owners).length === gridSize ** 2) {
    return {
      title: "Every square is claimed",
      text: "No votes are left. The final results open when the countdown ends.",
    };
  }

  if (sending === "checking") {
    if (needsTap) return { title: "One quick check", text: "Tick the box below to lock in your claim." };
    return { title: "Checking you are human", text: "This takes a moment." };
  }

  if (sending) return { title: "Locking in your claim", text: "Hold on a moment." };

  if (notice && failures[notice]) return failures[notice];

  if (square !== null && clan) {
    return {
      title: `Claim ${formatSector(square, gridSize)} for ${clan.name}?`,
      text: "You get one vote. It cannot be changed afterwards.",
    };
  }

  if (square !== null) {
    return {
      title: `${formatSector(square, gridSize)} marked · Now pick a clan`,
      text: "Choose the clan this square will belong to.",
    };
  }

  if (clan) {
    return {
      title: `Ready to deploy · ${clan.name} selected`,
      text:
        status === "waiting"
          ? "Claim any square to start the war. The first vote starts the 24-hour countdown."
          : "Click any dark unclaimed square on the grid to lock in your territory claim.",
    };
  }

  return status === "waiting"
    ? {
        title: "Waiting for the first vote",
        text: "Pick a clan and claim a square to start the 24 hours.",
      }
    : {
        title: "Pick your clan",
        text: "Select a clan, then choose any empty square.",
      };
}

function Panel({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-x-3 gap-y-2 border border-line bg-panel px-3 py-1.5 lg:min-h-[60px] lg:px-4 lg:py-2.5"
    >
      {children}
    </div>
  );
}

export function StatusPanel(props: Props) {
  const { state, clan, square, sending, humanCheck, onConfirm, onCancel } = props;

  if (state.status === "ended") {
    return (
      <Panel>
        <LockIcon />
        <p className="type-body flex-1 text-fog">
          Competition has concluded. Territory claiming is permanently disabled.
        </p>
        <span className="type-label text-fog">Final</span>
      </Panel>
    );
  }

  const { title, text } = getMessage(props);
  const myClan = state.mySquare === null ? clan : state.clans.find(({ id }) => id === state.owners[state.mySquare!]);
  const canConfirm = square !== null && !!clan && state.mySquare === null;

  return (
    <Panel>
      <Swatch color={myClan?.color ?? "#5b637c"} />
      <div className="min-w-0 flex-1 basis-56">
        <p className="type-name">{title}</p>
        <p className="type-body mt-0.5 text-fog">{text}</p>
      </div>
      <div ref={humanCheck} className="w-full empty:hidden" />
      {canConfirm && (
        <div className="flex gap-2 max-lg:w-full">
          <button
            onClick={onConfirm}
            disabled={!!sending}
            className="type-value h-10 bg-snow px-4 text-ink hover:bg-white disabled:opacity-50 max-lg:flex-1"
          >
            {sending ? "Claiming" : "Claim square"}
          </button>
          <button
            onClick={onCancel}
            disabled={!!sending}
            className="type-value h-10 border border-line bg-card px-4 text-snow hover:bg-raised disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      )}
    </Panel>
  );
}
