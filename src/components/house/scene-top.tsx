"use client";

import { TOPICS } from "@/data/topics";
import { finish } from "@/lib/session/director";
import type { Session } from "@/lib/session/types";
import { asTime, type Clock } from "./use-clock";

/** The line above every question: where you are, how much time is left, and the way out. */
export function SceneTop({ session, clock }: { session: Session; clock: Clock }) {
  const scene = session.scenes[session.at];
  const timed = session.mode === "mock";
  const over = clock.left <= 0;
  return (
    <div className="scene-top">
      <p>
        {session.at + 1} of {session.scenes.length}. {scene.type === "talk" && scene.followUp ? "One more thing about your answer" : TOPICS[scene.topic].name}
      </p>
      <div className="scene-tools">
        {timed && (
          <>
            <p className="time" role="timer" aria-label={over ? "Time is over" : `${asTime(clock.left)} left`} data-over={over || undefined}>
              {over ? "Time is over. Finish your thought." : clock.paused ? `${asTime(clock.left)}, paused` : asTime(clock.left)}
            </p>
            <button type="button" className={over ? "plain" : "plain wide-only"} onClick={clock.addMinute}>
              Add a minute
            </button>
            {!over && (
              <button type="button" className="plain" onClick={clock.toggle}>
                {clock.paused ? "Go on" : "Pause"}
              </button>
            )}
          </>
        )}
        <button type="button" className="plain" onClick={() => void finish()}>
          End here
        </button>
      </div>
    </div>
  );
}
