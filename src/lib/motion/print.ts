/**
 * The words on the curtain. They are ordinary text in the page, so they can be read aloud, selected and found.
 * This reads what they say and where they stand, and the picture of the cloth gets the same words in the same place.
 */
export interface Word {
  text: string;
  font: string;
  spacing: string;
  colour: string;
  x: number;
  y: number;
}

export function readWords(root: HTMLElement, elements: Iterable<HTMLElement>): Word[] {
  const pen = document.createElement("canvas").getContext("2d");
  if (!pen) return [];
  const origin = root.getBoundingClientRect();
  const words: Word[] = [];
  for (const element of elements) {
    const text = element.textContent?.trim();
    const box = element.getBoundingClientRect();
    if (!text || !box.width) continue;
    const style = getComputedStyle(element);
    const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    pen.font = font;
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = pen.measureText(text);
    words.push({
      text,
      font,
      spacing: style.letterSpacing === "normal" ? "0px" : style.letterSpacing,
      colour: style.getPropertyValue("--print") || "#ffe2a8",
      x: box.left - origin.left,
      y: box.top - origin.top + (box.height - up - down) / 2 + up,
    });
  }
  return words;
}
