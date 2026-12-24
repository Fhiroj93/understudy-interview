import { isCovered } from "./points";
import type { PartCheck, PointCheck, QuestionKind, Said, Score } from "./types";

/**
 * Every score starts from things we can count, and `why` says what we counted.
 * They are estimates to practise with, not a judgement of a person.
 */

/** Words in a good spoken answer: about one to two minutes for a story, less for an explanation. */
export const LENGTH: Record<QuestionKind, readonly [low: number, high: number]> = { story: [90, 300], talk: [50, 220], explain: [45, 220] };
export const PACE = { slow: 90, low: 110, high: 160, fast: 185 } as const;
/** Below this there is nothing to say about style. */
export const FEWEST_WORDS = 12;

const clamp = (value: number) => Math.min(10, Math.max(0, value));
const round = (value: number) => Math.round(clamp(value) * 2) / 2;
export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
const TOO_SHORT = "There were too few words to judge this.";

/** You do not need every point for a full score. Four of five is an excellent answer. */
export function scoreContent(points: readonly PointCheck[], words: number): Score {
  const covered = points.filter(isCovered).length;
  if (!points.length) return { value: null, why: "There is no list of points for this question." };
  if (!words && !covered) return { value: 0, why: "There was no answer." };
  return { value: round((covered / Math.max(1, points.length * 0.8)) * 10), why: `${covered} of ${plural(points.length, "point")} heard.` };
}

export function scoreStructure(parts: readonly PartCheck[], words: number): Score {
  if (words < FEWEST_WORDS) return { value: null, why: TOO_SHORT };
  const missing = parts.filter((part) => !part.said).map((part) => part.label.toLowerCase());
  const why = missing.length ? `Not heard: ${missing.join(", ")}.` : `All ${parts.length} parts are there.`;
  return { value: round(((parts.length - missing.length) / parts.length) * 10), why };
}

export function scoreClarity(fillers: number, words: number, kind: QuestionKind): Score {
  if (words < FEWEST_WORDS) return { value: null, why: TOO_SHORT };
  const [low, high] = LENGTH[kind];
  const rate = (fillers / words) * 100;
  const short = words < low ? (1 - words / low) * 5 : 0;
  const long = words > high ? Math.min(4, (words / high - 1) * 4) : 0;
  const length = short ? `${words} words is short for this question` : long ? `${words} words is long for this question` : `${words} words is a good length`;
  return { value: round(10 - Math.max(0, rate - 1) * 1.1 - short - long), why: `${fillers ? plural(fillers, "filler word") : "No filler words"}. ${length}.` };
}

export function scorePace(pace: number | null, spoken: boolean): Score {
  if (pace === null) return { value: null, why: spoken ? "Speak a little longer and I can measure your pace." : "Only measured when you speak." };
  const value = pace < PACE.low ? 10 - (PACE.low - pace) * 0.15 : pace > PACE.high ? 10 - (pace - PACE.high) * 0.12 : 10;
  const word = pace < PACE.slow ? "slow" : pace < PACE.low ? "calm" : pace <= PACE.high ? "easy to follow" : pace <= PACE.fast ? "quick" : "too fast to follow";
  return { value: round(value), why: `${pace} words a minute is ${word}. Aim for ${PACE.low} to ${PACE.high}.` };
}

export function scoreConfidence(hedges: number, people: { we: number; me: number }, words: number, kind: QuestionKind): Score {
  if (words < FEWEST_WORDS) return { value: null, why: TOO_SHORT };
  const rate = (hedges / words) * 100;
  const hidden = kind === "story" && hidesBehindWe(people);
  const why = [hedges ? `${plural(hedges, "unsure phrase")}` : "No unsure phrases", hidden ? `“we” ${people.we} times, “I” ${people.me === 1 ? "once" : `${people.me} times`}` : ""].filter(Boolean).join(", ");
  return { value: round(10 - Math.max(0, rate - 1) * 1.6 - (hidden ? 2 : 0)), why: `${why}.` };
}

export const hidesBehindWe = ({ we, me }: { we: number; me: number }) => we >= 3 && we > me * 1.5;

const WEIGHT = { content: 4, structure: 2, clarity: 2, pace: 1, confidence: 1 } as const;

export function overallOf(scores: Record<keyof typeof WEIGHT, Score>): number | null {
  let sum = 0;
  let weight = 0;
  for (const name of Object.keys(WEIGHT) as (keyof typeof WEIGHT)[]) {
    const { value } = scores[name];
    if (value === null) continue;
    sum += value * WEIGHT[name];
    weight += WEIGHT[name];
  }
  return weight ? Math.round((sum / weight) * 10) / 10 : null;
}

/** "basically" 3 times, "um" twice */
export function listWords(items: readonly Said[], most = 3): string {
  const counts = new Map<string, number>();
  for (const { text } of items) counts.set(text.toLowerCase(), (counts.get(text.toLowerCase()) ?? 0) + 1);
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, most)
    .map(([word, count]) => `“${word.replace(/^i(?=\b)/, "I")}”${count === 1 ? "" : count === 2 ? " twice" : ` ${count} times`}`)
    .join(", ")
    .replace(/, ([^,]*)$/, " and $1");
}
