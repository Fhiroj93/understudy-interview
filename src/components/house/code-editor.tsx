"use client";

import { useRef, useState, type KeyboardEvent } from "react";

interface Props {
  label: string;
  value: string;
  onChange: (next: string) => void;
  /** The number of the line, from 1, where something is wrong. */
  wrongLine: number | null;
  indent: string;
}

/** Types into the field the way a person does, so that undo keeps working. */
function typeIn(field: HTMLTextAreaElement, text: string) {
  // Old, but the only call that keeps the undo history. Where it is missing, the text is set directly.
  if (document.execCommand("insertText", false, text)) return;
  field.setRangeText(text, field.selectionStart, field.selectionEnd, "end");
  field.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * A text field for code, with line numbers and a Tab key that indents.
 * Nobody gets stuck in it: Escape and then Tab moves on, and so does Shift with Tab.
 */
export function CodeEditor({ label, value, onChange, wrongLine, indent }: Props) {
  const numbers = useRef<HTMLDivElement>(null);
  const [free, setFree] = useState(false);
  const count = value.split("\n").length;

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    const field = event.currentTarget;
    if (event.key === "Escape") return setFree(true);
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      const line = field.value.slice(field.value.lastIndexOf("\n", field.selectionStart - 1) + 1, field.selectionStart);
      const space = /^\s*/.exec(line)?.[0] ?? "";
      event.preventDefault();
      typeIn(field, `\n${space}${/[{([:]\s*$/.test(line) ? indent : ""}`);
      return;
    }
    if (event.key !== "Tab" || event.shiftKey || free || event.ctrlKey || event.altKey || event.metaKey) return setFree(false);
    event.preventDefault();
    typeIn(field, indent);
  }

  return (
    <div className="editor">
      <div className="editor-numbers" ref={numbers} aria-hidden>
        {Array.from({ length: count }, (_, index) => (
          <span key={index} data-wrong={index + 1 === wrongLine || undefined}>
            {index + 1}
          </span>
        ))}
      </div>
      <textarea
        aria-label={label}
        aria-describedby="editor-help"
        value={value}
        wrap="off"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => setFree(false)}
        onScroll={(event) => numbers.current && (numbers.current.style.transform = `translateY(${-event.currentTarget.scrollTop}px)`)}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
      />
      <p id="editor-help" className="editor-help">
        {free ? "Now press Tab to leave the code." : "Tab indents. Press Escape and then Tab to leave the code."}
      </p>
    </div>
  );
}
