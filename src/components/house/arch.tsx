"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { hand } from "@/lib/session/director";
import { useStore } from "@/lib/store/store";
import { Bulbs } from "./bulbs";

interface Props {
  /** What stands on the stage, behind the curtain. */
  children: ReactNode;
  /** What hangs in front of the closed curtain. */
  front: ReactNode;
  lit: number;
  ending: boolean;
  /** Where the light comes from and where it falls, in percent. */
  beam: { from: number; to: number };
}

/** The stage itself: frame, bulbs, light, set and curtain. */
export function Arch({ children, front, lit, ending, beam }: Props) {
  const opening = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const printed = useStore(hand.printed);

  useEffect(() => (opening.current && canvas.current ? hand.mount(opening.current, canvas.current) : undefined), []);

  return (
    <div className="house" id="stage">
      <div className="arch">
        <Bulbs lit={lit} ending={ending} />
        <div className="opening" ref={opening} data-printed={printed || undefined}>
          <div className="backdrop" aria-hidden>
            <div className="beam" style={{ "--from": `${beam.from}%`, "--to": `${beam.to}%` } as CSSProperties} />
            <div className="boards" />
          </div>
          {children}
          {!printed && front && <div className="plain-cloth" aria-hidden />}
          <canvas className="curtain" ref={canvas} aria-hidden />
          {front}
        </div>
      </div>
      <div className="lip" aria-hidden />
    </div>
  );
}
