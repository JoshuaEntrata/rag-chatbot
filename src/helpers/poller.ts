import { broadcast } from "../libs/websocket";

export async function pollDive() {
  // scaffold only
  broadcast({ type: "poll", msg: "polled" });
}
