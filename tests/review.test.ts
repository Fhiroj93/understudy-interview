import { describe, expect, it } from "vitest";
import { pieces, reviewAnswer, type Point } from "@/lib/review";
import { checkPoints } from "@/lib/review/points";
import { countWords, findFillers, findHedges, findNumbers, paceOf } from "@/lib/review/speech";
import { sentencesOf, stem, wordsOf } from "@/lib/review/text";
import { averageOf, verdictFor } from "@/lib/review/verdict";

const texts = (items: { text: string }[]) => items.map((item) => item.text.toLowerCase());
const heard = (text: string, words: string) => checkPoints(text, [["x", words]])[0].said.map((said) => said.text);

describe("matching words", () => {
  it("treats forms of a word as the same word", () => {
    for (const group of [["index", "indexes", "indexing", "indexed"], ["cache", "caching", "cached", "caches"], ["query", "queries", "queried"], ["normalise", "normalize", "normalisation", "normalization"], ["run", "running", "runs"], ["use", "using", "used"], ["behaviour", "behavior", "behaviours"], ["process", "processes", "processing"], ["table", "tables"]]) {
      expect(new Set(group.map(stem)).size, group.join(" ")).toBe(1);
    }
    expect(stem("class")).toBe(stem("classes"));
    expect(stem("status")).toBe("status");
  });

  it("reads complexity the way people say it and write it", () => {
    for (const text of ["it is O(n log n) here", "big O of n log n", "that is o of n log n time"]) expect(heard(text, "o(n log n)"), text).toHaveLength(1);
    expect(heard("O(n²) at worst", "o(n^2)")).toHaveLength(1);
    expect(heard("order n squared, so O of n squared", "o(n^2)")).toHaveLength(1);
    expect(heard("O(1) lookups", "o(1)")).toEqual(["O(1)"]);
    expect(heard("O(n) time", "o(1)")).toEqual([]);
  });

  it("allows a word or two inside a phrase and needs both sides of &", () => {
    expect(heard("The last item in is the first one out.", "last in first out")).toEqual(["last item in is the first one out"]);
    expect(heard("first come first served", "last in first out")).toEqual([]);
    expect(heard("It locks the row, then waits.", "lock & wait")).toEqual(["locks", "waits"]);
    expect(heard("It locks the row.", "lock & wait")).toEqual([]);
    expect(heard("We saved 3 hours a week.", "#")).toEqual(["3 hours"]);
    expect(heard("We saved time.", "#")).toEqual([]);
  });

  it("survives empty, huge and strange input", () => {
    expect(wordsOf("")).toEqual([]);
    expect(heard("", "a | b & c")).toEqual([]);
    expect(wordsOf("नमस्ते मेरा नाम आशा है").length).toBeGreaterThan(3);
    const long = "because the index helps the query ".repeat(4000);
    const began = performance.now();
    reviewAnswer({ text: long, kind: "explain", points: [["Index", "index"], ["Nothing", "zebra crossing"]] });
    expect(performance.now() - began).toBeLessThan(4000);
  });
});

describe("habits of speech", () => {
  it("finds fillers but leaves ordinary words alone", () => {
    expect(texts(findFillers("Um, so basically I was like really tired, you know, and stuff"))).toEqual(["um", "basically", "like", "you know", "and stuff"]);
    expect(findFillers("I would like to use tools like Git. Do you know how it works? You know the rules.")).toEqual([]);
  });
  it("finds unsure words and numbers", () => {
    expect(texts(findHedges("I think maybe we could. I'm not really sure."))).toEqual(["i think", "maybe", "i'm not really sure"]);
    expect(texts(findNumbers("It fell from 4 seconds to 1.5 seconds for 2,000 users, about 60%"))).toEqual(["4 seconds", "1.5 seconds", "2,000 users", "60%"]);
    expect(texts(findNumbers("two weeks and twenty people"))).toEqual(["two weeks", "twenty people"]);
    expect(findNumbers("I am the one who did it")).toEqual([]);
  });
  it("measures pace only when there is enough speech", () => {
    expect(paceOf(140, 60_000)).toBe(140);
    expect(paceOf(10, 60_000)).toBeNull();
    expect(paceOf(100, 2000)).toBeNull();
    expect(countWords("Node.js isn't hard, 2,000 users.")).toBe(5);
  });
  it("cuts transcripts without full stops into pieces", () => {
    const run = "i joined the team in june and we had a very old website that nobody wanted to touch and then i asked for one week to clean it up because it was slow";
    const cut = sentencesOf(run).map(({ from, to }) => run.slice(from, to));
    expect(cut.length).toBeGreaterThan(1);
    expect(cut.join(" ")).toBe(run);
  });
});

const STACK: Point[] = [
  ["Stack: last in, first out", "lifo | last in first out"],
  ["Queue: first in, first out", "fifo | first in first out"],
  ["A use of a stack", "undo | call stack | recursion"],
  ["A use of a queue", "printer | breadth first | message queue"],
];

describe("reviewing an answer", () => {
  const good = "A stack is last in, first out, and a queue is first in, first out. For example the undo button uses a stack, because the newest change must go first. A printer uses a queue, so that nobody waits forever. But neither is good when I need to find something in the middle.";
  it("rewards a complete explanation", () => {
    const review = reviewAnswer({ text: good, kind: "explain", points: STACK });
    expect(review.scores.content.value).toBe(10);
    expect(review.scores.structure.value).toBe(10);
    expect(review.overall).toBeGreaterThan(9);
    expect(review.scores.pace.value).toBeNull();
    expect(good).toContain(review.best?.text);
  });
  it("sees the difference between a story and a vague one", () => {
    const story = "Last year in my final year project our app was slow and I had to fix it before the demo. I measured every query, I added an index and I explained the change to the team. In the end the page loaded in 2 seconds and we submitted on time.";
    const vague = "Um basically we were like a team and we did stuff and I think maybe we did our best you know and we tried and we kind of did it and stuff";
    const [a, b] = [story, vague].map((text) => reviewAnswer({ text, kind: "story", points: [] }));
    expect(a.parts.every((part) => part.said)).toBe(true);
    expect(a.scores.confidence.value).toBe(10);
    expect(b.scores.clarity.value as number).toBeLessThan(5);
    expect(b.advice.join(" ")).toMatch(/“we”/);
    expect(b.fix?.why).toMatch(/without/);
  });
  it("handles silence and one word", () => {
    const silent = reviewAnswer({ text: "", kind: "talk", points: STACK });
    expect(silent.scores.content.value).toBe(0);
    expect(silent.scores.clarity.value).toBeNull();
    expect(silent.advice).toHaveLength(1);
    expect(reviewAnswer({ text: "undo", kind: "explain", points: STACK }).scores.content.value).toBeGreaterThan(0);
  });
  it("counts points the visitor ticks by hand", () => {
    const review = reviewAnswer({ text: "undo", kind: "explain", points: STACK, ticked: [STACK[0][0], STACK[1][0], STACK[3][0]] });
    expect(review.scores.content.value).toBe(10);
  });
  it("gives every piece of the text back when it cuts at the marks", () => {
    const review = reviewAnswer({ text: good, kind: "explain", points: STACK });
    expect(pieces(good, review.marks).map((piece) => piece.text).join("")).toBe(good);
    expect(pieces(good, []).map((piece) => piece.text)).toEqual([good]);
  });
});

describe("the headline", () => {
  it("names the strongest and the weakest side", () => {
    expect(verdictFor({ content: 8, structure: 5, clarity: 7, pace: null, confidence: 7 }, 3)).toBe("You know your lines. Now give each answer an ending.");
    expect(verdictFor({ content: 9, structure: 9, clarity: 8, pace: 10, confidence: 9 }, 3)).toBe("Ready for opening night.");
    expect(verdictFor({ content: 5, structure: 6.2, clarity: 6.2, pace: null, confidence: 6.7 }, 3)).toBe("A fair start. Now say the parts you left out.");
    expect(verdictFor({ content: 2, structure: 3, clarity: 4, pace: null, confidence: 4 }, 2)).toMatch(/first reading/);
    expect(verdictFor({ content: 0, structure: null, clarity: null, pace: null, confidence: null }, 0)).toMatch(/quiet/);
  });
  it("averages only what is known", () => {
    expect(averageOf([null, 6, 8])).toBe(7);
    expect(averageOf([null])).toBeNull();
  });
});
