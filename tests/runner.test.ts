import { readFileSync } from "node:fs";
import { createContext, Script } from "node:vm";
import { beforeAll, describe, expect, it } from "vitest";
import { PROBLEMS } from "@/data/problems";
import { casesOf, isLarge, show, type CaseResult } from "@/lib/runner/runner";

type Message = { type: string; message?: string; line?: number | null } & Partial<CaseResult>;

/** Loads the worker file into a small world of its own, the way a browser would. */
let run: (code: string, cases?: { input: unknown[]; output: unknown }[]) => Message[];
beforeAll(() => {
  const file = new Script(readFileSync("public/runner/js.js", "utf8"));
  run = (code, cases = [{ input: [2, 3], output: 5 }]) => {
    const heard: Message[] = [];
    const world = { performance, structuredClone, postMessage: (message: Message) => heard.push(message), fetch: () => "leak" } as Record<string, unknown>;
    world.self = world;
    file.runInContext(createContext(world));
    (world.onmessage as (event: { data: unknown }) => void)({ data: { code, entry: "add", cases } });
    return heard;
  };
});

describe("running JavaScript", () => {
  it("compares results and keeps what was printed", () => {
    const [first, last] = run("function add(a, b) { console.log('sum of', [a, b]); return a + b; }");
    expect(first).toMatchObject({ type: "case", index: 0, ok: true, got: "5", logs: ["sum of [2,3]"] });
    expect(last.type).toBe("done");
    expect(run("const add = (a, b) => a - b;")[0]).toMatchObject({ ok: false, got: "-1" });
    expect(run("function add() {}")[0]).toMatchObject({ ok: false, got: "undefined" });
  });
  it("names the error and its line", () => {
    expect(run("function add(a, b) {\n  return a.sum.of(b);\n}")[0]).toMatchObject({ ok: false, line: 2, error: expect.stringMatching(/TypeError/) });
    expect(run("function add(a, b) {")[0]).toMatchObject({ type: "broken", message: expect.stringMatching(/SyntaxError/) });
    expect(run("function plus() {}")[0]).toMatchObject({ type: "broken", message: expect.stringMatching(/no function called add/) });
  });
  it("gives each test a fresh copy of its input", () => {
    const list = [3, 1, 2];
    const heard = run("function add(list) { list.sort(); return list; }", [{ input: [list], output: [1, 2, 3] }, { input: [list], output: [1, 2, 3] }]);
    expect(heard.slice(0, 2).every((message) => message.ok)).toBe(true);
    expect(list).toEqual([3, 1, 2]);
  });
  it("has no way out to the network", () => {
    expect(run("function add() { return typeof fetch + typeof importScripts + typeof postMessage; }")[0].got).toBe('"undefinedundefinedundefined"');
  });
});

describe("showing values", () => {
  it("writes them the way the language does", () => {
    expect(show([true, null, "a"], "python")).toBe('[True, None, "a"]');
    expect(show([true, null, "a"], "javascript")).toBe('[true, null, "a"]');
    expect(show(Array.from({ length: 1200 }, (_, i) => i), "javascript")).toBe("[0, 1, 2, 3, … 1,200 items]");
  });
  it("marks the long list as the last test", () => {
    const problem = PROBLEMS.find((item) => item.large)!;
    const cases = casesOf(problem);
    expect(isLarge(problem, cases.length - 1)).toBe(true);
    expect(isLarge(problem, 0)).toBe(false);
  });
});
