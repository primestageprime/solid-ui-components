// "Send to Claude" (from the Compose run, 2026-12-23): what the person changed
// on the page since the last send goes to Claude as a comment, which starts the
// next round in the thread with no need to say "done". What changed is worked
// out, never kept; only what was last sent is. The artifact must declare the
// `comments` capability beside `db`; the first send asks the person to let the
// page comment for them.
import { type Component, Show, createResource } from "solid-js";
import { createSignal } from "../../../src/internal/solid-compat";
import { PrimaryButton } from "../../../src/index";
import { createKept } from "./kept";

interface Anchor { readonly path: string; readonly x: number; readonly y: number }
type Target = { readonly anchor: Anchor; readonly text: string } | { readonly threadId: string; readonly text: string };
interface Comments {
  anchorFor(el: Element): Promise<Anchor>;
  canSendToClaude(): Promise<string>;
  sendToClaude(target: Target): Promise<{ readonly threadId: string }>;
}
const host = (window as { readonly claude?: { use(name: "comments"): Promise<Comments | null> } }).claude;
const comments: Promise<Comments | null> = host?.use("comments").catch(() => null) ?? Promise.resolve(null);

/** What the person has said on the page, as "what → answer". */
export type Said = Readonly<Record<string, string>>;
const line = (what: string, now: string): string => `${what}${what.endsWith("?") ? "" : ":"} ${now}`;
/** One line per thing that is new, different or gone. */
export const changesFrom = (before: Said, now: Said): readonly string[] => [
  ...Object.entries(now).flatMap(([k, v]) => (before[k] === v ? [] : [line(k, v)])),
  ...Object.keys(before).flatMap((k) => (k in now ? [] : [line(k, "taken back")])),
];

type Phase = { readonly is: "idle" } | { readonly is: "sending" } | { readonly is: "sent" } | { readonly is: "failed"; readonly code: string };
const WHY: Readonly<Record<string, string>> = {
  consent_required: "Not sent, because the page isn't allowed to comment for you yet.",
  claude_unavailable: "Not sent, because Claude can't be reached right now. Say \"done\" in the thread instead.",
};
const plural = (n: number): string => (n === 1 ? "1 change" : `${n} changes`);

export const SendRound: Component<{ key: string; said: () => Said }> = (p) => {
  const [sent, setSent] = createKept<Said>(`${p.key}-sent`, (raw) => (typeof raw === "object" && raw !== null ? (raw as Said) : {}));
  const changes = (): readonly string[] => changesFrom(sent(), p.said());
  let spot: HTMLSpanElement | undefined;
  let thread: string | null = null; // One comment thread per visit.
  const [phase, setPhase] = createSignal<Phase>({ is: "idle" });
  const [ready] = createResource(() => changes().length, async (): Promise<string> => {
    try { return (await (await comments)?.canSendToClaude()) ?? "off"; } catch { return "off"; }
  });
  const send = async (): Promise<void> => {
    const now = p.said();
    const text = [`${plural(changes().length)} on the page. Please run the next round.`, ...changes().map((c) => `- ${c}`)].join("\n").slice(0, 3000);
    setPhase({ is: "sending" });
    try {
      const c = await comments;
      if (!c) throw { code: "claude_unavailable" };
      thread = (await c.sendToClaude(thread ? { threadId: thread, text } : { anchor: await c.anchorFor(spot!), text })).threadId;
      setSent(now);
      setPhase({ is: "sent" });
    } catch (e) {
      setPhase({ is: "failed", code: (e as { readonly code?: string } | null)?.code ?? "" });
    }
  };
  const failed = () => { const f = phase(); return f.is === "failed" ? f : null; };
  return (
    <span ref={spot} class="nd-send">
      <Show when={changes().length > 0} fallback={<Show when={phase().is === "sent"}><span class="nd-muted">Sent. Claude is on it.</span></Show>}>
        <PrimaryButton disabled={ready() !== "available" || phase().is === "sending"} onClick={() => { void send(); }}>{phase().is === "sending" ? "Sending" : `Send ${plural(changes().length)} to Claude`}</PrimaryButton>
        <Show when={failed()} fallback={<Show when={ready() && ready() !== "available"}><span class="nd-muted">Claude can't be started from here right now. Say "done" in the thread.</span></Show>}>
          {(f) => <span class="nd-muted">{WHY[f().code] ?? "That didn't go through. Try again, or say \"done\" in the thread."}</span>}
        </Show>
      </Show>
    </span>
  );
};
