"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PROBLEMS, starterCode, type Language } from "@/data/problems";
import { CodeRunner, IDLE, show, type RunState } from "@/lib/runner/runner";
import { goOn } from "@/lib/session/director";
import { act } from "@/lib/session/store";
import type { CodeAnswer, CodeScene, Session } from "@/lib/session/types";
import { CodeEditor } from "./code-editor";
import { CodeResults } from "./code-results";
import { SceneTop } from "./scene-top";
import type { Clock } from "./use-clock";

interface Props {
  session: Session;
  scene: CodeScene;
  answer: CodeAnswer;
  clock: Clock;
}

const NAMES: Record<Language, string> = { javascript: "JavaScript", python: "Python" };

/** One coding problem: the task on the left, the prompt book with your code on the right. */
export function SceneCode({ session, scene, answer, clock }: Props) {
  const problem = PROBLEMS.find((item) => item.id === scene.problem) ?? PROBLEMS[0];
  const [run, setRun] = useState<RunState>(IDLE);
  const { language } = answer;
  const starter = useMemo(() => starterCode(problem, language), [problem, language]);
  // What was written in the other language, in case the visitor changes their mind.
  const [other, setOther] = useState<Partial<Record<Language, string>>>({});
  const code = answer.code || starter;
  const runner = useRef<CodeRunner | null>(null);
  const mock = session.mode === "mock";
  const busy = run.phase === "loading" || run.phase === "running";

  useEffect(() => () => runner.current?.end(), []);

  function start() {
    runner.current ??= new CodeRunner((state) => {
      setRun(state);
      if (state.phase === "done") act({ type: "code", change: { passed: state.results.filter((result) => result.ok).length, total: state.total } });
    });
    runner.current.run(language, code, problem);
  }

  return (
    <section className="scene code-scene" aria-labelledby="problem">
      <SceneTop session={session} clock={clock} />
      <div className="task">
        <h2 id="problem">{problem.title}</h2>
        {problem.text.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <ul className="rules">
          {problem.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        {problem.examples.map((example, index) => (
          <p className="example" key={index}>
            <code>
              {problem.entry[language]}({example.input.map((value) => show(value, language)).join(", ")})
            </code>
            <span>
              gives <code>{show(example.output, language)}</code>. {example.why}
            </span>
          </p>
        ))}
        {answer.hints > 0 && (
          <ol className="hints" aria-live="polite">
            {problem.hints.slice(0, answer.hints).map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ol>
        )}
        <p>
          {answer.hints < problem.hints.length && (
            <button type="button" className="plain" onClick={() => act({ type: "code", change: { hints: answer.hints + 1 } })}>
              {answer.hints ? "One more hint" : mock ? "Give me a hint. It costs one point" : "Give me a hint"}
            </button>
          )}
        </p>
        {!mock && (
          <details onToggle={(event) => event.currentTarget.open && act({ type: "code", change: { peeked: true } })}>
            <summary>Show the solution</summary>
            <p>{problem.solution.idea}</p>
            <p>
              Time {problem.solution.time}, memory {problem.solution.space}.
            </p>
            <pre tabIndex={0}>
              <code>{problem.solution[language].trimEnd()}</code>
            </pre>
          </details>
        )}
      </div>
      <div className="desk">
        <div className="desk-top" role="group" aria-label="Language">
          {(Object.keys(NAMES) as Language[]).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === language}
              onClick={() => {
                if (name === language) return;
                setOther({ ...other, [language]: answer.code });
                act({ type: "code", change: { language: name, code: other[name] ?? "" } });
                runner.current?.stop();
              }}
            >
              {NAMES[name]}
            </button>
          ))}
        </div>
        <CodeEditor label={`Your code in ${NAMES[language]}`} value={code} onChange={(text) => act({ type: "code", change: { code: text } })} wrongLine={run.broken?.line ?? run.results.find((result) => result.error)?.line ?? null} indent={language === "python" ? "    " : "  "} />
        <CodeResults run={run} problem={problem} language={language} />
        <div className="sheet-bar">
          {busy ? (
            <button type="button" className="plain" onClick={() => runner.current?.stop()}>
              Stop
            </button>
          ) : (
            <button type="button" className={answer.total && answer.passed === answer.total ? "plain" : "act"} onClick={start}>
              Run the tests
            </button>
          )}
          <button type="button" className={answer.total && answer.passed === answer.total ? "act" : "plain"} onClick={() => void goOn()}>
            {answer.total || answer.peeked ? "I am done" : "Skip this one"}
          </button>
        </div>
      </div>
    </section>
  );
}
