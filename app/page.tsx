import { Arena } from "@/components/Arena";
import { getArenaState, getDevice } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function Page() {
  const state = await getArenaState(await getDevice()).catch((error) => {
    console.error(error);
    return null;
  });

  return <Arena initialState={state} />;
}
