import { hasExample } from "./structure";
import { sentencesOf } from "./text";
import type { Mark, Moment } from "./types";

const ACTION = /\bi (?:\w+ed|built|made|wrote|led|found|taught|ran|cut|spoke|set|took|sold|won)\b/i;

/** Picks the sentence worth keeping and the sentence to work on. Both are quoted, so the visitor sees the exact words. */
export function findMoments(text: string, marks: readonly Mark[]): { best: Moment | null; fix: Moment | null } {
  const pieces = sentencesOf(text)
    .map(({ from, to }) => {
      const said = text.slice(from, to);
      const inside = marks.filter((mark) => mark.from >= from && mark.to <= to);
      const has = (kind: Mark["kind"]) => inside.filter((mark) => mark.kind === kind);
      const action = ACTION.test(said);
      const good = has("point").length * 3 + Math.min(2, has("number").length) * 2 + (hasExample(said) ? 1.5 : 0) + (action ? 1.5 : 0);
      const bad = has("filler").length * 1.5 + has("hedge").length * 1.5;
      return { from, to, text: said, words: said.split(/\s+/).length, good, bad, has, action };
    })
    .filter((piece) => piece.words >= 5);

  const top = pieces.reduce<(typeof pieces)[number] | null>((best, piece) => (piece.good - piece.bad > (best ? best.good - best.bad : 1.4) ? piece : best), null);
  const rest = pieces.filter((piece) => piece !== top);
  const low = rest.reduce<(typeof pieces)[number] | null>((worst, piece) => (piece.bad - piece.good / 2 > (worst ? worst.bad - worst.good / 2 : 0.9) ? piece : worst), null);
  const empty = low ? null : pieces.length > 2 ? rest.find((piece) => piece.words >= 9 && !piece.good && !piece.bad) : null;

  const praise = (piece: NonNullable<typeof top>) => {
    if (piece.has("number").length && piece.action) return "It says what you did yourself, with a number.";
    if (piece.has("point").length > 1) return "Two of the points people listen for, in one breath.";
    if (piece.has("point").length) return "This is exactly what the question asks for.";
    if (piece.has("number").length) return "A number makes it easy to believe.";
    return piece.action ? "It says what you did yourself." : "A real example says more than a promise.";
  };
  const fault = (piece: NonNullable<typeof low>) => {
    const words = [...new Set([...piece.has("filler"), ...piece.has("hedge")].map((mark) => `“${mark.text.toLowerCase().replace(/^i(?=\b)/, "I")}”`))].slice(0, 3);
    return `Say it again without ${words.join(", ").replace(/, ([^,]*)$/, " and $1")}.`;
  };
  const moment = (piece: { from: number; to: number; text: string }, why: string): Moment => ({ from: piece.from, to: piece.to, text: piece.text, why });
  return {
    best: top && moment(top, praise(top)),
    fix: low ? moment(low, fault(low)) : empty ? moment(empty, "This part says little. Cut it, or put a fact in it.") : null,
  };
}
