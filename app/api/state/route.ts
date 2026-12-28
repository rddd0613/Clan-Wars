import { getArenaState, getDevice } from "@/lib/server";

export async function GET() {
  try {
    const state = await getArenaState(await getDevice());
    return Response.json(state, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
