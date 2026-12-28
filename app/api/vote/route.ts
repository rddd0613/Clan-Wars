import type { VoteResult } from "@/lib/competition";
import { claimTerritory, getArenaState, getDevice } from "@/lib/server";

const statusCodes: Record<VoteResult, number> = {
  started: 201,
  claimed: 201,
  already_voted: 409,
  square_taken: 409,
  ended: 403,
  invalid: 400,
  no_device: 401,
  unavailable: 503,
};

function reply(result: VoteResult, state: unknown = null) {
  return Response.json({ result, state }, { status: statusCodes[result] });
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return reply("invalid");
  }

  const body = await request.json().catch(() => null);
  const clan = body?.clan;
  const square = body?.square;
  if (typeof clan !== "string" || !Number.isInteger(square) || Math.abs(square) > 9999) {
    return reply("invalid");
  }

  try {
    const device = await getDevice();
    if (!device) return reply("no_device");

    const result = await claimTerritory(device, clan, square);
    return reply(result, await getArenaState(device).catch(() => null));
  } catch (error) {
    console.error(error);
    return reply("unavailable");
  }
}
