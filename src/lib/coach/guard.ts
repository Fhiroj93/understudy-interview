/** Checks on what the AI writes. A model can invent things, so we compare its words with the visitor's answer. */

const plain = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}%]+/gu, " ")
    .trim();

/** True when these words really stand in the answer. Small differences in punctuation are fine. */
export function isQuoted(words: string, answer: string): boolean {
  const wanted = plain(words);
  return wanted.length > 2 && ` ${plain(answer)} `.includes(` ${wanted} `);
}

const SMALL = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const digits = (text: string) => text.replace(/,(?=\d{3}\b)/g, "").match(/\d+(?:\.\d+)?/g) ?? [];

/** Replaces numbers that the visitor never said with a blank to fill in. */
export function withoutInventedNumbers(better: string, answer: string): string {
  const said = new Set([...digits(answer), ...SMALL.flatMap((word, value) => (new RegExp(`\\b${word}\\b`, "i").test(answer) ? [String(value)] : []))]);
  return better.replace(/(?<![\w[])(?:₹|\$)?\d[\d,]*(?:\.\d+)?(?:\s?%)?/g, (found) => (said.has(digits(found)[0] ?? "") ? found : found.trim().endsWith("%") ? "[number]%" : "[number]"));
}

/** Models like long dashes. This site does not. */
export const tidy = (text: string) =>
  text
    .replace(/\s*—\s*/g, ", ")
    .replace(/[*_`#]{1,3}(?=\S)|(?<=\S)[*_`]{1,3}/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
