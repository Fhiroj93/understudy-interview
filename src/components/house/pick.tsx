"use client";

import { hand } from "@/lib/session/director";

interface Props<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; text: string }[];
  onChange: (value: T) => void;
}

/** A choice inside a sentence. It is a real select, so phones and screen readers treat it like any other. */
export function Pick<T extends string>({ label, value, options, onChange }: Props<T>) {
  return (
    <span className="pick">
      <span aria-hidden>{options.find((option) => option.value === value)?.text}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => {
          hand.gust(event.target, 0.5);
          onChange(event.target.value as T);
        }}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.text}
          </option>
        ))}
      </select>
    </span>
  );
}
