"use client";

import { roleName } from "@/data/roles";
import { LEVELS } from "@/data/types";
import { plural } from "@/lib/review/score";
import { summarise } from "@/lib/session/results";
import type { Session } from "@/lib/session/types";

/** Text of more than one line on the cloth. Every word is painted for itself, because the browser decides where a line ends. */
function Painted({ text }: { text: string }) {
  return text.split(" ").map((word, index) => (
    <span key={index}>
      <span data-print>{word}</span>{" "}
    </span>
  ));
}

/** The headline of the review, painted on the closed curtain. */
export function Verdict({ session, ready }: { session: Session; ready: boolean }) {
  const { headline, answered } = summarise(session);
  const minutes = Math.max(1, Math.round(session.answers.reduce((sum, answer) => sum + answer.seconds, 0) / 60));
  return (
    <div className="front verdict" data-waiting={!ready || undefined}>
      <h1 className="display">
        <Painted text={headline} />
      </h1>
      <p>
        <Painted text={`${roleName(session.plan.role)}, ${LEVELS[session.plan.level].name.toLowerCase()}. ${plural(answered, "answer")} in ${plural(minutes, "minute")}.`} />
      </p>
    </div>
  );
}

const ORDER = ["one", "two", "three"];
const TITLES = { hr: ["Getting to", "know you"], technical: ["What you", "know"], coding: ["What you", "can build"] } as const;

/** Between two rounds the curtain says what comes next. */
export function ActTitle({ act, number, count }: { act: keyof typeof TITLES; number: number; count: number }) {
  return (
    <div className="front act-title" role="status">
      <p>
        <span data-print>Act {ORDER[number - 1] ?? number}</span>
      </p>
      <h2 className="display">
        <span data-print>{TITLES[act][0]}</span> <span data-print>{TITLES[act][1]}</span>
      </h2>
      <p>
        <span data-print>{act === "coding" ? plural(count, "problem") : plural(count, "question")}</span>
      </p>
    </div>
  );
}
