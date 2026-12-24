import { POINTS, ROWS, type Blade, type FoldLook, type Half } from "./folds";
import { fringe } from "./fringe";
import type { Word } from "./print";
import { archAt } from "./ring";

/**
 * The curtain as it hangs closed and still, with its words. It is painted once, like paper that is cut:
 * four flat tones with sharp edges and no blur. While the curtain moves, only slices of this picture move.
 */

export interface Tones {
  light: string;
  middle: string;
  dark: string;
  deep: string;
  fringe: string;
}

export interface Hanging {
  width: number;
  /** Where the hem hangs. */
  hem: number;
  rise: number;
  /** Pixels of the screen for one pixel of the page. */
  scale: number;
  halves: readonly Half[];
}

type Pen = CanvasRenderingContext2D;
type Still = HTMLCanvasElement | ImageBitmap;

/** Gathered cloth has a picture of its own with deeper folds. It is only this part as wide, so nothing flickers when it is squeezed. */
export const NARROW = 0.25;

const left = new Float32Array(POINTS);
const right = new Float32Array(POINTS);

/** Adds one side of a shape. Points in the middle are only touched by the curve, which makes it smooth. */
function side(pen: Pen, xs: Float32Array, row: number, from: number, down: boolean) {
  const start = down ? from : ROWS;
  const end = down ? ROWS : from;
  const step = down ? 1 : -1;
  if (down) pen.moveTo(xs[start], start * row);
  else pen.lineTo(xs[start], start * row);
  for (let i = start + step; i !== end; i += step) pen.quadraticCurveTo(xs[i], i * row, (xs[i] + xs[i + step]) / 2, (i + step / 2) * row);
  pen.lineTo(xs[end], end * row);
}

/** Fills one kind of blade for all folds. */
function blades(pen: Pen, { hem, halves }: Hanging, colour: string, alpha: number, shape: (look: FoldLook) => Blade) {
  const row = hem / ROWS;
  pen.fillStyle = colour;
  pen.globalAlpha = alpha;
  pen.beginPath();
  for (const { cloth, looks, home } of halves) {
    for (let fold = 0; fold < cloth.folds; fold++) {
      const { at, half, from } = shape(looks[fold]);
      for (let i = from; i < POINTS; i++) {
        const a = home[fold * POINTS + i];
        const wide = home[(fold + 1) * POINTS + i] - a;
        const size = half * Math.sin((Math.min(1, (i - from) / 12) * Math.PI) / 2);
        left[i] = a + wide * (at - size);
        right[i] = a + wide * (at + size);
      }
      side(pen, left, row, from, true);
      side(pen, right, row, from, false);
      pen.closePath();
    }
  }
  pen.fill();
  pen.globalAlpha = 1;
}

function paintCloth(pen: Pen, hanging: Hanging, words: readonly Word[], tones: Tones, gathered: boolean) {
  const [shades, lights, creases] = gathered ? [1.4, 0.6, 1.55] : [1, 1, 1];
  pen.fillStyle = tones.middle;
  pen.fillRect(0, 0, hanging.width, hanging.hem + 1);
  blades(pen, hanging, tones.dark, 1, ({ shade }) => ({ ...shade, half: shade.half * shades }));
  blades(pen, hanging, tones.light, 1, ({ light }) => ({ ...light, half: light.half * lights }));
  blades(pen, hanging, tones.deep, 1, ({ crease }) => ({ at: 0, half: crease * creases, from: 0 }));
  if (!words.length) return;
  for (const { text, font, spacing, colour, x, y } of words) {
    pen.font = font;
    if ("letterSpacing" in pen) pen.letterSpacing = spacing;
    pen.fillStyle = colour;
    pen.fillText(text, x, y);
  }
  // The folds run on over the words, only softer, so the words stay easy to read.
  blades(pen, hanging, tones.dark, 0.16, ({ shade }) => shade);
  blades(pen, hanging, tones.deep, 0.34, ({ crease }) => ({ at: 0, half: crease * 0.8, from: 0 }));
}

const swagsFor = (width: number) => {
  const count = Math.max(3, Math.round(width / 168) | 1);
  const wide = width / count;
  return { count, wide, deep: Math.min(46, wide * (width < 700 ? 0.27 : 0.34)) };
};

/** The short curtain above, in swags that follow the arch. It never moves. */
function paintValance(pen: Pen, { width, rise }: Hanging, tones: Tones) {
  const { count, wide, deep } = swagsFor(width);
  /** Between two lines: `thick` is the height of the band, and without it the swag reaches up to the frame. */
  const band = (colour: string, shift: number, sag: number, thick: number) => {
    pen.fillStyle = colour;
    pen.beginPath();
    for (let i = 0; i < count; i++) {
      const [a, b] = [i * wide, (i + 1) * wide];
      const [ya, yb] = [archAt(a, width, rise) + deep * shift, archAt(b, width, rise) + deep * shift];
      const low = archAt((a + b) / 2, width, rise) + deep * (shift + sag);
      pen.moveTo(a, ya);
      pen.quadraticCurveTo((a + b) / 2, low, b, yb);
      if (thick) pen.quadraticCurveTo((a + b) / 2, low - deep * thick * 2, a, ya);
      else {
        pen.lineTo(b, yb - 300);
        pen.lineTo(a, ya - 300);
      }
      pen.closePath();
    }
    pen.fill();
  };
  // Its shadow falls on the cloth behind.
  pen.globalAlpha = 0.55;
  band(tones.deep, 0.75, 2, 0);
  pen.globalAlpha = 1;
  band(tones.middle, 0.45, 2, 0);
  band(tones.dark, 0.3, 1.75, 0.16);
  band(tones.deep, 0.02, 1.75, 0.2);
  band(tones.light, -0.2, 1.75, 0.12);
  const bows = Array.from({ length: count }, (_, i) => {
    const [a, b] = [i * wide, (i + 1) * wide];
    return [a, archAt(a, width, rise) + deep * 0.45, archAt((a + b) / 2, width, rise) + deep * 2.45, b, archAt(b, width, rise) + deep * 0.45];
  });
  fringe(pen, tones.fringe, Math.max(5, deep * 0.2), bows.flat());
}

/** A finished picture is much cheaper to draw hundreds of times than a canvas, which could still change. */
function finished(canvas: HTMLCanvasElement): Still {
  if (typeof OffscreenCanvas === "undefined") return canvas;
  const copy = new OffscreenCanvas(canvas.width, canvas.height);
  const pen = copy.getContext("2d");
  if (!pen) return canvas;
  pen.drawImage(canvas, 0, 0);
  return copy.transferToImageBitmap();
}

export class Picture {
  private readonly made = new Map<string, Still>();

  constructor(
    private readonly hanging: Hanging,
    private readonly words: readonly Word[],
    readonly tones: Tones,
  ) {}

  /** Each part is painted when it is needed for the first time. An open curtain never needs the wide one. */
  get(part: "wide" | "narrow" | "valance"): Still {
    const ready = this.made.get(part);
    if (ready) return ready;
    const { width, hem, rise, scale } = this.hanging;
    const across = part === "narrow" ? scale * NARROW : scale;
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(width * across);
    canvas.height = Math.ceil((part === "valance" ? rise + swagsFor(width).deep * 2 + 24 : hem) * scale);
    const pen = canvas.getContext("2d");
    if (pen) {
      pen.scale(across, scale);
      if (part === "valance") paintValance(pen, this.hanging, this.tones);
      else paintCloth(pen, this.hanging, this.words, this.tones, part === "narrow");
    }
    const still = finished(canvas);
    this.made.set(part, still);
    return still;
  }

  /** Gives the memory back at once. These pictures are large. */
  close() {
    for (const still of this.made.values()) if ("close" in still) still.close();
    this.made.clear();
  }
}
