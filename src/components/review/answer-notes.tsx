"use client";

import { useMemo } from "react";
import { AiNotesView } from "@/components/coach/ai-notes";
import { isCovered } from "@/lib/review/points";
import { reviewTalk } from "@/lib/session/results";
import { act } from "@/lib/session/store";
import type { Plan, TalkAnswer, TalkScene } from "@/lib/session/types";
import { Marked } from "./marked";

interface Props {
  scene: TalkScene;
  answer: TalkAnswer;
  index: number;
  plan: Plan;
  /** This belongs to the rehearsal that is open now, so points can be ticked and the AI can be asked. */
  live: boolean;
}

/** Notes on one answer: what was heard, what was missing, and what to change next time. */
export function AnswerNotes({ scene, answer, index, plan, live }: Props) {
  const { question } = scene;
  const review = useMemo(() => reviewTalk(scene, answer), [scene, answer]);
  const has = (kind: string) => review.marks.some((mark) => mark.kind === kind);

  const tick = (label: string, on: boolean) => act({ type: "later", index, change: { ticked: on ? [...answer.ticked, label] : answer.ticked.filter((item) => item !== label) } });

  return (
    <div className="notes">
      <div className="said">
        <p>
          <Marked text={answer.text} marks={review.marks} />
        </p>
        <p className="legend">
          {has("point") && <mark data-kind="point">a point they listen for</mark>} {has("number") && <mark data-kind="number">a number</mark>} {has("filler") && <mark data-kind="filler">a word that says nothing</mark>}{" "}
          {has("hedge") && <mark data-kind="hedge">sounds unsure</mark>}
        </p>
      </div>
      {review.points.length > 0 && (
        <section>
          <h3>What they listen for</h3>
          <ul className="points">
            {review.points.map((point) => {
              const covered = isCovered(point);
              const fixed = point.said.length > 0 || !live;
              return (
                <li key={point.label} data-heard={covered || undefined}>
                  {fixed ? (
                    <p>
                      <i aria-hidden />
                      <span className="sr-only">{covered ? "Heard: " : "Not heard: "}</span>
                      {point.label}
                    </p>
                  ) : (
                    <label>
                      <input type="checkbox" checked={point.ticked} onChange={(event) => tick(point.label, event.target.checked)} />
                      {point.label}
                    </label>
                  )}
                </li>
              );
            })}
          </ul>
          {live && review.points.some((point) => !isCovered(point)) && <p className="aside">I only look for words. Did you say it in another way? Then tick it yourself.</p>}
        </section>
      )}
      <section>
        <h3>Next time</h3>
        <ol className="advice">
          {review.advice.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
        <p className="aside">
          {review.scores.structure.why} {review.scores.clarity.why} {review.pace !== null && review.scores.pace.why}
        </p>
      </section>
      {question.model && (
        <details>
          <summary>One good answer</summary>
          <p>{question.model}</p>
          {question.slip && (
            <p>
              <strong>What often goes wrong.</strong> {question.slip}
            </p>
          )}
        </details>
      )}
      <AiNotesView scene={scene} answer={answer} index={index} plan={plan} live={live} />
    </div>
  );
}
