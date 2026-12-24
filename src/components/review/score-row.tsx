import type { CSSProperties } from "react";

/** A score as a row of ten small bulbs. The number stands next to it, because nobody should have to count. */
export function ScoreRow({ name, value, why }: { name: string; value: number | null; why?: string }) {
  return (
    <div className="score">
      <dt>{name}</dt>
      {value === null ? (
        <dd>{why ?? "Not measured"}</dd>
      ) : (
        <dd>
          <span className="row" aria-hidden>
            {Array.from({ length: 10 }, (_, index) => (
              <i key={index} data-on={index < Math.round(value) || undefined} style={{ "--i": index } as CSSProperties} />
            ))}
          </span>
          <strong>{value} of 10</strong>
          {why && <span className="why">{why}</span>}
        </dd>
      )}
    </div>
  );
}
