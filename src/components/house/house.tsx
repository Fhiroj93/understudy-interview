"use client";

import { useEffect, type ReactNode } from "react";
import { ActTitle, Verdict } from "@/components/review/verdict";
import { ReviewPage } from "@/components/review/review-page";
import { view } from "@/lib/session/director";
import { current } from "@/lib/session/store";
import type { Session } from "@/lib/session/types";
import { useStore } from "@/lib/store/store";
import { Arch } from "./arch";
import { Programme } from "./programme";
import { SceneCode } from "./scene-code";
import { SceneTalk } from "./scene-talk";
import { useClock, type Clock } from "./use-clock";

const EMPTY_STAGE = { from: 50, to: 50 };
/** The light comes from another side for every question. */
const BEAMS = [
  { from: 24, to: 40 },
  { from: 78, to: 60 },
  { from: 42, to: 34 },
  { from: 88, to: 66 },
];

/** The whole theatre: programme, rehearsal and review happen on one stage, and the stage itself never goes away. */
export function House({ children }: { children: ReactNode }) {
  const session = useStore(current);
  const { front, ready } = useStore(view);
  const playing = session && !session.endedAt ? session : null;
  const clock = useClock(playing, !front);
  const timed = playing?.mode === "mock";

  useEffect(() => {
    // A running interview should not disappear because of one wrong click.
    if (!timed) return;
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", ask);
    return () => removeEventListener("beforeunload", ask);
  }, [timed]);

  let hanging: ReactNode = null;
  if (front?.kind === "programme") hanging = <Programme />;
  if (front?.kind === "act") hanging = <ActTitle act={front.act} number={front.number} count={front.count} />;
  if (front?.kind === "verdict" && session) hanging = <Verdict session={session} ready={ready} />;

  return (
    <>
      {playing && !front && <h1 className="sr-only">{timed ? "Mock interview" : "Practice"}</h1>}
      <Arch
        lit={timed ? Math.max(0, Math.min(1, clock.left / clock.total)) : 1}
        ending={timed && !clock.paused && clock.left > 0 && clock.left <= 10}
        beam={playing ? BEAMS[playing.at % BEAMS.length] : EMPTY_STAGE}
        front={hanging}
      >
        {playing && <Scenery key={`${playing.id}-${playing.at}`} session={playing} clock={clock} open={!front} />}
      </Arch>
      {session?.endedAt && front?.kind === "verdict" && ready ? <ReviewPage session={session} /> : front?.kind === "programme" && children}
    </>
  );
}

function Scenery({ session, clock, open }: { session: Session; clock: Clock; open: boolean }) {
  const scene = session.scenes[session.at];
  const answer = session.answers[session.at];
  if (scene.type === "talk" && answer?.type === "talk") return <SceneTalk session={session} scene={scene} answer={answer} clock={clock} open={open} />;
  if (scene.type === "code" && answer?.type === "code") return <SceneCode session={session} scene={scene} answer={answer} clock={clock} />;
  return null;
}
