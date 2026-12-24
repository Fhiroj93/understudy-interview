"use client";

import { useState } from "react";
import { countWords } from "@/lib/review/speech";
import { act, changeSettings, settings } from "@/lib/session/store";
import type { TalkAnswer } from "@/lib/session/types";
import { useStore } from "@/lib/store/store";
import { listenerName, TROUBLE } from "@/lib/voice/listen";
import { useCanListen, type useVoice } from "./use-voice";

interface Props {
  answer: TalkAnswer;
  voice: ReturnType<typeof useVoice>;
  busy: boolean;
  done: string;
  onDone: () => void;
  onStopWaiting: () => void;
}

const ACCENTS = [
  ["en-IN", "Indian English"],
  ["en-GB", "British English"],
  ["en-US", "American English"],
  ["en-AU", "Australian English"],
] as const;

/** A sheet of paper for the answer. You can speak onto it or type, and mix both. */
export function AnswerSheet({ answer, voice, busy, done, onDone, onStopWaiting }: Props) {
  const { micKnown, accent } = useStore(settings);
  const canListen = useCanListen();
  const [asking, setAsking] = useState(false);
  const words = countWords(answer.text);

  return (
    <div className="sheet" data-listening={voice.on || undefined}>
      <label htmlFor="answer">Your answer</label>
      <textarea
        id="answer"
        value={answer.text}
        placeholder={canListen ? "Speak, or type here." : "Type here."}
        onChange={(event) => act({ type: "talk", change: { text: event.target.value } })}
        spellCheck={false}
      />
      {voice.on && (
        <p className="guess" aria-hidden>
          {voice.guess || "I am listening."}
        </p>
      )}
      {asking && (
        <div className="mic-note" role="group" aria-label="Before you use the microphone">
          <p>
            <strong>Before you speak.</strong> Your browser turns your voice into text. To do that, it sends the sound to {listenerName()}. This site never gets the sound, and your words stay in this browser.
          </p>
          <label>
            I speak{" "}
            <select value={accent} onChange={(event) => changeSettings({ accent: event.target.value })}>
              {ACCENTS.map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <p>
            <button
              type="button"
              className="act"
              onClick={() => {
                changeSettings({ micKnown: true });
                setAsking(false);
                voice.start();
              }}
            >
              Use the microphone
            </button>
            <button type="button" className="plain" onClick={() => setAsking(false)}>
              I would rather type
            </button>
          </p>
        </div>
      )}
      <p className="sheet-status" role="status">
        {voice.trouble && TROUBLE[voice.trouble]}
      </p>
      <div className="sheet-bar">
        {canListen ? (
          <button type="button" className="mic" aria-pressed={voice.on} onClick={() => (voice.on ? voice.stop() : micKnown ? voice.start() : setAsking(true))}>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M8.5 3h7v11h-7z" fill="currentColor" />
              <path d="M5 11v6h14v-6M12 17v5M7 22h10" fill="none" stroke="currentColor" strokeWidth="2.4" />
            </svg>
            {voice.on ? "Stop listening" : "Speak"}
          </button>
        ) : (
          <p className="sheet-hint">This browser cannot turn speech into text. Chrome, Edge and Safari can.</p>
        )}
        <p className="sheet-count" aria-hidden>
          {words ? `${words} ${words === 1 ? "word" : "words"}` : ""}
        </p>
        {busy ? (
          <button type="button" className="plain" onClick={onStopWaiting}>
            The interviewer is thinking. Go on without a follow-up
          </button>
        ) : (
          <button type="button" className="act" onClick={onDone}>
            {words ? done : "Skip this one"}
          </button>
        )}
      </div>
    </div>
  );
}
