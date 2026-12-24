"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { countWords } from "@/lib/review/speech";
import { settings } from "@/lib/session/store";
import { followLevel } from "@/lib/voice/level";
import { canListen, Listener, type Trouble } from "@/lib/voice/listen";
import { canSpeak, hush, speak } from "@/lib/voice/speak";

const never = () => () => {};
/** The server does not know what a browser can do, so it answers "no" and the page corrects itself. */
export const useCanListen = () => useSyncExternalStore(never, canListen, () => false);
export const useCanSpeak = () => useSyncExternalStore(never, canSpeak, () => false);

/** The light on the stage gets brighter with the voice. */
const light = (level: number) => document.documentElement.style.setProperty("--voice", level.toFixed(3));

/** Speaking instead of typing. It starts only from a click and stops when the question goes away. */
export function useVoice(onText: (text: string, words: number, ms: number) => void) {
  const [on, setOn] = useState(false);
  const [guess, setGuess] = useState("");
  const [trouble, setTrouble] = useState<Trouble | null>(null);
  const work = useRef<{ listener: Listener; level: AbortController; guess: string } | null>(null);

  const stop = useCallback(() => {
    const running = work.current;
    if (!running) return;
    work.current = null;
    running.listener.stop();
    running.level.abort();
    // The browser was still thinking about these words. Keep them.
    if (running.guess) onText(running.guess, countWords(running.guess), 0);
    setGuess("");
    setOn(false);
  }, [onText]);

  const start = useCallback(() => {
    if (work.current) return;
    hush();
    const level = new AbortController();
    const listener = new Listener({
      onFinal: (text, ms) => onText(text, countWords(text), ms),
      onGuess: (text) => {
        if (work.current) work.current.guess = text;
        setGuess(text);
      },
      onStop: (reason) => {
        setTrouble(reason);
        stop();
      },
    });
    work.current = { listener, level, guess: "" };
    setTrouble(null);
    setOn(true);
    listener.start(settings.read().accent);
    void followLevel(light, level.signal);
  }, [onText, stop]);

  useEffect(
    () => () => {
      work.current?.listener.stop();
      work.current?.level.abort();
      work.current = null;
    },
    [],
  );
  return { on, guess, trouble, start, stop };
}

/** Reading a question aloud, with the place of the word that is being read. */
export function useAloud(text: string) {
  const [at, setAt] = useState(-1);
  const read = useCallback(() => {
    const { voice, speed, accent } = settings.read();
    speak(text, { voice, speed, accent }, { onWord: setAt, onEnd: () => setAt(-1) });
  }, [text]);
  const quiet = useCallback(() => {
    hush();
    setAt(-1);
  }, []);
  useEffect(() => hush, [text]);
  return { at, read, quiet };
}
