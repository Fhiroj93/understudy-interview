"use client";

import { useEffect } from "react";
import { secondsFor } from "@/lib/session/plan";
import { act, current } from "@/lib/session/store";
import type { Session } from "@/lib/session/types";
import { Store, useStore } from "@/lib/store/store";

/** What the visitor did to the clock of one question. The next question starts with a fresh one. */
const changes = new Store({ show: "", at: -1, paused: false, extra: 0 });

export interface Clock {
  /** Seconds that are left. Below zero the time is over, but nothing is lost. */
  left: number;
  total: number;
  paused: boolean;
  addMinute: () => void;
  toggle: () => void;
}

/** Counts the time of one answer. A closed laptop or another tab does not count. */
export function useClock(session: Session | null, open: boolean): Clock {
  const change = useStore(changes);
  const at = session?.at ?? 0;
  const show = session?.id ?? "";
  const mine = change.show === show && change.at === at ? change : { show, at, paused: false, extra: 0 };
  const total = session ? secondsFor(session.scenes[at], session.plan.manner) + mine.extra : 1;
  const running = open && !!session && !mine.paused && !session.endedAt;

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const answer = current.read()?.answers[at];
      if (answer) act({ type: answer.type, change: { seconds: answer.seconds + Math.min(2, (now - last) / 1000) } });
      last = now;
    }, 1000);
    return () => clearInterval(timer);
  }, [running, at]);

  return {
    left: total - (session?.answers[at]?.seconds ?? 0),
    total,
    paused: mine.paused,
    addMinute: () => changes.write({ ...mine, extra: mine.extra + 60 }),
    toggle: () => changes.write({ ...mine, paused: !mine.paused }),
  };
}

export const asTime = (seconds: number) => `${Math.floor(Math.max(0, seconds) / 60)}:${String(Math.floor(Math.max(0, seconds) % 60)).padStart(2, "0")}`;
