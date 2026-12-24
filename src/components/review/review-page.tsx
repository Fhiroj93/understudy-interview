"use client";

import { useMemo, useState } from "react";
import { progress, useJudge } from "@/components/coach/use-judge";
import { roleName } from "@/data/roles";
import { TOPICS } from "@/data/topics";
import { copyText, download } from "@/lib/browser";
import { backToProgramme, practiseWeak } from "@/lib/session/director";
import { toMarkdown } from "@/lib/session/export";
import { isWeak, stillOpen, summarise } from "@/lib/session/results";
import type { Session } from "@/lib/session/types";
import { Answers, Scores, talksOf } from "./session-notes";

/** The review in the morning paper. It lies on top of the closed curtain and goes on below it. */
export function ReviewPage({ session }: { session: Session }) {
  const { topics, answered } = useMemo(() => summarise(session), [session]);
  const talks = useMemo(() => talksOf(session), [session]);
  const { connected, work, judge, stop } = useJudge(session.plan);
  const [copied, setCopied] = useState(false);
  const weak = topics.filter(isWeak);
  const strongest = talks.flatMap(({ scene, review }) => (review.best ? [{ moment: review.best, ask: scene.question.ask, value: review.overall ?? 0 }] : [])).sort((a, b) => b.value - a.value)[0];
  const weakest = talks.flatMap(({ scene, review }) => (review.fix ? [{ moment: review.fix, ask: scene.question.ask, value: review.overall ?? 0 }] : [])).sort((a, b) => a.value - b.value)[0];
  const date = new Date(session.startedAt).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const open = talks.filter(({ answer }) => !answer.ai);

  return (
    <article className="paper" id="notes">
      <header>
        <p>{date}</p>
        <h2>Notes on your {roleName(session.plan.role).replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase())} interview</h2>
      </header>

      {answered === 0 ? (
        <p className="lead">You skipped everything, so there is nothing to say yet. That is fine. Try one question and say anything that comes to mind.</p>
      ) : (
        <>
          <section className="scores-part">
            <Scores session={session} />
            <p className="aside">
              These are estimates. Simple rules count words and look for key points. They hear if you mention something, and they cannot know if it is true. Use them to see what changes from one try to the next.
            </p>
          </section>

          {(strongest || weakest) && (
            <section className="moments">
              {strongest && (
                <figure>
                  <blockquote>“{strongest.moment.text}”</blockquote>
                  <figcaption>
                    <strong>Keep this.</strong> {strongest.moment.why}
                  </figcaption>
                </figure>
              )}
              {weakest && (
                <figure>
                  <blockquote>“{weakest.moment.text}”</blockquote>
                  <figcaption>
                    <strong>Work on this.</strong> {weakest.moment.why}
                  </figcaption>
                </figure>
              )}
            </section>
          )}
        </>
      )}

      {weak.length > 0 && (
        <section className="weak">
          <h3>What to practise next</h3>
          <ul>
            {weak.slice(0, 4).map((result) => (
              <li key={result.topic}>
                <strong>{TOPICS[result.topic].name}</strong> {stillOpen(result, 3)}
              </li>
            ))}
          </ul>
          <button type="button" className="act" onClick={() => void practiseWeak()}>
            Practise the weak ones now
          </button>
        </section>
      )}

      <section>
        <h3>Answer by answer</h3>
        {talks.length > 0 && (
          <p className="ai-ask">
            {work.state === "busy" ? (
              <button type="button" className="plain" onClick={stop}>
                Stop
              </button>
            ) : (
              open.length > 0 && (
                <button type="button" className="plain" onClick={() => judge(open)}>
                  {connected ? `Let the AI read ${open.length === 1 ? "your answer" : `all ${open.length} answers`}` : "Get a second opinion from an AI"}
                </button>
              )
            )}{" "}
            <span role="status">{progress(work)}</span>
          </p>
        )}
        <Answers session={session} live />
      </section>

      <footer className="keep">
        <button type="button" className="act" onClick={() => void backToProgramme()}>
          Back to the programme
        </button>
        <button
          type="button"
          className="plain"
          onClick={async () => {
            setCopied(await copyText(toMarkdown(session)));
            setTimeout(() => setCopied(false), 2500);
          }}
        >
          {copied ? "Copied" : "Copy the review"}
        </button>
        <button type="button" className="plain" onClick={() => download(`interview-review-${new Date(session.startedAt).toISOString().slice(0, 10)}.md`, toMarkdown(session), "text/markdown")}>
          Download it
        </button>
        <button type="button" className="plain" onClick={() => print()}>
          Print or save as PDF
        </button>
        <span className="sr-only" role="status">
          {copied ? "The review was copied." : ""}
        </span>
      </footer>
    </article>
  );
}
