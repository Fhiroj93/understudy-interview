import { isCovered } from "./points";
import { FEWEST_WORDS, hidesBehindWe, LENGTH, listWords, PACE } from "./score";
import type { Mark, PartCheck, PointCheck, QuestionKind } from "./types";

interface Facts {
  kind: QuestionKind;
  words: number;
  pace: number | null;
  points: readonly PointCheck[];
  parts: readonly PartCheck[];
  marks: readonly Mark[];
  people: { we: number; me: number };
}

const asStep = (label: string) => label.charAt(0).toLowerCase() + label.slice(1);

/** What to change next time. The first line is the one that helps most. */
export function adviceFor({ kind, words, pace, points, parts, marks, people }: Facts): string[] {
  if (!words) return ["Say anything, even one sentence. You can always improve a weak answer, but not an empty one."];
  const advice: string[] = [];
  const missing = points.filter((point) => !isCovered(point));
  const of = (name: Mark["kind"]) => marks.filter((mark) => mark.kind === name);
  const fillers = of("filler");
  const hedges = of("hedge");
  const gap = parts.find((part) => !part.said);

  if (words < FEWEST_WORDS) advice.push("Say more. Two or three full sentences are enough to start with.");
  if (missing.length) advice.push(`Add this: ${asStep(missing[0].label)}.`);
  if (gap && words >= FEWEST_WORDS) advice.push(gap.hint);
  if (kind === "story" && hidesBehindWe(people)) advice.push(`You said “we” ${people.we} times. Say what you did yourself, or nobody will know.`);
  if (fillers.length > Math.max(1, words / 60)) advice.push(`You said ${listWords(fillers)}. Take a short pause instead. Silence sounds calm.`);
  if (hedges.length > Math.max(1, words / 80)) advice.push(`You said ${listWords(hedges)}. Say it plainly, or say how you would find out.`);
  if (pace !== null && pace > PACE.high + 10) advice.push(`${pace} words a minute is quick. Breathe at the end of each sentence.`);
  if (pace !== null && pace < PACE.slow) advice.push(`${pace} words a minute is slow. Know your first sentence by heart, the rest gets easier.`);
  if (kind === "story" && words >= FEWEST_WORDS && !of("number").length) advice.push("Add one number: how many, how long or how much.");
  if (words > LENGTH[kind][1]) advice.push(`Cut it to about ${LENGTH[kind][1]} words. Keep the parts that are marked.`);
  if (missing.length > 1) advice.push(`Then add: ${asStep(missing[1].label)}.`);
  return advice.length ? advice.slice(0, 4) : ["Nothing to fix here. Say it once more without looking, so that it stays with you."];
}
