import type { Language } from "@/data/problems/types";
import type { RoleId } from "@/data/roles";
import type { TopicId } from "@/data/topics";
import type { Level, Question } from "@/data/types";
import type { ScoreName } from "../review/types";

export type Round = "hr" | "technical" | "coding" | "mixed";
export type Act = "hr" | "technical" | "coding";
/** Rehearse: notes after every answer, no clock. Mock: like the real thing, notes at the end. */
export type Mode = "rehearse" | "mock";
export type Length = "short" | "normal" | "long";
export type Manner = "kind" | "neutral" | "tough";

/** What the visitor chose on the programme. */
export interface Plan {
  role: RoleId;
  level: Level;
  round: Round;
  length: Length;
  manner: Manner;
}

export interface TalkScene {
  type: "talk";
  act: "hr" | "technical";
  topic: TopicId;
  question: Question;
  /** True when it grew out of the answer before it. */
  followUp?: boolean;
}

export interface CodeScene {
  type: "code";
  act: "coding";
  topic: "coding";
  problem: string;
}

export type Scene = TalkScene | CodeScene;

export interface AiNotes {
  scores: { name: string; value: number; why: string }[];
  /** Exact words from the answer, with a comment. */
  quotes: { words: string; note: string; good: boolean }[];
  /** Something in the answer that is wrong, or that the model is not sure about. */
  facts: { claim: string; correction: string; sure: boolean }[];
  better: string;
  model: string;
  tokens: number | null;
}

export interface TalkAnswer {
  type: "talk";
  text: string;
  spokenWords: number;
  spokenMs: number;
  seconds: number;
  /** Labels of points that the visitor ticked by hand. */
  ticked: string[];
  ai: AiNotes | null;
}

export interface CodeAnswer {
  type: "code";
  language: Language;
  code: string;
  passed: number;
  total: number;
  hints: number;
  /** The visitor opened the solution. */
  peeked: boolean;
  seconds: number;
}

export type Answer = TalkAnswer | CodeAnswer;

export interface Session {
  id: string;
  startedAt: number;
  mode: Mode;
  plan: Plan;
  scenes: Scene[];
  /** One for each scene that was reached. */
  answers: Answer[];
  at: number;
  endedAt: number | null;
}

export type SceneScores = Record<ScoreName, number | null> & { overall: number | null };
