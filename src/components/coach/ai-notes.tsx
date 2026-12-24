"use client";

import { useAiSession } from "@/lib/ai/session";
import type { Plan, TalkAnswer, TalkScene } from "@/lib/session/types";
import { providerName } from "./ai-store";
import { progress, useJudge } from "./use-judge";

interface Props {
  scene: TalkScene;
  answer: TalkAnswer;
  index: number;
  plan: Plan;
  live: boolean;
}

/** The second opinion on one answer. Everything in here was written by a model, so it is shown as text and called an opinion. */
export function AiNotesView({ scene, answer, index, plan, live }: Props) {
  const ai = useAiSession();
  const { work, judge, stop } = useJudge(plan);
  const notes = answer.ai;
  const busy = work.state === "busy";
  if (!notes && !live) return null;

  return (
    <section className="second-opinion">
      {notes && (
        <>
          <h3>What the AI says</h3>
          <dl className="ai-scores">
            {notes.scores.map((score) => (
              <div key={score.name}>
                <dt>
                  {score.name} <strong>{score.value}</strong>
                </dt>
                <dd>{score.why}</dd>
              </div>
            ))}
          </dl>
          {notes.facts.map((fact) => (
            <p key={fact.claim}>
              <strong>{fact.sure ? "Not right:" : "Please check:"}</strong> “{fact.claim}” {fact.correction}
            </p>
          ))}
          {notes.quotes.map((quote) => (
            <p key={quote.words} className="quote">
              <q>{quote.words}</q> {quote.note}
            </p>
          ))}
          <p>
            <strong>A stronger version of your answer.</strong> {notes.better}
          </p>
          <p className="aside">
            Written by {notes.model}
            {notes.tokens ? `, ${notes.tokens.toLocaleString("en")} tokens` : ""}. A model can be wrong, so check facts that matter.
          </p>
        </>
      )}
      {live && (
        <p className="ai-ask">
          {busy ? (
            <button type="button" className="plain" onClick={stop}>
              Stop
            </button>
          ) : (
            <button type="button" className="plain" onClick={() => judge([{ scene, answer, index }])}>
              {notes ? "Ask the AI again" : ai ? `Ask ${providerName(ai)} about this answer` : "Ask an AI about this answer"}
            </button>
          )}{" "}
          <span role="status">{progress(work)}</span>
        </p>
      )}
    </section>
  );
}
