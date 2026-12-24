"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { ring } from "@/lib/motion/ring";
import { hand } from "@/lib/session/director";
import { useStore } from "@/lib/store/store";

interface Props {
  /** The part of the bulbs that is on, from 0 to 1. They are the clock. */
  lit: number;
  /** The last seconds. */
  ending: boolean;
}

/** The bulbs around the stage. They come on when the page opens, and they go out one by one while time runs. */
export function Bulbs({ lit, ending }: Props) {
  const frame = useStore(hand.frame);
  const wide = frame.width > 700;
  const [warming, setWarming] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setWarming(false), 2600);
    return () => clearTimeout(timer);
  }, []);
  const places = useMemo(() => ring(frame, wide ? 61 : 37), [frame, wide]);
  if (!places.length) return null;
  const on = Math.ceil(places.length * lit);
  const size = wide ? 11.5 : 7;
  return (
    <svg className="bulbs" data-warming={warming || undefined} aria-hidden>
      {places.map(({ x, y }, index) => (
        <g key={index} data-lit={index < on || undefined} data-last={(ending && index < on) || undefined} style={{ "--i": index } as CSSProperties}>
          <circle className="halo" cx={x} cy={y} r={size * 1.42} />
          <circle className="glass" cx={x} cy={y} r={size} />
        </g>
      ))}
    </svg>
  );
}
