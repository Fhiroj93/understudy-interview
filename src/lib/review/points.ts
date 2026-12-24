import { findNumbers } from "./speech";
import { findPhrase, wordsOf, type Word } from "./text";
import type { PointCheck, Said } from "./types";

/**
 * One thing a good answer covers, and the words that show it.
 * The words are written like this: "lifo | last in first out | undo & history".
 * "|" means or, "&" means both. Endings do not matter: "index" also finds "indexes" and "indexing".
 * "#" stands for any number: "3 weeks", "40%", "twenty people".
 */
export type Point = readonly [label: string, words: string];

type Phrase = string[] | "number";

const ready = new Map<string, Phrase[][]>();

function parse(pattern: string): Phrase[][] {
  const known = ready.get(pattern);
  if (known) return known;
  const parsed = pattern.split("|").map((option) => option.split("&").map((phrase): Phrase => (phrase.trim() === "#" ? "number" : wordsOf(phrase).map((word) => word.stem))));
  ready.set(pattern, parsed);
  return parsed;
}

export function findPoint(text: string, words: readonly Word[], pattern: string): Said[] {
  const find = (phrase: Phrase): Said | null => {
    if (phrase === "number") return findNumbers(text)[0] ?? null;
    const span = phrase.length ? findPhrase(words, phrase) : null;
    if (!span) return null;
    const { from } = words[span[0]];
    const { to } = words[span[1]];
    return { from, to, text: text.slice(from, to) };
  };
  for (const option of parse(pattern)) {
    const said = option.map(find);
    if (said.every((item) => item !== null)) return said;
  }
  return [];
}

export function checkPoints(text: string, points: readonly Point[], ticked: readonly string[] = []): PointCheck[] {
  const words = wordsOf(text);
  return points.map(([label, pattern]) => ({ label, said: findPoint(text, words, pattern), ticked: ticked.includes(label) }));
}

export const isCovered = (point: PointCheck) => point.said.length > 0 || point.ticked;
