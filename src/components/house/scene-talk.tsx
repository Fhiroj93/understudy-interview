"use client";

import { useCallback, useEffect, useState } from "react";
import { AnswerNotes } from "@/components/review/answer-notes";
import { addFollowUp, goOn } from "@/lib/session/director";
import { wasAnswered } from "@/lib/session/state";
import { act, changeSettings, current, settings } from "@/lib/session/store";
import type { Session, TalkAnswer, TalkScene } from "@/lib/session/types";
import { useStore } from "@/lib/store/store";
import { AnswerSheet } from "./answer-sheet";
import { SceneTop } from "./scene-top";
import { useAskNext } from "./use-ask-next";
import type { Clock } from "./use-clock";
import { useAloud, useCanSpeak, useVoice } from "./use-voice";

interface Props {
  session: Session;
  scene: TalkScene;
  answer: TalkAnswer;
  clock: Clock;
  /** The curtain is open, so the interviewer may speak. */
  open: boolean;
}

/** Joins spoken pieces: a new piece starts with a capital letter and the one before it gets a full stop. */
function join(before: string, piece: string): string {
  const text = before.trimEnd();
  const clean = piece.trim();
  if (!text) return clean.charAt(0).toUpperCase() + clean.slice(1);
  return /[.!?,;:\n]$/.test(text) ? `${text} ${clean.charAt(0).toUpperCase()}${clean.slice(1)}` : `${text} ${clean}`;
}

/** One spoken question on the stage. The parent gives it a key, so every question starts fresh. */
export function SceneTalk({ session, scene, answer, clock, open }: Props) {
  const { question } = scene;
  const { aloud } = useStore(settings);
  const canSpeak = useCanSpeak();
  const { at, read, quiet } = useAloud(question.ask);
  const [noted, setNoted] = useState(false);
  const [lines, setLines] = useState(0);
  const next = useAskNext(session, scene, answer);
  const rehearsing = session.mode === "rehearse";

  const hear = useCallback((text: string, words: number, ms: number) => {
    const now = current.read()?.answers[session.at];
    if (now?.type === "talk") act({ type: "talk", change: { text: join(now.text, text), spokenWords: now.spokenWords + words, spokenMs: now.spokenMs + ms } });
  }, [session.at]);
  const voice = useVoice(hear);

  useEffect(() => {
    if (open && settings.read().aloud) read();
  }, [open, read]);

  async function leave() {
    voice.stop();
    quiet();
    if (wasAnswered(answer) && !(await next.ask())) addFollowUp();
    void goOn();
  }

  const before = session.scenes[session.at - 1];
  return (
    <section className="scene" aria-labelledby="question">
      <SceneTop session={session} clock={clock} />
      {before?.type === "talk" && before.act === scene.act && (
        <p className="ask-words gone" data-long={before.question.ask.length > 90 || undefined} aria-hidden>
          {before.question.ask}
        </p>
      )}
      <div className="ask">
        <h2 id="question" className="ask-words" data-long={question.ask.length > 90 || undefined}>
          {[...question.ask.matchAll(/\S+\s*/g)].map(({ 0: word, index }) => (
            <span key={index} data-read={(at >= index && at < index + word.length) || undefined}>
              {word}
            </span>
          ))}
        </h2>
        {!noted && (
          <p className="ask-tools">
            {canSpeak && (
              <button
                type="button"
                className="plain"
                aria-pressed={aloud}
                onClick={() => {
                  changeSettings({ aloud: !aloud });
                  if (aloud) quiet();
                  else read();
                }}
              >
                {aloud ? "Stop reading aloud" : "Read questions aloud"}
              </button>
            )}
            {canSpeak && aloud && at < 0 && (
              <button type="button" className="plain" onClick={read}>
                Say it again
              </button>
            )}
            {rehearsing && lines < question.points.length && (
              <button type="button" className="plain" onClick={() => setLines(lines + 1)}>
                {lines ? "One more line" : "Whisper me a line"}
              </button>
            )}
          </p>
        )}
        {!noted && lines > 0 && (
          <ul className="whispers" aria-live="polite">
            {question.points.slice(0, lines).map(([label]) => (
              <li key={label}>{label}.</li>
            ))}
          </ul>
        )}
      </div>
      {noted ? (
        <div className="sheet noted">
          <AnswerNotes scene={scene} answer={answer} index={session.at} plan={session.plan} live />
          <div className="sheet-bar">
            <button type="button" className="act" onClick={() => void leave()} disabled={next.busy}>
              {next.busy ? "The interviewer is thinking" : session.at + 1 < session.scenes.length ? "Next question" : "See the whole review"}
            </button>
            <button
              type="button"
              className="plain"
              onClick={() => {
                act({ type: "again" });
                setNoted(false);
              }}
            >
              Answer it again
            </button>
          </div>
        </div>
      ) : (
        <AnswerSheet
          answer={answer}
          voice={voice}
          busy={next.busy}
          done={rehearsing ? "Show me the notes" : "I am done"}
          onDone={() => {
            if (!rehearsing || !wasAnswered(answer)) return void leave();
            voice.stop();
            quiet();
            setNoted(true);
          }}
          onStopWaiting={next.stop}
        />
      )}
    </section>
  );
}
