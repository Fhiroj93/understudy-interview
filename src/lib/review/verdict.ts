import type { ScoreName } from "./types";

export const SCORE_NAMES: readonly ScoreName[] = ["content", "structure", "clarity", "pace", "confidence"];

export type Averages = Record<ScoreName, number | null>;

const GOOD: Record<ScoreName, string> = {
  content: "You know your lines.",
  structure: "Your answers have a clear shape.",
  clarity: "You speak plainly.",
  pace: "You are easy to follow.",
  confidence: "You sound sure of yourself.",
};
const NEXT: Record<ScoreName, string> = {
  content: "Now say the parts you left out.",
  structure: "Now give each answer an ending.",
  clarity: "Now let the filler words go.",
  pace: "Now find a steady pace.",
  confidence: "Now drop the maybes.",
};

/** The headline of the review page. Kind, short, and about the work, never about the person. */
export function verdictFor(averages: Averages, answered: number): string {
  const known = SCORE_NAMES.flatMap((name) => (averages[name] === null ? [] : [{ name, value: averages[name] as number }]));
  if (!answered || !known.length) return "The stage was quiet tonight.";
  const best = known.reduce((a, b) => (b.value > a.value ? b : a));
  const worst = known.reduce((a, b) => (b.value < a.value ? b : a));
  if (worst.value >= 8) return "Ready for opening night.";
  if (best.value < 5) return "A first reading. Every good part starts like this.";
  if (best.value - worst.value < 0.5) return "Steady all the way through. Now go one level up.";
  // Praise only what went well. The highest of five middling scores is not a strength.
  return `${best.value >= 7 ? GOOD[best.name] : "A fair start."} ${NEXT[worst.name]}`;
}

export function averageOf(values: readonly (number | null)[]): number | null {
  const known = values.filter((value) => value !== null);
  return known.length ? Math.round((known.reduce((sum, value) => sum + value, 0) / known.length) * 10) / 10 : null;
}
