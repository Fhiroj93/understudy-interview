import { pieces, type Mark, type MarkKind } from "@/lib/review";

/** When a word has two marks, the one that helps most is shown. */
const ORDER: readonly MarkKind[] = ["filler", "hedge", "point", "number", "part"];

/** The visitor's own words, with the marks that the rules made. Always plain text, never HTML. */
export function Marked({ text, marks, only }: { text: string; marks: readonly Mark[]; only?: readonly MarkKind[] }) {
  const shown = only ? marks.filter((mark) => only.includes(mark.kind)) : marks.filter((mark) => mark.kind !== "part");
  return pieces(text, shown).map((piece, index) => {
    const kind = ORDER.find((name) => piece.kinds.includes(name));
    return kind ? (
      <mark key={index} data-kind={kind}>
        {piece.text}
      </mark>
    ) : (
      <span key={index}>{piece.text}</span>
    );
  });
}
