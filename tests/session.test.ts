import { describe, expect, it } from "vitest";
import { BANK } from "@/data/questions";
import { ROLES } from "@/data/roles";
import { LEVELS, type Level } from "@/data/types";
import { isQuoted, tidy, withoutInventedNumbers } from "@/lib/coach/guard";
import { toMarkdown } from "@/lib/session/export";
import { buildScenes, buildWeak, countScenes, minutesFor, plannedFollowUp, secondsFor } from "@/lib/session/plan";
import { askedBefore, isWeak, scoreCode, summarise, topicsOf } from "@/lib/session/results";
import { begin, emptyCode, update } from "@/lib/session/state";
import { DEFAULT_PLAN, readSession } from "@/lib/session/store";
import type { Length, Plan, Round, Scene } from "@/lib/session/types";

/** Always the same "random" numbers, so a failure can be repeated. */
function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}
const idOf = (scene: Scene) => (scene.type === "talk" ? scene.question.id : scene.problem);
const planOf = (change: Partial<Plan>): Plan => ({ ...DEFAULT_PLAN, ...change });

describe("building a rehearsal", () => {
  it("gives every role, level, round and length the right number of different questions", () => {
    for (const role of ROLES) {
      for (const level of Object.keys(LEVELS) as Level[]) {
        for (const round of ["hr", "technical", "coding", "mixed"] as Round[]) {
          for (const length of ["short", "normal", "long"] as Length[]) {
            const plan = planOf({ role: role.id, level, round, length });
            const scenes = buildScenes(plan, BANK, new Map(), seeded(7));
            const name = [role.id, level, round, length].join(" ");
            expect(scenes.length, name).toBe(countScenes(plan));
            expect(new Set(scenes.map(idOf)).size, name).toBe(scenes.length);
            if (!role.codes) expect(scenes.every((scene) => scene.type === "talk"), name).toBe(true);
            expect(minutesFor(plan)).toBeGreaterThan(4);
          }
        }
      }
    }
  });
  it("opens HR the way real interviews do, and brings new questions next time", () => {
    const plan = planOf({ round: "hr", length: "normal" });
    const first = buildScenes(plan, BANK, new Map(), seeded(3));
    expect(idOf(first[0])).toBe("tell-me-about-yourself");
    const asked = new Map(first.map((scene) => [idOf(scene), 3]));
    const second = buildScenes(plan, BANK, asked, seeded(3));
    expect(second.map(idOf).filter((id) => asked.has(id))).toEqual([]);
  });
  it("gives more time to stories and less with a tough interviewer", () => {
    const [scene] = buildScenes(planOf({ round: "hr" }), BANK, new Map(), seeded(3));
    expect(secondsFor(scene, "tough")).toBeLessThan(secondsFor(scene, "neutral"));
    expect(secondsFor(scene, "kind")).toBeGreaterThan(secondsFor(scene, "neutral"));
    expect(plannedFollowUp(scene, "tough", 0)).toMatchObject({ followUp: true, question: { points: [] } });
    expect(plannedFollowUp(scene, "kind", 0)).toBeNull();
    expect(plannedFollowUp(plannedFollowUp(scene, "tough", 0)!, "tough", 1)).toBeNull();
  });
});

describe("a rehearsal", () => {
  const plan = planOf({ round: "mixed" });
  const fresh = () => begin(buildScenes(plan, BANK, new Map(), seeded(5)), plan, "mock", 1_700_000_000_000);

  it("goes from the first question to the last", () => {
    let session = fresh();
    expect(session.answers).toHaveLength(1);
    session = update(session, { type: "talk", change: { text: "I study computer science and I built two apps." } });
    session = update(session, { type: "insert", scene: plannedFollowUp(session.scenes[0], "tough", 0)! });
    expect(session.scenes).toHaveLength(4);
    for (let i = 0; i < 4; i++) session = update(session, { type: "next", now: 5 });
    expect(session.endedAt).toBe(5);
    expect(update(session, { type: "next", now: 9 })).toBe(session);
    expect(readSession(JSON.parse(JSON.stringify(session)))).toEqual(session);
  });
  it("refuses damaged data from an older visit", () => {
    for (const bad of [null, 3, {}, { scenes: [], answers: [], at: 0 }, { ...fresh(), at: 9 }, { ...fresh(), plan: { role: "pirate" } }]) expect(readSession(bad)).toBeNull();
  });

  it("finds weak topics and forgets them after a good answer", () => {
    const question = BANK.databases![0];
    const scene: Scene = { type: "talk", act: "technical", topic: "databases", question };
    const answered = (text: string, now: number) => update(update(begin([scene], plan, "rehearse", now), { type: "talk", change: { text } }), { type: "next", now });
    const bad = answered("I do not know this one, I would have to look it up again at home.", 1);
    const good = answered(question.model, 2);
    const [weak] = topicsOf([bad]);
    expect(isWeak(weak)).toBe(true);
    expect(weak.again).toEqual([question.id]);
    expect(weak.missed.length).toBeGreaterThan(1);
    expect(topicsOf([bad, good]).filter(isWeak)).toEqual([]);
    expect(askedBefore([bad, good]).get(question.id)).toBe(2);
    const again = buildWeak([weak], "fresher", BANK, new Map(), seeded(4));
    expect(idOf(again[0])).toBe(question.id);
    expect(again.length).toBeGreaterThan(1);
  });
  it("scores code by tests, hints and the solution", () => {
    const code = { ...emptyCode(), total: 10 };
    expect(scoreCode({ ...code, passed: 10 })).toBe(10);
    expect(scoreCode({ ...code, passed: 10, hints: 2 })).toBe(8);
    expect(scoreCode({ ...code, passed: 10, peeked: true })).toBe(3);
    expect(scoreCode(emptyCode())).toBe(0);
  });
  it("writes a review that can be kept", () => {
    const session = update(update(fresh(), { type: "talk", change: { text: "I study computer science, and last year I built an app for 200 students." } }), { type: "end", now: 9 });
    const text = toMarkdown(session);
    expect(text).toContain(`# ${summarise(session).headline}`);
    expect(text).toContain("> I study computer science");
    expect(text).not.toMatch(/undefined|null|NaN/);
    expect(summarise(fresh()).headline).toMatch(/quiet/);
  });
});

describe("checks on what the AI writes", () => {
  it("keeps only quotes that were really said", () => {
    expect(isQuoted("an index makes it faster", "Well, an index  makes it faster.")).toBe(true);
    expect(isQuoted("index makes it slower", "an index makes it faster")).toBe(false);
  });
  it("replaces numbers that nobody said with a blank", () => {
    expect(withoutInventedNumbers("I cut it from 4 seconds to 2 seconds, by 50%.", "it took four seconds")).toBe("I cut it from 4 seconds to [number] seconds, by [number]%.");
    expect(withoutInventedNumbers("We had 2,000 users.", "about 2000 users")).toBe("We had 2,000 users.");
  });
  it("cleans the text", () => {
    expect(tidy("**Good** start — but `slow`")).toBe("Good start, but slow");
  });
});
