import type { Said } from "./types";

/** Habits of speech: words that fill silence, words that sound unsure, numbers, and "we" where "I" belongs. */

const FILLERS: RegExp[] = [
  /\b(?:u+m+|u+h+|e+rm+|h+m+|a+h+)\b/giu,
  // "Do you know how" is a question and "you know the rules" is a fact. The rest is a filler.
  /(?<!\b(?:do|did|if|as|when|so that|let)\s)\byou know\b(?!\s+(?:how|what|when|where|who|why|which|that|the|about|your|it|this|a|an)\b)/gi,
  /\b(?:basically|actually|literally|obviously|honestly)\b/gi,
  /\bi mean\b/gi,
  /\b(?:kind|sort) of\b(?=\s+(?:like|a|the|did|was|had|got|made|just|not)\b)/gi,
  /\b(?:and stuff|and all that|or something|or whatever|so yeah|yeah so|okay so)\b/gi,
  // "Like" is only a filler in some places. "Tools like Git" and "I would like to" stay out.
  /(?:(?<=,\s?)like(?=,)|(?<=\b(?:was|and|so|but|is|it's|just|then)\s)like(?=\s+(?:i|we|he|she|they|you|the|a|an|really|very|um|uh|basically|okay|not|just)\b))/gi,
];

const HEDGES: RegExp[] = [
  /\bi (?:think|guess|suppose|feel like)\b/gi,
  /\b(?:maybe|probably|perhaps|hopefully|somewhat)\b/gi,
  /\b(?:i'?m |i am )?not (?:really |very |so |too )?sure\b/gi,
  /\bi(?:'ll| will| would| can)? try to\b/gi,
  /\ba little bit\b/gi,
];

const NUMBER = /(?<![\w.])(?:₹|rs\.?\s?|\$)?\d[\d,]*(?:\.\d+)?\s?(?:%|percent|per cent|k\b|lakhs?|crores?|ms|seconds?|minutes?|hours?|days?|weeks?|months?|years?|users?|people|customers?|students?|times|x\b)?|\b(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|ninety|hundred|thousand|lakhs?|crores?|half|twice|double[ds]?)\b(?:\s(?:percent|per cent|hundred|thousand|lakhs?|crores?|seconds?|minutes?|hours?|days?|weeks?|months?|years?|users?|people|customers?|students?|times))?/giu;

const collect = (text: string, patterns: readonly RegExp[]): Said[] =>
  patterns
    .flatMap((pattern) => [...text.matchAll(pattern)].map((match) => ({ from: match.index, to: match.index + match[0].trimEnd().length, text: match[0].trimEnd() })))
    .sort((a, b) => a.from - b.from)
    // "So yeah, basically" can match twice at the same place. Keep the first one.
    .filter((item, index, all) => index === 0 || item.from >= all[index - 1].to);

export const findFillers = (text: string) => collect(text, FILLERS);
export const findHedges = (text: string) => collect(text, HEDGES);
export const findNumbers = (text: string) => collect(text, [NUMBER]);

export function countPeople(text: string): { we: number; me: number } {
  const count = (pattern: RegExp) => text.match(pattern)?.length ?? 0;
  return { we: count(/\b(?:we|our|ours|us|we've|we're|we'd)\b/gi), me: count(/\b(?:i|my|mine|me|i've|i'm|i'd|i'll)\b/gi) };
}

export const countWords = (text: string) => text.match(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu)?.length ?? 0;

/** Too little speech gives a wild number, so we ask for at least this much. */
const FEWEST_SPOKEN_WORDS = 25;
const SHORTEST_SPEECH_MS = 8000;

export function paceOf(spokenWords: number, spokenMs: number): number | null {
  if (spokenWords < FEWEST_SPOKEN_WORDS || spokenMs < SHORTEST_SPEECH_MS) return null;
  return Math.round(spokenWords / (spokenMs / 60_000));
}
