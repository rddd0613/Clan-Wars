import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { ArenaState, VoteResult } from "./competition";
import { DEVICE_COOKIE, hashDeviceToken } from "./device";

let client: SupabaseClient | null = null;

function getClient() {
  client ??= createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  return client;
}

async function callDatabase<T>(name: string, args: Record<string, unknown>) {
  const { data, error } = await getClient()
    .rpc(name, args)
    .abortSignal(AbortSignal.timeout(8000));
  if (error) throw new Error(`${name} failed: ${error.message}`);
  return data as T;
}

export async function getDevice() {
  const store = await cookies();
  return hashDeviceToken(store.get(DEVICE_COOKIE)?.value);
}

export function getArenaState(device: string | null) {
  return callDatabase<ArenaState>("arena_state", { p_token_hash: device });
}

export function claimTerritory(device: string, clan: string, square: number) {
  return callDatabase<VoteResult>("claim_territory", {
    p_token_hash: device,
    p_clan_id: clan,
    p_square: square,
  });
}

export async function isHuman(token: unknown) {
  if (typeof token !== "string" || !token || token.length > 2048) return false;

  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) throw new Error("TURNSTILE_SECRET_KEY is missing");

  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret, response: token }),
    signal: AbortSignal.timeout(8000),
  });
  const { success } = await response.json();
  return success === true;
}
