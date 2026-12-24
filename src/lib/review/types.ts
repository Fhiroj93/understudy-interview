/** A part of the answer: `text.slice(from, to)`. */
export interface Span {
  from: number;
  to: number;
}

export type QuestionKind =
  /** Tell me about a time when... Wants a story with an ending. */
  | "story"
  /** A question about you or your plans. Wants a direct answer with proof. */
  | "talk"
  /** A question about your subject. Wants an explanation. */
  | "explain";

export interface Said extends Span {
  text: string;
}

export interface PointCheck {
  label: string;
  /** The words that made us think you covered it. Empty when we did not hear it. */
  said: Said[];
  /** The visitor says they covered it in other words. */
  ticked: boolean;
}

export type ScoreName = "content" | "structure" | "clarity" | "pace" | "confidence";

export interface Score {
  /** 0 to 10, or null when there is not enough to judge. */
  value: number | null;
  /** How we got there, in one plain sentence. */
  why: string;
}

export interface PartCheck {
  label: string;
  hint: string;
  said: Said | null;
}

export type MarkKind = "point" | "filler" | "hedge" | "number" | "part";

export interface Mark extends Said {
  kind: MarkKind;
}

export interface Moment extends Said {
  why: string;
}

export interface Review {
  words: number;
  /** Words per minute, only for spoken answers that are long enough. */
  pace: number | null;
  points: PointCheck[];
  parts: PartCheck[];
  marks: Mark[];
  scores: Record<ScoreName, Score>;
  /** 0 to 10 over everything that could be judged. */
  overall: number | null;
  /** What to change next time, most useful first. */
  advice: string[];
  best: Moment | null;
  fix: Moment | null;
}
