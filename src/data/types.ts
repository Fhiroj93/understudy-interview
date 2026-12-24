import type { Point, QuestionKind } from "@/lib/review";

export type Level = "fresher" | "junior" | "mid" | "senior";

export const LEVELS: Record<Level, { name: string; about: string }> = {
  fresher: { name: "Student or fresher", about: "No full-time job yet" },
  junior: { name: "Junior", about: "1 to 2 years of work" },
  mid: { name: "Mid level", about: "3 to 5 years of work" },
  senior: { name: "Senior", about: "6 years or more" },
};

/** One interview question. To add your own, copy any entry in a file of this folder and change the words. */
export interface Question {
  /** Short and unique. It is stored with earlier rehearsals, so do not change it later. */
  id: string;
  ask: string;
  kind: QuestionKind;
  levels: readonly Level[];
  /** What a good answer covers, each with the words that show it. See src/lib/review/points.ts for how to write them. */
  points: readonly Point[];
  /** One good answer, spoken in plain words. */
  model: string;
  /** What people often get wrong. */
  slip: string;
  /** What the interviewer asks next. */
  next: string;
}

export const ALL: readonly Level[] = ["fresher", "junior", "mid", "senior"];
export const EARLY: readonly Level[] = ["fresher", "junior"];
export const WORKING: readonly Level[] = ["junior", "mid", "senior"];
export const LATER: readonly Level[] = ["mid", "senior"];
