import { ROLES } from "@/data/roles";
import { LEVELS } from "@/data/types";
import { saved } from "../store/saved";
import { hasWork, update, type Change } from "./state";
import type { Plan, Session } from "./types";

/** Everything the site remembers. It stays in this browser, and one button on the reviews page deletes it. */

const KEPT = 30;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

export function readSession(value: unknown): Session | null {
  if (!isObject(value) || !Array.isArray(value.scenes) || !Array.isArray(value.answers) || typeof value.at !== "number") return null;
  const session = value as unknown as Session;
  return readPlan(session.plan) && session.scenes.length && session.answers.length <= session.scenes.length && session.at < session.scenes.length ? session : null;
}

export function readPlan(value: unknown): Plan | null {
  if (!isObject(value)) return null;
  const plan = value as unknown as Plan;
  return ROLES.some((role) => role.id === plan.role) && plan.level in LEVELS ? plan : null;
}

export const DEFAULT_PLAN: Plan = { role: "software-engineer", level: "fresher", round: "mixed", length: "short", manner: "neutral" };

export const lastPlan = saved<Plan>("understudy:plan", DEFAULT_PLAN, readPlan);
/** The rehearsal that is running, so that a reload loses nothing. */
export const current = saved<Session | null>("understudy:now", null, readSession);
export const past = saved<Session[]>("understudy:reviews", [], (value) => (Array.isArray(value) ? value.flatMap((item) => readSession(item) ?? []) : null));

export interface Settings {
  /** Read questions aloud. */
  aloud: boolean;
  voice: string | null;
  speed: number;
  /** The kind of English that the speech recognition listens for. */
  accent: string;
  /** The visitor has read where the sound goes. */
  micKnown: boolean;
}
export const settings = saved<Settings>("understudy:settings", { aloud: false, voice: null, speed: 1, accent: "en-IN", micKnown: false }, (value) =>
  isObject(value) && typeof value.aloud === "boolean" && typeof value.accent === "string" ? (value as unknown as Settings) : null,
);
export const changeSettings = (change: Partial<Settings>) => settings.write({ ...settings.read(), ...change });

function keep(session: Session) {
  if (!session.endedAt || !hasWork(session)) return;
  past.write([session, ...past.read().filter((other) => other.id !== session.id)].slice(0, KEPT));
}

export function act(change: Change) {
  const session = current.read();
  if (!session) return;
  const next = update(session, change);
  if (next === session) return;
  current.write(next);
  // Ticking a point or asking the AI on the review page changes a finished rehearsal, so it is kept again.
  keep(next);
}

export function start(session: Session) {
  lastPlan.write(session.plan);
  current.write(session);
}

export const leave = () => current.write(null);

export function forgetEverything() {
  past.write([]);
  current.write(null);
}
