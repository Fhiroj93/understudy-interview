import type { Answer, CodeAnswer, Mode, Plan, Scene, Session, TalkAnswer } from "./types";

/** One rehearsal from the first question to the last. Every change is a pure function, so it is easy to save and to test. */

export const emptyTalk = (): TalkAnswer => ({ type: "talk", text: "", spokenWords: 0, spokenMs: 0, seconds: 0, ticked: [], ai: null });
export const emptyCode = (): CodeAnswer => ({ type: "code", language: "javascript", code: "", passed: 0, total: 0, hints: 0, peeked: false, seconds: 0 });
const emptyFor = (scene: Scene): Answer => (scene.type === "talk" ? emptyTalk() : emptyCode());

export function begin(scenes: Scene[], plan: Plan, mode: Mode, now: number): Session {
  return { id: now.toString(36), startedAt: now, mode, plan, scenes, answers: scenes.length ? [emptyFor(scenes[0])] : [], at: 0, endedAt: null };
}

export type Change =
  | { type: "talk"; change: Partial<TalkAnswer> }
  | { type: "code"; change: Partial<CodeAnswer> }
  /** Something about an answer that was given earlier, for example when notes from the AI arrive. */
  | { type: "later"; index: number; change: Partial<TalkAnswer> }
  | { type: "insert"; scene: Scene }
  | { type: "next"; now: number }
  | { type: "again" }
  | { type: "end"; now: number };

const replace = (answers: readonly Answer[], index: number, answer: Answer) => answers.map((old, i) => (i === index ? answer : old));

export function update(session: Session, change: Change): Session {
  const { at, scenes, answers } = session;
  const answer = answers[at];
  switch (change.type) {
    case "talk":
      return answer?.type === "talk" ? { ...session, answers: replace(answers, at, { ...answer, ...change.change }) } : session;
    case "code":
      return answer?.type === "code" ? { ...session, answers: replace(answers, at, { ...answer, ...change.change }) } : session;
    case "later": {
      const old = answers[change.index];
      return old?.type === "talk" ? { ...session, answers: replace(answers, change.index, { ...old, ...change.change }) } : session;
    }
    case "insert":
      return { ...session, scenes: [...scenes.slice(0, at + 1), change.scene, ...scenes.slice(at + 1)] };
    case "next": {
      if (session.endedAt) return session;
      const next = scenes[at + 1];
      return next ? { ...session, at: at + 1, answers: [...answers, emptyFor(next)] } : { ...session, endedAt: change.now };
    }
    case "again":
      return { ...session, answers: replace(answers, at, emptyFor(scenes[at])) };
    case "end":
      return session.endedAt ? session : { ...session, endedAt: change.now };
  }
}

export const wasAnswered = (answer: Answer | undefined) => (answer?.type === "talk" ? answer.text.trim().length > 0 : !!answer && (answer.total > 0 || answer.peeked));

/** Did the visitor do anything that would be a pity to lose? */
export const hasWork = (session: Session) => session.answers.some(wasAnswered);
