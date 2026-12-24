"use client";

import { useEffect, useRef, useState } from "react";
import { useAiSession } from "@/lib/ai/session";
import { asFollowUp } from "@/lib/session/plan";
import { act } from "@/lib/session/store";
import type { Session, TalkAnswer, TalkScene } from "@/lib/session/types";

/** Nobody wants to wait long for the next question. After this, the written one is used. */
const PATIENCE_MS = 12_000;

/** When an AI is connected, it listens to the answer and asks what a person would ask next. */
export function useAskNext(session: Session, scene: TalkScene, answer: TalkAnswer) {
  const ai = useAiSession();
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  /** True when a question was added. */
  async function ask(): Promise<boolean> {
    if (!ai || scene.followUp || busy || answer.text.trim().split(/\s+/).length < 8) return false;
    const controller = new AbortController();
    request.current = controller;
    const timer = setTimeout(() => controller.abort(), PATIENCE_MS);
    setBusy(true);
    try {
      const { askNext } = await import("@/lib/coach/ask");
      const next = await askNext(ai, { plan: session.plan, question: scene.question, answer: answer.text }, { signal: controller.signal });
      act({ type: "insert", scene: { ...scene, followUp: true, question: asFollowUp(scene.question, next) } });
      return true;
    } catch {
      // A practice interview goes on without the AI. The review page explains problems with the key.
      return false;
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  }
  return { busy, ask, stop: () => request.current?.abort() };
}
