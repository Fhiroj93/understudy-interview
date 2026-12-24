"use client";

import { useMemo } from "react";
import { PROBLEMS } from "@/data/problems";
import { TOPICS } from "@/data/topics";
import type { Review } from "@/lib/review";
import { SCORE_NAMES } from "@/lib/review/verdict";
import { SCORE_LABELS } from "@/lib/session/export";
import { reviewTalk, scoreCode, summarise } from "@/lib/session/results";
import { wasAnswered } from "@/lib/session/state";
import type { Session, TalkAnswer, TalkScene } from "@/lib/session/types";
import { AnswerNotes } from "./answer-notes";
import { ScoreRow } from "./score-row";

/** Every spoken answer with its review, for the parts of the page that compare them. */
export const talksOf = (session: Session): { scene: TalkScene; answer: TalkAnswer; index: number; review: Review }[] =>
  session.scenes.flatMap((scene, index) => {
    const answer = session.answers[index];
    return scene.type === "talk" && answer?.type === "talk" && wasAnswered(answer) ? [{ scene, answer, index, review: reviewTalk(scene, answer) }] : [];
  });

export function Scores({ session }: { session: Session }) {
  const { averages } = useMemo(() => summarise(session), [session]);
  return (
    <dl className="scores">
      {SCORE_NAMES.map((name) => (
        <ScoreRow key={name} name={SCORE_LABELS[name]} value={averages[name]} why={averages[name] === null && name === "pace" ? "Measured only when you speak" : undefined} />
      ))}
    </dl>
  );
}

/** All questions of one rehearsal, one under the other. */
export function Answers({ session, live }: { session: Session; live: boolean }) {
  return (
    <ol className="answers">
      {session.scenes.slice(0, session.answers.length).map((scene, index) => {
        const answer = session.answers[index];
        if (scene.type === "code" && answer.type === "code") {
          const problem = PROBLEMS.find((item) => item.id === scene.problem);
          return (
            <li key={index}>
              <details open={index === 0}>
                <summary>
                  <span>{problem?.title}</span>
                  <strong>{answer.total ? `${answer.passed} of ${answer.total} tests` : "not tried"}</strong>
                </summary>
                <div className="notes">
                  {answer.code.trim() && (
                    <pre tabIndex={0}>
                      <code>{answer.code.trimEnd()}</code>
                    </pre>
                  )}
                  <p>
                    {scoreCode(answer)} of 10. {answer.peeked ? "You looked at the solution, so this one counts at most 3." : answer.hints ? "Each hint costs one point." : ""}
                  </p>
                  {problem && (
                    <details>
                      <summary>The idea behind it</summary>
                      <p>
                        {problem.solution.idea} Time {problem.solution.time}, memory {problem.solution.space}.
                      </p>
                      <pre tabIndex={0}>
                        <code>{problem.solution[answer.language].trimEnd()}</code>
                      </pre>
                    </details>
                  )}
                </div>
              </details>
            </li>
          );
        }
        if (scene.type !== "talk" || answer.type !== "talk") return null;
        const said = wasAnswered(answer);
        return (
          <li key={index}>
            <details open={index === 0 && said}>
              <summary>
                <span>{scene.question.ask}</span>
                <strong>{said ? `${reviewTalk(scene, answer).overall} of 10` : "skipped"}</strong>
              </summary>
              {said ? (
                <AnswerNotes scene={scene} answer={answer} index={index} plan={session.plan} live={live} />
              ) : (
                <div className="notes">
                  <p>
                    {scene.question.model ? `You skipped this one. One good answer: ${scene.question.model}` : `You skipped this follow-up. It was about ${TOPICS[scene.topic].name.toLowerCase()}.`}
                  </p>
                </div>
              )}
            </details>
          </li>
        );
      })}
    </ol>
  );
}
