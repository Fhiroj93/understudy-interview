import { PROBLEMS } from "@/data/problems";
import { TOPICS, type TopicId } from "@/data/topics";
import { reviewAnswer, type Review } from "../review";
import { isCovered } from "../review/points";
import { averageOf, SCORE_NAMES, verdictFor, type Averages } from "../review/verdict";
import { wasAnswered } from "./state";
import type { CodeAnswer, Scene, Session, TalkAnswer } from "./types";

export function reviewTalk(scene: Extract<Scene, { type: "talk" }>, answer: TalkAnswer): Review {
  return reviewAnswer({ text: answer.text, kind: scene.question.kind, points: scene.question.points, ticked: answer.ticked, spokenWords: answer.spokenWords, spokenMs: answer.spokenMs });
}

/** All tests passed is a ten. Each hint costs one point, looking at the solution leaves at most three. */
export function scoreCode({ passed, total, hints, peeked }: CodeAnswer): number {
  if (!total) return 0;
  const value = Math.max(0, (passed / total) * 10 - hints);
  return Math.round((peeked ? Math.min(3, value) : value) * 2) / 2;
}

export interface TopicResult {
  topic: TopicId;
  /** Average of the content scores, 0 to 10. */
  score: number;
  answers: number;
  /** Points that were not heard, or problems that were not solved. Newest first. */
  missed: string[];
  /** Questions that went badly, to ask again. */
  again: string[];
}

export interface Summary {
  headline: string;
  averages: Averages;
  answered: number;
  topics: TopicResult[];
}

const WEAK = 6;

/** What the visitor said in one scene, as a content score with what was missing. Null when the scene has no answer key. */
function outcome(scene: Scene, session: Session, index: number): { score: number; missed: string[]; id: string } | null {
  const answer = session.answers[index];
  if (!answer) return null;
  if (scene.type === "code") return answer.type === "code" ? { score: scoreCode(answer), missed: scoreCode(answer) < 10 ? PROBLEMS.filter((problem) => problem.id === scene.problem).map((problem) => problem.title) : [], id: scene.problem } : null;
  if (answer.type !== "talk" || !scene.question.points.length) return null;
  const review = reviewTalk(scene, answer);
  return { score: review.scores.content.value ?? 0, missed: review.points.filter((point) => !isCovered(point)).map((point) => point.label), id: scene.question.id };
}

export function topicsOf(sessions: readonly Session[]): TopicResult[] {
  interface Found {
    scores: number[];
    missed: string[];
    latest: Map<string, number>;
  }
  const found = new Map<TopicId, Found>();
  // Newest first, so the first result of a question is its latest.
  for (const session of [...sessions].sort((a, b) => b.startedAt - a.startedAt)) {
    session.scenes.forEach((scene, index) => {
      const result = outcome(scene, session, index);
      if (!result || !(scene.topic in TOPICS)) return;
      const entry: Found = found.get(scene.topic) ?? { scores: [], missed: [], latest: new Map() };
      found.set(scene.topic, entry);
      // A question that was answered well later is no longer a weakness.
      if (entry.latest.has(result.id)) return;
      entry.latest.set(result.id, result.score);
      entry.scores.push(result.score);
      entry.missed.push(...result.missed);
    });
  }
  return [...found]
    .map(([topic, { scores, missed, latest }]) => ({
      topic,
      score: averageOf(scores) ?? 0,
      answers: scores.length,
      missed: [...new Set(missed)].slice(0, 6),
      again: [...latest].filter(([, score]) => score < WEAK).map(([id]) => id),
    }))
    .sort((a, b) => a.score - b.score);
}

export const isWeak = (result: TopicResult) => result.score < WEAK;

/** What is still open in a topic, as one sentence. Labels lose their capital letter, "SQL" keeps it. */
export function stillOpen({ topic, missed }: TopicResult, count: number): string {
  const first = missed.slice(0, count);
  if (!first.length) return "";
  if (topic === "coding") return `Not solved yet: ${first.join("; ")}.`;
  return `Not heard yet: ${first.map((label) => label.replace(/^[A-Z](?=[a-z\s])/, (letter) => letter.toLowerCase())).join("; ")}.`;
}

export function summarise(session: Session): Summary {
  const reviews = session.scenes.flatMap((scene, index) => {
    const answer = session.answers[index];
    return scene.type === "talk" && answer?.type === "talk" && wasAnswered(answer) ? [{ review: reviewTalk(scene, answer), graded: scene.question.points.length > 0 }] : [];
  });
  const codes = session.answers.filter((answer): answer is CodeAnswer => answer.type === "code" && wasAnswered(answer)).map(scoreCode);
  const averages = Object.fromEntries(SCORE_NAMES.map((name) => [name, averageOf([...reviews.filter((item) => item.graded || name !== "content").map(({ review }) => review.scores[name].value), ...(name === "content" ? codes : [])])])) as Averages;
  const answered = reviews.length + codes.length;
  return { headline: verdictFor(averages, answered), averages, answered, topics: topicsOf([session]) };
}

/** How often each question was asked, so that the next rehearsal brings new ones. */
export function askedBefore(sessions: readonly Session[]): Map<string, number> {
  const asked = new Map<string, number>();
  for (const session of sessions) {
    session.scenes.slice(0, session.answers.length).forEach((scene) => {
      const id = scene.type === "talk" ? scene.question.id : scene.problem;
      asked.set(id, (asked.get(id) ?? 0) + 1);
    });
  }
  return asked;
}
