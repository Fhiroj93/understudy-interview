"use client";

import { useEffect, useRef, useState } from "react";
import { aiWindow } from "@/components/coach/ai-store";
import { roleOf, type RoleId } from "@/data/roles";
import type { Level } from "@/data/types";
import { hand, loadBank, raise, view } from "@/lib/session/director";
import { minutesFor } from "@/lib/session/plan";
import { lastPlan } from "@/lib/session/store";
import type { Length, Manner, Mode, Plan, Round } from "@/lib/session/types";
import { useStore } from "@/lib/store/store";
import { CastList } from "./cast-list";
import { Pick } from "./pick";

const LEVEL: readonly { value: Level; text: string }[] = [
  { value: "fresher", text: "fresher" },
  { value: "junior", text: "junior" },
  { value: "mid", text: "mid-level" },
  { value: "senior", text: "senior" },
];
const MANNER: readonly { value: Manner; text: string }[] = [
  { value: "kind", text: "kind" },
  { value: "neutral", text: "neutral" },
  { value: "tough", text: "tough" },
];
const LENGTHS: readonly Length[] = ["short", "normal", "long"];

const roundsFor = (codes: boolean): { value: Round; text: string }[] => [
  { value: "mixed", text: "a bit of everything" },
  { value: "hr", text: "HR questions" },
  { value: "technical", text: codes ? "technical questions" : "job knowledge" },
  ...(codes ? [{ value: "coding" as const, text: "coding problems" }] : []),
];

const aboutMinutes = (minutes: number) => `about ${minutes < 20 ? minutes : Math.round(minutes / 5) * 5} minutes`;

/** The first screen: who you play tonight, painted on the curtain, and a slip of paper with the rest. */
export function Programme() {
  const plan = useStore(lastPlan);
  const { ready, trouble } = useStore(view);
  const [choosing, setChoosing] = useState(false);
  const [starting, setStarting] = useState<Mode | null>(null);
  const shown = useRef(plan.role);
  const role = roleOf(plan.role);
  const rounds = roundsFor(role.codes);
  const round = rounds.some((item) => item.value === plan.round) ? plan.round : "mixed";

  useEffect(() => {
    // The first name is already on the cloth. Only a new one runs in with the wind.
    if (shown.current === plan.role) return;
    shown.current = plan.role;
    hand.print(-60);
  }, [plan.role]);

  const change = (next: Partial<Plan>) => lastPlan.write({ ...lastPlan.read(), ...next });

  async function begin(mode: Mode) {
    setStarting(mode);
    await raise(mode);
    setStarting(null);
  }

  const door = { onPointerEnter: () => hand.peek(true), onPointerLeave: () => hand.peek(false), onFocus: () => (hand.peek(true), void loadBank().catch(() => {})), onBlur: () => hand.peek(false), disabled: !ready || !!starting };

  return (
    <div className="front programme" data-waiting={!ready || undefined}>
      <p className="before">
        <span data-print>Tonight the part of</span>
      </p>
      <h1 className="role-line">
        <button type="button" className="role" aria-haspopup="dialog" aria-label={`${role.name.join(" ")}. Change the part`} onClick={() => setChoosing(true)}>
          <span data-print>{role.name[0]}</span>
          <span data-print>{role.name[1]}</span>
          <span className="swap" aria-hidden>
            Change<span className="wide-only"> the part</span>
          </span>
        </button>
      </h1>
      <div className="foot">
        <div className="after">
          <p>
            <span data-print>is played by you.</span>
          </p>
          <p className="small" role="status" data-trouble={!!trouble || undefined}>
            {trouble ?? "The mock interview has a clock and gives you notes at the end. Practice has no clock and helps after every answer."}
          </p>
        </div>
        <form className="slip" onSubmit={(event) => event.preventDefault()}>
          <p className="wish">
            I am a <Pick label="Level" value={plan.level} options={LEVEL} onChange={(level) => change({ level })} /> and I have{" "}
            <Pick label="Length" value={plan.length} options={LENGTHS.map((length) => ({ value: length, text: aboutMinutes(minutesFor({ ...plan, round, length })) }))} onChange={(length) => change({ length })} />. Ask me{" "}
            <Pick label="Round" value={round} options={rounds} onChange={(value) => change({ round: value })} />. The interviewer is <Pick label="Interviewer" value={plan.manner} options={MANNER} onChange={(manner) => change({ manner })} />.
          </p>
          <div className="doors">
            <button type="submit" className="act" onClick={() => void begin("mock")} {...door}>
              Start the mock interview
            </button>
            <button type="button" className="plain" onClick={() => void begin("rehearse")} {...door}>
              Practise with notes
            </button>
            <button type="button" className="plain" onClick={() => aiWindow.write("resume")}>
              Use my résumé
            </button>
          </div>
        </form>
      </div>
      {choosing && (
        <CastList
          chosen={plan.role}
          onChoose={(id: RoleId) => change({ role: id })}
          onClose={() => setChoosing(false)}
        />
      )}
    </div>
  );
}
