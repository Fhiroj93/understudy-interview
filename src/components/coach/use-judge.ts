"use client";

import { useEffect, useRef, useState } from "react";
import { useAiSession } from "@/lib/ai/session";
import { toAiError } from "@/lib/ai/types";
import { act } from "@/lib/session/store";
import type { Plan, TalkAnswer, TalkScene } from "@/lib/session/types";
import { aiWindow } from "./ai-store";

export interface Judged {
  scene: TalkScene;
  answer: TalkAnswer;
  index: number;
}
type Work = { state: "idle" } | { state: "busy"; done: number; of: number; length: number } | { state: "failed"; message: string };

/** Asks the connected AI about one answer or about several, one after the other. What has arrived stays when it is stopped. */
export function useJudge(plan: Plan) {
  const ai = useAiSession();
  const [work, setWork] = useState<Work>({ state: "idle" });
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function judgeAll(items: readonly Judged[]) {
    if (!ai) return aiWindow.write("connect");
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    try {
      const { judge } = await import("@/lib/coach/ask");
      for (const [done, { scene, answer, index }] of items.entries()) {
        const tell = (length: number) => !controller.signal.aborted && setWork({ state: "busy", done, of: items.length, length });
        tell(0);
        const notes = await judge(ai, { plan, question: scene.question, answer: answer.text }, { signal: controller.signal, onProgress: tell });
        if (controller.signal.aborted) return;
        act({ type: "later", index, change: { ai: notes } });
      }
      setWork({ state: "idle" });
    } catch (caught) {
      const error = toAiError(caught);
      if (request.current === controller) setWork(error.kind === "cancelled" ? { state: "idle" } : { state: "failed", message: error.message });
    }
  }

  return {
    connected: !!ai,
    work,
    judge: (items: readonly Judged[]) => void judgeAll(items),
    stop: () => {
      request.current?.abort();
      setWork({ state: "idle" });
    },
  };
}

/** What is happening, in a sentence. */
export function progress(work: Work): string {
  if (work.state === "failed") return `${work.message} Your answer has not changed.`;
  if (work.state !== "busy") return "";
  const which = work.of > 1 ? `Answer ${work.done + 1} of ${work.of}. ` : "";
  return which + (work.length ? `${work.length.toLocaleString("en")} characters of notes so far.` : "The AI is reading.");
}
