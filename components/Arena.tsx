"use client";

import { useEffect, useMemo, useState } from "react";
import {
  formatSector,
  formatShare,
  getStandings,
  readableColor,
  type ArenaState,
} from "@/lib/competition";
import { useCompetition } from "@/lib/useCompetition";
import { useHumanCheck } from "@/lib/useHumanCheck";
import { Header } from "./Header";
import { Logo, TargetIcon } from "./Icons";
import { ChampionCard, ClanCards, ClanPicker, ClanRows, ShareBar } from "./Standings";
import { StatusPanel, type Notice } from "./StatusPanel";
import { TerritoryMap } from "./TerritoryMap";

export function Arena({ initialState }: { initialState: ArenaState | null }) {
  const { state, clockOffset, vote } = useCompetition(initialState);
  const { box, needsTap, prepare, getToken } = useHumanCheck();
  const [clanId, setClanId] = useState<string | null>(null);
  const [chosenSquare, setChosenSquare] = useState<number | null>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const [sending, setSending] = useState<"checking" | "claiming" | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [highlightWinner, setHighlightWinner] = useState(true);
  const standings = useMemo(() => (state ? getStandings(state) : []), [state]);

  useEffect(() => {
    if (notice !== "results_locked") return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  if (!state) {
    return (
      <main className="grid min-h-dvh place-content-center justify-items-center gap-3 p-6 text-center">
        <Logo />
        <h1 className="type-title">The arena is out of reach</h1>
        <p className="type-body text-fog">Trying to reconnect. This page updates by itself.</p>
      </main>
    );
  }

  const { clans, gridSize, owners, mySquare, status } = state;
  const ended = status === "ended";
  const started = status !== "waiting";
  const hasVoted = mySquare !== null;
  const canVote = !ended && !hasVoted && !sending;
  const claimed = Object.keys(owners).length;
  const open = gridSize ** 2 - claimed;
  const claimedShare = formatShare((claimed / gridSize ** 2) * 100);

  const lostSquare = chosenSquare !== null && !!owners[chosenSquare];
  const square = lostSquare || hasVoted ? null : chosenSquare;
  const clan = clans.find(({ id }) => id === clanId) ?? null;
  const myClan = hasVoted ? owners[mySquare] : ended ? null : clanId;

  const winners = ended ? standings.filter(({ rank }) => rank === 1) : [];
  const winnerIds = winners.map(({ id }) => id);
  const accent = winners.length === 1 ? readableColor(winners[0].color) : "var(--color-locked)";
  const marked = ended ? winnerIds : myClan ? [myClan] : [];

  function pickClan(id: string) {
    setClanId(id);
    setNotice(null);
    prepare();
  }

  function pickSquare(next: number) {
    setChosenSquare(next);
    setNotice(null);
  }

  async function confirm() {
    if (!clan || square === null || sending) return;
    setNotice(null);
    setSending("checking");
    const token = await getToken();
    if (token) setSending("claiming");
    const outcome = token ? await vote(clan.id, square, token) : "not_human";
    setNotice(outcome);
    if (outcome !== "unavailable" && outcome !== "not_human") setChosenSquare(null);
    setSending(null);
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Header
        state={state}
        clockOffset={clockOffset}
        highlightWinner={highlightWinner}
        onToggleHighlight={() => setHighlightWinner(!highlightWinner)}
        onOpenResults={() => setNotice("results_locked")}
      />

      <main className="grid flex-1 content-start max-lg:mx-auto max-lg:w-full max-lg:max-w-xl lg:grid-cols-[minmax(0,1fr)_min(33.34%,440px)] lg:content-stretch">
        <section className="flex min-w-0 flex-col gap-2 px-3 py-2 lg:gap-3 lg:p-6">
          {ended && <ChampionCard winners={winners} className="lg:hidden" />}

          <div className="hidden items-center gap-3 whitespace-nowrap lg:flex">
            <h2 className="type-title">
              {ended ? "Final territory map" : "Sector control map"}
            </h2>
            {ended ? (
              <span className="type-label border border-locked/80 bg-locked/10 px-2 py-0.5 font-semibold text-locked">Map locked</span>
            ) : (
              <span className="type-label border border-line bg-panel px-2 py-0.5 text-fog">
                Cursor {cursor === null ? "[--, --]" : formatSector(cursor, gridSize)}
              </span>
            )}
            <span className="type-label ml-auto text-fog">
              {ended ? `${claimedShare} claimed · ${open} unclaimed` : `${open} unclaimed`}
            </span>
            {!ended && (
              <span className="type-label border border-line bg-panel px-2 py-0.5 text-fog max-xl:hidden">No login required</span>
            )}
          </div>

          <div className={`flex gap-1 ${ended ? "flex-col-reverse lg:flex-col" : "flex-col"}`}>
            <ShareBar standings={standings} />
            <div className="type-label flex justify-between text-fog">
              <span className="max-lg:hidden">{ended ? "Final territory distribution" : "Clan territory share"}</span>
              <span className="lg:hidden">
                {!ended && !hasVoted && "Tap unclaimed square"}
                {ended && (winners.length > 1 ? "Final map · Winners highlighted" : "Final map · Winner highlighted")}
              </span>
              {ended ? (
                <>
                  <span className="max-lg:hidden" style={{ color: accent }}>
                    {winners.length > 1 ? "Tied" : `${winners[0].name} leads`} at {formatShare(winners[0].share)}
                  </span>
                  <span className="font-semibold text-locked lg:hidden">Locked</span>
                </>
              ) : (
                <>
                  <span className="max-lg:hidden">{claimedShare} contested</span>
                  <span className="lg:hidden">{open} open</span>
                </>
              )}
            </div>
          </div>

          <TerritoryMap
            state={state}
            selected={square}
            selectedColor={clan?.color ?? "#ffffff"}
            canClaim={canVote}
            highlighted={ended && highlightWinner ? winnerIds : null}
            frameColor={ended ? accent : undefined}
            onSelect={pickSquare}
            onHover={setCursor}
          />

          <StatusPanel
            state={state}
            clan={clan}
            square={square}
            sending={sending}
            humanCheck={box}
            needsTap={needsTap}
            notice={lostSquare && !hasVoted && !notice ? "square_taken" : notice}
            onConfirm={confirm}
            onCancel={() => setChosenSquare(null)}
          />

          {!ended && !hasVoted && (
            <ClanPicker clans={clans} standings={standings} picked={clanId} onPick={pickClan} />
          )}
          <ClanRows
            title={ended ? "Final leaderboard" : "Live standings"}
            standings={standings}
            marked={ended ? winnerIds : []}
            myClan={myClan}
            started={started}
          />
        </section>

        <aside className="hidden flex-col gap-4 border-l border-line bg-panel p-4 lg:flex">
          {ended ? (
            <ChampionCard winners={winners} className="" />
          ) : (
            <section className="flex gap-2 border border-line bg-card p-3">
              <TargetIcon />
              <div>
                <h2 className="type-name">How to participate</h2>
                <p className="type-body mt-1 text-fog">
                  Pick a clan, choose a square, confirm.
                </p>
              </div>
            </section>
          )}

          <section>
            <div className="mb-2 flex items-center justify-between whitespace-nowrap">
              <h2 className="type-section">
                {ended ? "Final leaderboard" : "Choose clan & standings"}
              </h2>
              <span className="type-label text-fog max-xl:hidden">{ended ? "Ranked by sectors" : `${clans.length} clans`}</span>
            </div>
            <ClanCards
              standings={standings}
              marked={marked}
              myClan={myClan}
              ended={ended}
              started={started}
              onPick={ended || hasVoted ? undefined : pickClan}
            />
          </section>

          {!ended && (
            <dl className="mt-auto grid grid-cols-3 gap-2 border-t border-line pt-3">
              {[
                ["Players", claimed],
                ["Claimed", claimed],
                ["Open", open],
              ].map(([label, value]) => (
                <div key={label} className="border border-line bg-card px-2.5 py-2">
                  <dt className="type-label text-fog">{label}</dt>
                  <dd className="type-value mt-0.5">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </aside>
      </main>
    </div>
  );
}
