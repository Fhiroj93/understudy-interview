"use client";

import { useTheme } from "@/lib/theme";

/** The lever on the wall that dims the house lights. The colours are registered in CSS, so the room fades by itself. */
export function Dimmer() {
  const { theme, setTheme } = useTheme();
  const bright = theme === "light";
  return (
    <button type="button" className="dimmer" role="switch" aria-checked={bright} aria-label="House lights" title={bright ? "Dim the house lights" : "Turn the house lights on"} onClick={() => void setTheme(bright ? "dark" : "light")}>
      <span className="wide-only" aria-hidden>
        Lights
      </span>
      <svg viewBox="0 0 22 36" aria-hidden>
        <path d="M1.5 1.5h19v33h-19z" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M11 6v24" stroke="currentColor" strokeWidth="2" />
        <path className="handle" d="M4.5 5h13v9h-13z" fill="currentColor" />
      </svg>
    </button>
  );
}
