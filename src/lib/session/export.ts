import { PROBLEMS } from "@/data/problems";
import { roleName } from "@/data/roles";
import { TOPICS } from "@/data/topics";
import { LEVELS } from "@/data/types";
import { isCovered } from "../review/points";
import { SCORE_NAMES } from "../review/verdict";
import { isWeak, reviewTalk, scoreCode, stillOpen, summarise } from "./results";
import { wasAnswered } from "./state";
import type { Session } from "./types";

export const SCORE_LABELS = { content: "What you said", structure: "Structure", clarity: "Clear words", pace: "Pace", confidence: "Sounding sure" } as const;

/** The whole review as Markdown, to keep or to show to a friend. */
export function toMarkdown(session: Session): string {
  const { headline, averages, topics } = summarise(session);
  const lines = [
    `# ${headline}`,
    "",
    `${roleName(session.plan.role)}, ${LEVELS[session.plan.level].name.toLowerCase()}. ${new Date(session.startedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.`,
    "",
    "The scores are estimates from simple rules, to practise with.",
    "",
    ...SCORE_NAMES.map((name) => `- ${SCORE_LABELS[name]}: ${averages[name] === null ? "not measured" : `${averages[name]} of 10`}`),
  ];
  const weak = topics.filter(isWeak);
  if (weak.length) lines.push("", "## Practise next", "", ...weak.map((result) => `- ${TOPICS[result.topic].name}. ${stillOpen(result, 3)}`.trimEnd()));

  session.scenes.forEach((scene, index) => {
    const answer = session.answers[index];
    if (!answer) return;
    if (scene.type === "code" && answer.type === "code") {
      const problem = PROBLEMS.find((item) => item.id === scene.problem);
      if (!problem) return;
      lines.push("", `## ${problem.title}`, "", answer.total ? `${answer.passed} of ${answer.total} tests passed. ${scoreCode(answer)} of 10.` : "Not tried.");
      if (answer.code.trim()) lines.push("", `\`\`\`${answer.language}`, answer.code.trimEnd(), "```");
      return;
    }
    if (scene.type !== "talk" || answer.type !== "talk") return;
    lines.push("", `## ${scene.question.ask}`, "");
    if (!wasAnswered(answer)) return void lines.push("Not answered.");
    const review = reviewTalk(scene, answer);
    lines.push(...answer.text.trim().split("\n").map((line) => `> ${line}`), "", `${review.overall} of 10. ${review.advice.join(" ")}`);
    if (review.points.length) lines.push("", ...review.points.map((point) => `- [${isCovered(point) ? "x" : " "}] ${point.label}`));
    if (scene.question.model) lines.push("", `One good answer: ${scene.question.model}`);
    if (answer.ai) lines.push("", `Notes from ${answer.ai.model}:`, "", ...answer.ai.scores.map((score) => `- ${score.name}: ${score.value} of 10. ${score.why}`), "", `A stronger version: ${answer.ai.better}`);
  });
  return `${lines.join("\n")}\n`;
}
