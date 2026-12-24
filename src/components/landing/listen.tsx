"use client";

import { useEffect, useMemo, useState } from "react";
import { Marked } from "@/components/review/marked";
import { pieces, reviewAnswer, type MarkKind, type Point, type ScoreName } from "@/lib/review";
import { prefersCalm } from "@/lib/motion/ticker";
import { SCORE_NAMES } from "@/lib/review/verdict";

/** Everything here is computed by the same rules that read a visitor's answer. The answer is invented and says so. */
const ANSWER =
  "Last semester our app crashed two days before the demo, and I had to find out why. Um, so first I basically read the logs, and then I tested each part on its own. I think maybe the login was the problem, because two hundred students opened it at the same time. I added a queue for the requests. In the end the demo ran for thirty minutes without a single error. Since then I write a checklist before every demo.";
const POINTS: Point[] = [
  ["What was at stake, and how little time there was", "days before | deadline"],
  ["What you did first", "read the logs | made a list | first"],
  ["How you found the cause", "tested each | found out | the problem"],
  ["How it ended", "without a single error | in the end"],
  ["What you do differently now", "since then | checklist"],
];
const PACE = 138;

const LISTEN: Record<ScoreName, { name: string; about: string; kinds: readonly MarkKind[] }> = {
  content: { name: "what you say", about: "For every question we wrote down what people listen for. The rules look for words that show it. Mention four of five points and you have a full score.", kinds: ["point"] },
  structure: { name: "the shape of it", about: "A story needs a situation, a task, what you did and a result. The lit words are the places where each part starts.", kinds: ["part"] },
  clarity: { name: "empty words", about: "Um, basically, you know. One or two are human. More than that, and people remember them instead of you.", kinds: ["filler"] },
  pace: { name: "your pace", about: `Between 110 and 160 words a minute is easy to follow. This is ${PACE}. We measure it only when you speak.`, kinds: [] },
  confidence: { name: "how sure you sound", about: "I think, maybe, I would try to. Say what you know plainly. Where you do not know, say how you would find out.", kinds: ["hedge"] },
};

/** The one thing below the stage: pick what to listen for, and the house goes dark around those words. */
export function Listen() {
  const [picked, setPicked] = useState<ScoreName | null>(null);
  const [spoken, setSpoken] = useState(0);
  const review = useMemo(() => reviewAnswer({ text: ANSWER, kind: "story", points: POINTS, spokenWords: PACE, spokenMs: 60_000 }), []);
  const words = useMemo(() => ANSWER.split(/(?<=\s)/), []);

  useEffect(() => {
    if (picked !== "pace" || prefersCalm()) return;
    const timer = setInterval(() => setSpoken((count) => Math.min(words.length, count + 1)), 60_000 / PACE);
    return () => clearInterval(timer);
  }, [picked, words.length]);

  const score = picked && review.scores[picked];
  return (
    <section className="listen" data-dark={picked || undefined} aria-labelledby="listen-title">
      <div className="listen-head">
        <h2 id="listen-title">
          Five things we listen for
          <span className="sr-only">. Choose one to see it in an example.</span>
        </h2>
        <div role="group" aria-label="Listen for" className="listen-names">
          {SCORE_NAMES.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={picked === name}
              onClick={() => {
                setSpoken(0);
                setPicked(picked === name ? null : name);
              }}
            >
              {LISTEN[name].name}
            </button>
          ))}
        </div>
      </div>
      <figure>
        <blockquote>
          {picked === "pace" ? (
            words.map((word, index) => (
              <span key={index} data-spoken={index < spoken || undefined}>
                {word}
              </span>
            ))
          ) : picked ? (
            <Marked text={ANSWER} marks={review.marks} only={LISTEN[picked].kinds} />
          ) : (
            pieces(ANSWER, []).map((piece) => piece.text)
          )}
        </blockquote>
        <figcaption aria-live="polite">
          {picked && score ? (
            <>
              <strong>{score.value} of 10.</strong> {score.why} {LISTEN[picked].about}
            </>
          ) : (
            "An example answer that we made up. Pick one of the five, and only the words that matter for it stay lit."
          )}
        </figcaption>
      </figure>
    </section>
  );
}
