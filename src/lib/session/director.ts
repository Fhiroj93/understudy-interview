import type { Bank } from "@/data/questions";
import { roleOf } from "@/data/roles";
import type { TopicId } from "@/data/topics";
import { Stagehand } from "../motion/stagehand";
import { prefersCalm } from "../motion/ticker";
import { Store } from "../store/store";
import { buildScenes, buildWeak, plannedFollowUp } from "./plan";
import { askedBefore, isWeak, topicsOf } from "./results";
import { begin } from "./state";
import { act, current, lastPlan, leave, past, start } from "./store";
import type { Act, Mode, Plan, Scene } from "./types";

/** Says what happens on the stage and in which order: close the curtain, change the set, open it again. */

/** What hangs in front of the closed curtain. */
export type Front = { kind: "programme" } | { kind: "act"; act: Act; number: number; count: number } | { kind: "verdict" } | null;

export interface View {
  front: Front;
  /** The curtain hangs still, so the things in front of it can be used. */
  ready: boolean;
  /** Why the show could not start. */
  trouble: string | null;
}

export const hand = new Stagehand();

const FIRST: View = { front: { kind: "programme" }, ready: true, trouble: null };

function onArrival(): View {
  const session = typeof window === "undefined" ? null : current.read();
  if (!session) return FIRST;
  if (session.endedAt) return { front: { kind: "verdict" }, ready: true, trouble: null };
  hand.startOpen();
  return { front: null, ready: false, trouble: null };
}
export const view = new Store<View>(onArrival(), FIRST);

const nextPaint = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

let bank: Promise<Bank> | null = null;
/** The questions are a separate download. Asking for them early makes the start feel instant. */
export const loadBank = () => (bank ??= import("@/data/questions").then((module) => module.BANK).catch((error) => {
  bank = null;
  throw error;
}));

/** Notes make the stage taller than the window, so before something new happens we go back to its top. */
function toTheTop() {
  const stage = document.getElementById("stage");
  if (stage && stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ behavior: prefersCalm() ? "instant" : "smooth", block: "start" });
}

/** Hangs new words on the cloth, closes the curtain and then calls `change` while nobody can see the set. */
async function closeWith(front: Front, change: () => void) {
  toTheTop();
  view.write({ front, ready: false, trouble: null });
  await nextPaint();
  hand.print();
  await hand.close();
  change();
  view.write({ front, ready: true, trouble: null });
}

async function openOn() {
  view.write({ front: null, ready: false, trouble: null });
  // Started from another page: there is no curtain yet, and the stage will open without one.
  if (!hand.isThere) return hand.startOpen();
  await nextPaint();
  await hand.open();
}

async function play(scenes: Scene[], plan: Plan, mode: Mode) {
  start(begin(scenes, plan, mode, Date.now()));
  await openOn();
}

export async function raise(mode: Mode) {
  const plan = lastPlan.read();
  try {
    const scenes = buildScenes(plan, await loadBank(), askedBefore(past.read()));
    await play(scenes, plan, mode);
  } catch {
    view.write({ ...FIRST, trouble: "The questions did not arrive. Please check your connection and try again." });
  }
}

/** Starts with questions that the visitor's own AI has written about their résumé. */
export const raiseWith = (scenes: Scene[], mode: Mode) => play(scenes, lastPlan.read(), mode);

let moving = false;

/** On to the next question. Between two rounds the curtain falls and says what comes next. */
export async function goOn() {
  const session = current.read();
  if (!session || session.endedAt || moving) return;
  const scene = session.scenes[session.at];
  const next = session.scenes[session.at + 1];
  if (next && next.act === scene.act) {
    toTheTop();
    return act({ type: "next", now: Date.now() });
  }
  moving = true;
  try {
    if (!next) return await finish();
    const acts = session.scenes.map((item) => item.act).filter((name, index, all) => index === 0 || name !== all[index - 1]);
    const count = session.scenes.filter((item) => item.act === next.act).length;
    await closeWith({ kind: "act", act: next.act, number: acts.indexOf(next.act) + 1, count }, () => act({ type: "next", now: Date.now() }));
    await wait(1500);
    await openOn();
  } finally {
    moving = false;
  }
}

/** Adds the follow-up question that belongs to this one, if this interviewer asks it. */
export function addFollowUp() {
  const session = current.read();
  const scene = session?.scenes[session.at];
  if (!session || !scene) return;
  const talks = session.scenes.slice(0, session.at).filter((item) => item.type === "talk" && !item.followUp).length;
  const followUp = plannedFollowUp(scene, session.plan.manner, talks);
  if (followUp) act({ type: "insert", scene: followUp });
}

export const finish = () => closeWith({ kind: "verdict" }, () => {
  act({ type: "end", now: Date.now() });
  scrollTo({ top: 0, behavior: "instant" });
});

export async function backToProgramme() {
  scrollTo({ top: 0, behavior: "instant" });
  const wasOpen = view.read().front === null;
  if (wasOpen) return closeWith({ kind: "programme" }, leave);
  leave();
  view.write(FIRST);
  await nextPaint();
  hand.print(-60);
}

/** Practise again what went badly, in this rehearsal or in all of them. */
export async function practiseWeak(topics?: readonly TopicId[]) {
  const session = current.read();
  const weak = topicsOf(topics ? past.read() : session ? [session] : past.read()).filter((result) => (topics ? topics.includes(result.topic) : isWeak(result)));
  const plan = session?.plan ?? lastPlan.read();
  const scenes = buildWeak(weak, plan.level, await loadBank(), askedBefore(past.read())).filter((scene) => scene.type === "talk" || roleOf(plan.role).codes);
  if (!scenes.length) return;
  scrollTo({ top: 0, behavior: "instant" });
  await play(scenes, plan, "rehearse");
}
