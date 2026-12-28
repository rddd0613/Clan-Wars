"use client";

import { createClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState } from "react";
import { mergeState, type ArenaState, type VoteResult } from "./competition";

const CHECK_EVERY = 15_000;
const RESYNC_AFTER = 60_000;
const GIVE_UP_AFTER = 15_000;

export function useCompetition(initial: ArenaState | null) {
  const [state, setState] = useState(initial);
  const [clockOffset, setClockOffset] = useState<number | null>(null);
  const newestServerTime = useRef(0);
  const lastSync = useRef(0);
  const connected = useRef(false);

  const receive = useCallback((incoming: ArenaState, sentAt: number) => {
    lastSync.current = performance.now();
    if (incoming.serverNow > newestServerTime.current) {
      newestServerTime.current = incoming.serverNow;
      setClockOffset(incoming.serverNow - (sentAt + performance.now()) / 2);
    }
    setState((current) => mergeState(current, incoming));
  }, []);

  const refresh = useCallback(async () => {
    const sentAt = performance.now();
    try {
      const response = await fetch("/api/state", {
        cache: "no-store",
        signal: AbortSignal.timeout(GIVE_UP_AFTER),
      });
      if (response.ok) receive(await response.json(), sentAt);
    } catch {
      return;
    }
  }, [receive]);

  const vote = useCallback(
    async (clan: string, square: number, token: string): Promise<VoteResult> => {
      const sentAt = performance.now();
      try {
        const response = await fetch("/api/vote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ clan, square, token }),
          signal: AbortSignal.timeout(GIVE_UP_AFTER),
        });
        const { result, state } = await response.json();
        if (state) receive(state, sentAt);
        else await refresh();
        return result;
      } catch {
        await refresh();
        return "unavailable";
      }
    },
    [receive, refresh],
  );

  useEffect(() => {
    const firstSync = setTimeout(refresh);
    const resync = setInterval(() => {
      const isStale = performance.now() - lastSync.current > RESYNC_AFTER;
      if (document.visibilityState === "visible" && (!connected.current || isStale)) refresh();
    }, CHECK_EVERY);
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", refresh);

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      { auth: { persistSession: false } },
    );
    const channel = supabase
      .channel("arena")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "territories" },
        ({ new: claim }) => {
          setState(
            (current) =>
              current && {
                ...current,
                owners: { ...current.owners, [claim.square]: claim.clan_id },
              },
          );
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "competition" },
        refresh,
      )
      .subscribe((status) => {
        connected.current = status === "SUBSCRIBED";
        if (connected.current) refresh();
      });

    return () => {
      clearTimeout(firstSync);
      clearInterval(resync);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", refresh);
      supabase.removeChannel(channel);
    };
  }, [refresh]);

  const status = state?.status;
  const endsAt = state?.endsAt;

  useEffect(() => {
    if (status !== "active" || !endsAt || clockOffset === null) return;

    const timeLeft = endsAt - clockOffset - performance.now();
    const closing = setTimeout(() => {
      setState((current) => current && { ...current, status: "ended" });
      refresh();
    }, Math.max(0, timeLeft));
    return () => clearTimeout(closing);
  }, [status, endsAt, clockOffset, refresh]);

  return { state, clockOffset, vote };
}
