"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { AiConfig } from "@/lib/ai/types";
import { toAiError } from "@/lib/ai/types";
import { raiseWith } from "@/lib/session/director";
import { countScenes } from "@/lib/session/plan";
import { lastPlan } from "@/lib/session/store";
import type { Mode, Scene } from "@/lib/session/types";
import { providerName } from "./ai-store";

const FEWEST_WORDS = 25;

type Work = { state: "idle" } | { state: "busy"; length: number } | { state: "failed"; message: string };

/** Questions about the visitor's own résumé, and about a job advert if there is one. */
export function ResumeForm({ ai, onStart }: { ai: AiConfig; onStart: () => void }) {
  const id = useId();
  const [text, setText] = useState("");
  const [advert, setAdvert] = useState("");
  const [file, setFile] = useState("");
  const [work, setWork] = useState<Work>({ state: "idle" });
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const provider = providerName(ai);
  const plan = { ...lastPlan.read(), round: "technical" as const };
  const count = countScenes(plan);

  async function open(chosen: File | undefined) {
    if (!chosen) return;
    setFile(chosen.name);
    try {
      const { readDocument } = await import("@/lib/documents/read-document");
      const document = await readDocument(chosen);
      if (document.text.split(/\s+/).length < FEWEST_WORDS) throw new Error("There is almost no text in this file. If it is a scan, please paste the text.");
      setText(document.text);
      setWork({ state: "idle" });
    } catch (error) {
      setFile("");
      setWork({ state: "failed", message: error instanceof Error ? error.message : "This file could not be opened. Please paste the text." });
    }
  }

  async function write(mode: Mode) {
    if (text.trim().split(/\s+/).length < FEWEST_WORDS) return setWork({ state: "failed", message: "Please add your résumé first. A few lines about your projects are enough." });
    const controller = new AbortController();
    request.current = controller;
    setWork({ state: "busy", length: 0 });
    try {
      const [{ fromResume }, { withoutContact }, { readPlainText }] = await Promise.all([import("@/lib/coach/ask"), import("@/lib/coach/resume"), import("@/lib/documents/read-document")]);
      const questions = await fromResume(ai, { plan, resume: withoutContact(readPlainText(text)), advert, count }, { signal: controller.signal, onProgress: (length) => setWork({ state: "busy", length }) });
      onStart();
      await raiseWith(questions.map((question): Scene => ({ type: "talk", act: "technical", topic: "resume", question })), mode);
    } catch (caught) {
      const error = toAiError(caught);
      setWork(error.kind === "cancelled" ? { state: "idle" } : { state: "failed", message: `${error.message} Your text is still here.` });
    }
  }

  return (
    <div className="ai-form">
      <label htmlFor={`${id}-file`}>Your résumé: PDF, Word or text</label>
      <input id={`${id}-file`} type="file" accept=".pdf,.docx,.txt,.md" onChange={(event) => void open(event.target.files?.[0])} />
      <label htmlFor={`${id}-text`}>{file ? `The text of ${file}` : "Or paste it here"}</label>
      <textarea id={`${id}-text`} rows={6} value={text} onChange={(event) => setText(event.target.value)} />
      <label htmlFor={`${id}-advert`}>The job advert, if you have one</label>
      <textarea id={`${id}-advert`} rows={3} value={advert} onChange={(event) => setAdvert(event.target.value)} />
      <p className="aside">
        This text goes from your browser straight to {provider}. I look for your name, phone number and address and leave them out.
      </p>
      <p role="status">{work.state === "failed" ? work.message : work.state === "busy" ? (work.length ? `Writing. ${work.length.toLocaleString("en")} characters so far.` : "The AI is reading.") : ""}</p>
      <div className="doors">
        {work.state === "busy" ? (
          <button type="button" className="plain" onClick={() => request.current?.abort()}>
            Stop
          </button>
        ) : (
          <>
            <button type="button" className="act" onClick={() => void write("mock")}>
              Ask me {count} questions
            </button>
            <button type="button" className="plain" onClick={() => void write("rehearse")}>
              Practise them with notes
            </button>
          </>
        )}
      </div>
    </div>
  );
}
