"use client";

import type { Language, Problem } from "@/data/problems";
import { casesOf, isLarge, LIMIT_MS, show, type RunState } from "@/lib/runner/runner";
import { useMemo } from "react";

/** Says in words what the tests found. The first test that failed is shown in full, because that is the one to fix. */
export function CodeResults({ run, problem, language }: { run: RunState; problem: Problem; language: Language }) {
  const cases = useMemo(() => casesOf(problem), [problem]);
  const passed = run.results.filter((result) => result.ok).length;
  const failed = run.results.find((result) => !result.ok);
  const seconds = LIMIT_MS[language] / 1000;

  return (
    <div className="results" role="status" data-phase={run.phase}>
      {run.phase === "idle" && <p>Your code runs in this browser, in a closed room without internet. A test may take {seconds} seconds.</p>}
      {run.phase === "loading" && <p>Python is coming, about 10 MB. This happens once.</p>}
      {run.broken && (
        <p>
          <strong>{run.broken.line ? `Line ${run.broken.line}: ` : ""}</strong>
          {run.broken.message}
        </p>
      )}
      {run.phase !== "idle" && run.phase !== "loading" && !run.broken && (
        <p className="tally">
          <strong>
            {passed} of {run.total} tests passed
          </strong>
          <span className="lamps" aria-hidden>
            {Array.from({ length: run.total }, (_, index) => (
              <i key={index} data-on={run.results[index]?.ok || undefined} data-off={run.results[index]?.ok === false || run.stuck === index || undefined} />
            ))}
          </span>
        </p>
      )}
      {run.stuck !== null && (
        <p>
          {isLarge(problem, run.stuck)
            ? `Your answers are right, but the last test has a very long list, and there your code needs more than ${seconds} seconds. Can you do it with fewer steps?`
            : `Test ${run.stuck + 1} did not end after ${seconds} seconds, so I stopped it. Is there a loop that never stops? The input was ${cases[run.stuck].input.map((value) => show(value, language)).join(", ")}.`}
        </p>
      )}
      {failed && (
        <dl>
          <dt>Input</dt>
          <dd>{cases[failed.index].input.map((value) => show(value, language)).join(", ")}</dd>
          <dt>Expected</dt>
          <dd>{show(cases[failed.index].output, language)}</dd>
          <dt>{failed.error ? "Error" : "Yours"}</dt>
          <dd>
            {failed.error ? `${failed.line ? `line ${failed.line}: ` : ""}${failed.error}` : failed.got}
            {/^(undefined|None)$/.test(failed.got) && " (Did you forget to return something?)"}
          </dd>
          {failed.logs.length > 0 && (
            <>
              <dt>Printed</dt>
              <dd>{failed.logs.join("\n")}</dd>
            </>
          )}
        </dl>
      )}
      {run.phase === "done" && !run.broken && run.stuck === null && !failed && <p>Every test passed. Now say out loud why it works, because that is the next question in a real interview.</p>}
    </div>
  );
}
