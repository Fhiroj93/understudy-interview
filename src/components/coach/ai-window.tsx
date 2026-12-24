"use client";

import { useEffect, useRef } from "react";
import { useAiConnect, useAiSession } from "@/lib/ai/session";
import { useStore } from "@/lib/store/store";
import { AiConnect } from "./ai-connect";
import { aiWindow } from "./ai-store";
import { ResumeForm } from "./resume-form";

/** The button in the header. It shows if an AI is connected. */
export function AiButton() {
  const ai = useAiSession();
  const open = useStore(aiWindow);
  return (
    <>
      <button type="button" className="ai-button" aria-haspopup="dialog" onClick={() => aiWindow.write("connect")}>
        {ai ? "AI is on" : "Add an AI"}
      </button>
      {open && <AiWindow wanted={open} />}
    </>
  );
}

function AiWindow({ wanted }: { wanted: "connect" | "resume" }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const connect = useAiConnect();
  const close = () => dialog.current?.close();
  useEffect(() => dialog.current?.showModal(), []);
  const resume = wanted === "resume";

  return (
    <dialog className="paper-window" ref={dialog} onClose={() => aiWindow.write(null)} aria-labelledby="ai-title">
      <div>
        <button type="button" className="plain window-close" onClick={close}>
          Close
        </button>
        <h2 id="ai-title">{resume ? "Questions about your résumé" : "Bring your own AI"}</h2>
        {!connect.session && (
          <p>
            {resume ? "An AI has to read your résumé for this, so it needs your own key." : "Everything here works without it. With your own key, the interviewer asks real follow-up questions, your answers get a second opinion, and you can be asked about your résumé."} Google gives you a key for free.
          </p>
        )}
        {resume && connect.session ? <ResumeForm ai={connect.session} onStart={close} /> : <AiConnect connect={connect} onConnected={() => !resume && close()} />}
      </div>
    </dialog>
  );
}
