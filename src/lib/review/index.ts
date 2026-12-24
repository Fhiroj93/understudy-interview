import { adviceFor } from "./advice";
import { findMoments } from "./moments";
import { checkPoints, type Point } from "./points";
import { overallOf, scoreClarity, scoreConfidence, scoreContent, scorePace, scoreStructure } from "./score";
import { countPeople, countWords, findFillers, findHedges, findNumbers, paceOf } from "./speech";
import { checkParts } from "./structure";
import type { Mark, MarkKind, QuestionKind, Review, Said } from "./types";

export type { Point } from "./points";
export type * from "./types";

export interface ReviewInput {
  text: string;
  kind: QuestionKind;
  points: readonly Point[];
  /** Points the visitor says they covered in other words. */
  ticked?: readonly string[];
  spokenWords?: number;
  spokenMs?: number;
}

/** Reads one answer with plain rules. No network, no AI, the same result every time. */
export function reviewAnswer({ text, kind, points: wanted, ticked, spokenWords = 0, spokenMs = 0 }: ReviewInput): Review {
  const words = countWords(text);
  const points = checkPoints(text, wanted, ticked);
  const parts = checkParts(text, kind);
  const people = countPeople(text);
  const pace = paceOf(spokenWords, spokenMs);
  const as = (name: MarkKind, items: readonly Said[]): Mark[] => items.map((item) => ({ ...item, kind: name }));
  const fillers = findFillers(text);
  const hedges = findHedges(text);
  const marks = [
    ...as("filler", fillers),
    ...as("hedge", hedges),
    ...as("point", points.flatMap((point) => point.said)),
    ...as("number", findNumbers(text)),
    ...as("part", parts.flatMap((part) => (part.said ? [part.said] : []))),
  ];
  const scores = {
    content: scoreContent(points, words),
    structure: scoreStructure(parts, words),
    clarity: scoreClarity(fillers.length, words, kind),
    pace: scorePace(pace, spokenWords > 0),
    confidence: scoreConfidence(hedges.length, people, words, kind),
  };
  return { words, pace, points, parts, marks, scores, overall: overallOf(scores), advice: adviceFor({ kind, words, pace, points, parts, marks, people }), ...findMoments(text, marks) };
}

/**
 * Cuts the answer at every mark, so a page can colour the words. Marks can overlap: "3 weeks" is a number
 * and part of a result. Each piece lists every mark it belongs to.
 */
export function pieces(text: string, marks: readonly Mark[]): { text: string; kinds: MarkKind[] }[] {
  const edges = [...new Set([0, text.length, ...marks.flatMap(({ from, to }) => [from, to])])].sort((a, b) => a - b);
  return edges.slice(0, -1).map((from, index) => ({
    text: text.slice(from, edges[index + 1]),
    kinds: [...new Set(marks.filter((mark) => mark.from <= from && mark.to >= edges[index + 1]).map((mark) => mark.kind))],
  }));
}
