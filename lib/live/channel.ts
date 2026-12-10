import type { AnswerValue } from "../quiz/types.ts";
import type { GameState } from "./game.ts";

/** Every message on a game's channel. Players send join/answer/hello; the host sends state/reject. */
export type LiveMessage =
  | { kind: "hello"; from: string }
  | { kind: "join"; from: string; name: string }
  | { kind: "answer"; from: string; index: number; value: AnswerValue }
  | { kind: "state"; state: GameState }
  | { kind: "reject"; to: string; reason: string }
  | { kind: "cancelled" };

export type LiveChannel = { send(msg: LiveMessage): void; close(): void };

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * True when Supabase Realtime is set up, so phones on other networks can join. Without it the
 * game falls back to BroadcastChannel, which only reaches other tabs in this same browser.
 */
export const realtimeConfigured = Boolean(url && key);

/** Join the game's room. Neither transport echoes your own messages back to you. */
export async function openChannel(pin: string, onMessage: (msg: LiveMessage) => void): Promise<LiveChannel> {
  const room = `live-${pin}`;
  if (!realtimeConfigured) {
    const bc = new BroadcastChannel(room);
    bc.onmessage = (e) => onMessage(e.data as LiveMessage);
    return { send: (msg) => bc.postMessage(msg), close: () => bc.close() };
  }

  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(url!, key!, { auth: { persistSession: false } });
  // ponytail: public broadcast room guarded only by the 6-digit PIN; fine for teammates, add
  // private channels + RLS if games ever carry anything sensitive.
  const channel = supabase.channel(room, { config: { broadcast: { self: false } } });
  channel.on("broadcast", { event: "msg" }, ({ payload }) => onMessage(payload as LiveMessage));
  await new Promise<void>((resolve, reject) => {
    channel.subscribe((status, err) => {
      if (status === "SUBSCRIBED") resolve();
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") reject(err ?? new Error(status));
    });
  });
  return {
    send: (msg) => void channel.send({ type: "broadcast", event: "msg", payload: msg }),
    close: () => void supabase.removeChannel(channel),
  };
}
