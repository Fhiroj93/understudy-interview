import { PROBLEMS } from "@/data/problems";
import type { Bank } from "@/data/questions";
import { roleOf } from "@/data/roles";
import { HR_TOPICS, type TopicId } from "@/data/topics";
import type { Level, Question } from "@/data/types";
import type { CodeScene, Length, Manner, Plan, Scene, TalkScene } from "./types";

/** How many questions of each kind. */
const TALKS: Record<Length, number> = { short: 3, normal: 5, long: 8 };
const CODES: Record<Length, number> = { short: 1, normal: 2, long: 3 };
const MIXED: Record<Length, { hr: number; technical: number; coding: number }> = {
  short: { hr: 1, technical: 1, coding: 1 },
  normal: { hr: 2, technical: 2, coding: 1 },
  long: { hr: 3, technical: 4, coding: 1 },
};
const MIXED_WITHOUT_CODE: Record<Length, { hr: number; technical: number }> = { short: { hr: 1, technical: 2 }, normal: { hr: 2, technical: 3 }, long: { hr: 3, technical: 5 } };

export type Random = () => number;

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** How often each question was asked before, by id. */
export type Asked = ReadonlyMap<string, number>;

/**
 * Takes questions from the topics in turn, so that five questions are not all about one thing.
 * Questions that were asked before come later, and those for another level come last.
 */
export function pickTalks(bank: Bank, topics: readonly TopicId[], level: Level, count: number, act: "hr" | "technical", asked: Asked, random: Random): TalkScene[] {
  const order = (question: Question) => (question.levels.includes(level) ? 0 : 1000) + (asked.get(question.id) ?? 0);
  const piles = topics.map((topic) => ({ topic, questions: shuffle(bank[topic] ?? [], random).sort((a, b) => order(a) - order(b)) }));
  const fits = piles.reduce((sum, pile) => sum + pile.questions.filter((question) => question.levels.includes(level)).length, 0);
  // A topic with little for this level must not bring in hard questions while another topic still has good ones.
  if (fits >= count) for (const pile of piles) pile.questions = pile.questions.filter((question) => question.levels.includes(level));
  const picked: TalkScene[] = [];
  for (let turn = 0; picked.length < count && piles.some((pile) => pile.questions.length > turn); turn++) {
    for (const { topic, questions } of piles) {
      if (picked.length < count && questions[turn]) picked.push({ type: "talk", act, topic, question: questions[turn] });
    }
  }
  return picked;
}

function pickHr(bank: Bank, level: Level, count: number, asked: Asked, random: Random): TalkScene[] {
  const opening = bank["about-you"]?.find((question) => question.id === "tell-me-about-yourself");
  // Real interviews nearly always open with this one. After three rehearsals of it, other questions get a turn.
  const opens = opening && (asked.get(opening.id) ?? 0) < 3;
  const rest = pickTalks(bank, shuffle(HR_TOPICS, random), level, count + 1, "hr", asked, random).filter((scene) => scene.question.id !== opening?.id);
  const first: TalkScene[] = opens ? [{ type: "talk", act: "hr", topic: "about-you", question: opening }] : [];
  return [...first, ...rest].slice(0, count);
}

function pickCode(level: Level, count: number, asked: Asked, random: Random): CodeScene[] {
  const wanted = (index: number) => (level === "fresher" || level === "junior" ? (index === 0 ? "easy" : "medium") : index === 0 && count > 2 ? "easy" : "medium");
  const pile = shuffle(PROBLEMS, random).sort((a, b) => (asked.get(a.id) ?? 0) - (asked.get(b.id) ?? 0));
  const picked: CodeScene[] = [];
  for (let i = 0; i < count; i++) {
    const free = pile.filter((problem) => !picked.some((scene) => scene.problem === problem.id));
    const next = free.find((problem) => problem.difficulty === wanted(i)) ?? free[0];
    if (next) picked.push({ type: "code", act: "coding", topic: "coding", problem: next.id });
  }
  return picked;
}

/** Turns the choices on the programme into a list of scenes. The order is the order of a real interview. */
export function buildScenes(plan: Plan, bank: Bank, asked: Asked = new Map(), random: Random = Math.random): Scene[] {
  const { topics, codes } = roleOf(plan.role);
  const talks = TALKS[plan.length];
  if (plan.round === "hr") return pickHr(bank, plan.level, talks, asked, random);
  if (plan.round === "technical") return pickTalks(bank, topics, plan.level, talks, "technical", asked, random);
  if (plan.round === "coding" && codes) return pickCode(plan.level, CODES[plan.length], asked, random);
  const mix = codes ? MIXED[plan.length] : { ...MIXED_WITHOUT_CODE[plan.length], coding: 0 };
  return [...pickHr(bank, plan.level, mix.hr, asked, random), ...pickTalks(bank, topics, plan.level, mix.technical, "technical", asked, random), ...pickCode(plan.level, mix.coding, asked, random)];
}

const PATIENCE: Record<Manner, number> = { kind: 1.5, neutral: 1, tough: 0.75 };

/** Seconds on the clock. A kind interviewer waits longer. */
export function secondsFor(scene: Scene, manner: Manner): number {
  const base = scene.type === "code" ? (PROBLEMS.find((problem) => problem.id === scene.problem)?.difficulty === "medium" ? 25 * 60 : 15 * 60) : scene.followUp ? 90 : scene.question.kind === "story" ? 150 : 120;
  return Math.round((base * PATIENCE[manner]) / 5) * 5;
}

/** A guess for the programme: about two and a half minutes for a question with thinking time, twenty for a problem. */
export function minutesFor(plan: Plan): number {
  const { codes } = roleOf(plan.role);
  if (plan.round === "coding" && codes) return CODES[plan.length] * 20;
  const coding = plan.round === "mixed" && codes ? MIXED[plan.length].coding : 0;
  return Math.round((TALKS[plan.length] - coding) * 2.5 + coding * 20);
}

export const countScenes = (plan: Plan) => (plan.round === "coding" && roleOf(plan.role).codes ? CODES[plan.length] : TALKS[plan.length]);

/**
 * The follow-up that is written with every question. A tough interviewer always asks it, a neutral one
 * after every second answer, a kind one never. With an AI connected, the AI writes its own instead.
 */
export function plannedFollowUp(scene: Scene, manner: Manner, talksSoFar: number): TalkScene | null {
  if (scene.type !== "talk" || scene.followUp || manner === "kind") return null;
  if (manner === "neutral" && talksSoFar % 2 === 1) return null;
  const { question } = scene;
  return { ...scene, followUp: true, question: asFollowUp(question, question.next) };
}

/** A follow-up has no answer key of its own, so only the way of speaking is judged. */
export function asFollowUp(question: Question, ask: string): Question {
  return { ...question, id: `${question.id}+`, ask, points: [], model: "", slip: "", next: "" };
}

/** The questions that went badly come back first, then new ones from the weakest topics. */
export function buildWeak(results: readonly { topic: TopicId; again: string[] }[], level: Level, bank: Bank, asked: Asked = new Map(), random: Random = Math.random): Scene[] {
  const scenes: Scene[] = [];
  const add = (scene: Scene) => {
    const id = (item: Scene) => (item.type === "talk" ? item.question.id : item.problem);
    if (!scenes.some((other) => id(other) === id(scene))) scenes.push(scene);
  };
  const actOf = (topic: TopicId): "hr" | "technical" => (HR_TOPICS.includes(topic) ? "hr" : "technical");
  for (const { topic, again } of results.slice(0, 3)) {
    for (const id of again.slice(0, 2)) {
      if (topic === "coding") add({ type: "code", act: "coding", topic, problem: id });
      const question = bank[topic]?.find((item) => item.id === id);
      if (question) add({ type: "talk", act: actOf(topic), topic, question });
    }
    for (const scene of pickTalks(bank, [topic], level, 1, actOf(topic), asked, random)) add(scene);
  }
  return scenes.slice(0, 6);
}
