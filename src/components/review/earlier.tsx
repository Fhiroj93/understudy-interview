"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { roleName } from "@/data/roles";
import { TOPICS, type TopicId } from "@/data/topics";
import { LEVELS } from "@/data/types";
import { practiseWeak } from "@/lib/session/director";
import { isWeak, stillOpen, summarise, topicsOf } from "@/lib/session/results";
import { forgetEverything, past } from "@/lib/session/store";
import { useStore } from "@/lib/store/store";
import { Answers, Scores } from "./session-notes";
import { ScoreRow } from "./score-row";

/** All rehearsals of this browser: first what is still weak, then every review. */
export function Earlier() {
  const sessions = useStore(past);
  const topics = useMemo(() => topicsOf(sessions), [sessions]);
  const [sure, setSure] = useState(false);
  const router = useRouter();
  const weak = topics.filter(isWeak);

  async function practise(topic: TopicId) {
    await practiseWeak([topic]);
    router.push("/");
  }

  if (!sessions.length) {
    return (
      <div className="empty">
        <p className="lead">Nothing here yet. After your first rehearsal you find the notes here, and the topics that still need work.</p>
        <Link className="act" href="/">
          Go to the stage
        </Link>
      </div>
    );
  }

  return (
    <>
      <section className="topics">
        <h2>{weak.length ? "Topics that need work" : "No weak topics right now"}</h2>
        <p>{weak.length ? "The weakest first. A topic moves up when you answer its questions better." : "You covered most of what they listen for. Try a harder level or a tougher interviewer."}</p>
        <ul>
          {topics.map((result) => (
            <li key={result.topic} data-weak={isWeak(result) || undefined}>
              <dl>
                <ScoreRow name={TOPICS[result.topic].name} value={result.score} why={stillOpen(result, 2)} />
              </dl>
              {result.topic !== "resume" && (
                <button type="button" className={isWeak(result) ? "act" : "plain"} onClick={() => void practise(result.topic)}>
                  Practise this
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className="shows">
        <h2>Every rehearsal so far</h2>
        <ol>
          {sessions.map((session) => (
            <li key={session.id}>
              <details>
                <summary>
                  <span>{summarise(session).headline}</span>
                  <small>
                    {new Date(session.startedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}, {roleName(session.plan.role)}, {LEVELS[session.plan.level].name.toLowerCase()}
                  </small>
                </summary>
                <Scores session={session} />
                <Answers session={session} live={false} />
              </details>
            </li>
          ))}
        </ol>
        <p>These notes are only in this browser. Nobody else can see them.</p>
        {sure ? (
          <p>
            <button type="button" className="act" onClick={forgetEverything}>
              Yes, delete all {sessions.length}
            </button>{" "}
            <button type="button" className="plain" onClick={() => setSure(false)}>
              Keep them
            </button>
          </p>
        ) : (
          <button type="button" className="plain" onClick={() => setSure(true)}>
            Delete everything
          </button>
        )}
      </section>
    </>
  );
}
