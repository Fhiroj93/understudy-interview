import { describe, expect, it } from "vitest";
import { PROBLEMS, starterCode, type Json } from "@/data/problems";
import { BANK } from "@/data/questions";
import { ROLES } from "@/data/roles";
import { HR_TOPICS, TOPICS, type TopicId } from "@/data/topics";
import { LEVELS, type Level } from "@/data/types";
import { reviewAnswer } from "@/lib/review";
import { isCovered } from "@/lib/review/points";
import { countWords } from "@/lib/review/speech";

const all = Object.entries(BANK).flatMap(([topic, questions]) => questions.map((question) => ({ topic: topic as TopicId, ...question })));

describe("the question bank", () => {
  it("has enough questions, and every id is used once", () => {
    expect(all.length).toBeGreaterThanOrEqual(190);
    const ids = [...all.map((question) => question.id), ...PROBLEMS.map((problem) => problem.id)];
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
  });

  it("has enough for every role and level", () => {
    const pool = (topics: readonly TopicId[], level: Level) => topics.flatMap((topic) => BANK[topic] ?? []).filter((question) => question.levels.includes(level)).length;
    for (const level of Object.keys(LEVELS) as Level[]) {
      expect(pool(HR_TOPICS, level), `HR for ${level}`).toBeGreaterThanOrEqual(24);
      for (const role of ROLES) expect(pool(role.topics, level), `${role.id} for ${level}`).toBeGreaterThanOrEqual(6);
    }
  });

  /** If our own model answer does not cover the points, either the answer or the word list is wrong. */
  it("covers every point in its own model answer", () => {
    const holes = all.flatMap(({ id, model, kind, points }) => reviewAnswer({ text: model, kind, points }).points.filter((point) => !isCovered(point)).map((point) => `${id}: ${point.label}`));
    expect(holes).toEqual([]);
  });

  it("gives its own model answers good marks", () => {
    const low = all.flatMap(({ id, model, kind, points }) => {
      const { scores, words } = reviewAnswer({ text: model, kind, points });
      const bad = (["structure", "clarity", "confidence"] as const).filter((name) => (scores[name].value ?? 0) < 6.5).map((name) => `${name}=${scores[name].value} ${scores[name].why}`);
      return bad.length ? [`${id} (${words} words): ${bad.join("; ")}`] : [];
    });
    expect(low).toEqual([]);
  });

  it("does not hand out points for an answer about something else", () => {
    const other = "I went to the market with my sister and we bought mangoes, then it rained and we ran home and watched a film.";
    const generous = all.filter(({ kind, points }) => kind === "explain" && reviewAnswer({ text: other, kind, points }).points.filter(isCovered).length > 2).map(({ id }) => id);
    expect(generous).toEqual([]);
  });

  it("is written for people, not for a reference book", () => {
    for (const { id, topic, ask, model, slip, next, points } of all) {
      expect(topic in TOPICS, id).toBe(true);
      expect(points.length, id).toBeGreaterThanOrEqual(3);
      expect(countWords(model), id).toBeGreaterThan(40);
      expect(countWords(model), id).toBeLessThan(170);
      for (const text of [ask, model, slip, next]) {
        expect(text, id).not.toMatch(/—|\s{2,}|TODO/);
        expect(text.trim().length, id).toBeGreaterThan(8);
      }
    }
  });
});

const same = (a: Json | undefined, b: Json) => JSON.stringify(a) === JSON.stringify(b);

describe("the coding problems", () => {
  it.each(PROBLEMS.map((problem) => [problem.id, problem] as const))("%s: the JavaScript solution passes every test", (_, problem) => {
    const solve = new Function(`${problem.solution.javascript}\nreturn ${problem.entry.javascript};`)() as (...input: Json[]) => Json;
    for (const { input, output } of [...problem.examples, ...problem.tests, ...(problem.large ? [problem.large()] : [])]) {
      const got = solve(...(structuredClone(input) as Json[]));
      expect(same(got, output), `${JSON.stringify(input).slice(0, 80)} gave ${JSON.stringify(got)}`).toBe(true);
    }
  });

  it("starts with an empty function of the right name", () => {
    for (const problem of PROBLEMS) {
      expect(starterCode(problem, "javascript")).toContain(`function ${problem.entry.javascript}(${problem.args.join(", ")})`);
      expect(starterCode(problem, "python")).toContain(`def ${problem.entry.python}(`);
      expect(problem.solution.python).toContain(`def ${problem.entry.python}(${problem.args.join(", ")}):`);
      expect(problem.hints.length).toBeGreaterThanOrEqual(2);
      expect(problem.tests.length).toBeGreaterThanOrEqual(6);
    }
  });
});
