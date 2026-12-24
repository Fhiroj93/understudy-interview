import { POINTS, ROWS, type Half } from "./folds";
import { fringe } from "./fringe";
import { NARROW, type Hanging, type Picture } from "./picture";

/**
 * Hangs the picture of the closed curtain on the moving cloth. Every fold is one slice of the picture while it is straight.
 * Where it bends, the slice is cut in two again and again, until each piece lies where the cloth is.
 */

/** A fold that is squeezed more than this shows the picture with the deeper folds. */
const GATHERED = 0.5;

interface Strip {
  half: Half;
  /** Where the points of its left and its right edge start. */
  a: number;
  b: number;
  row: number;
  scale: number;
  picture: Picture;
  narrow: boolean;
  /** How far a slice may miss the cloth before it is cut, in pixels. */
  close: number;
}

/** Decided for the whole fold, because a change half-way down would show as a line across the cloth. */
function isGathered({ live, home }: Half, a: number, b: number) {
  let now = 0;
  let closed = 0;
  for (let row = 0; row <= ROWS; row += ROWS / 4) {
    now += live[b + row] - live[a + row];
    closed += home[b + row] - home[a + row];
  }
  return now < closed * GATHERED;
}

function cut(pen: CanvasRenderingContext2D, strip: Strip, from: number, to: number) {
  const { a, b, row, scale, picture, narrow, close } = strip;
  const { live, home } = strip.half;
  const stretch = (live[b + from] - live[a + from] + live[b + to] - live[a + to]) / (home[b + from] - home[a + from] + home[b + to] - home[a + to]);
  if (!(stretch > 0.005)) return;
  const shift = (live[a + from] + live[b + from] - stretch * (home[a + from] + home[b + from])) / 2;
  const slant = ((live[a + to] + live[b + to] - stretch * (home[a + to] + home[b + to])) / 2 - shift) / (to - from);
  let miss = 0;
  for (let i = from; i <= to; i++) {
    const at = shift + slant * (i - from);
    miss = Math.max(miss, Math.abs(live[a + i] - stretch * home[a + i] - at), Math.abs(live[b + i] - stretch * home[b + i] - at));
  }
  if (miss > close && to - from > 1) {
    const middle = (from + to) >> 1;
    cut(pen, strip, from, middle);
    cut(pen, strip, middle, to);
    return;
  }
  const across = narrow ? scale * NARROW : scale;
  // Neighbours overlap a little, so that no gap shows between them.
  const spare = (miss + 0.7) / stretch;
  const left = Math.min(home[a + from], home[a + to]) - spare;
  const wide = Math.max(home[b + from], home[b + to]) + spare - left;
  const top = from * row;
  const tall = (to - from) * row + 1.1;
  const lean = slant / row;
  pen.setTransform(scale * stretch, 0, scale * lean, scale, scale * (shift - lean * top), 0);
  pen.drawImage(picture.get(narrow ? "narrow" : "wide"), left * across, top * scale, wide * across, tall * scale, left, top, wide, tall);
}

const bows: number[] = [];

/** The lower edge: every fold bulges towards the front, so the hem is a row of shallow bows. */
function paintHem(pen: CanvasRenderingContext2D, { hem, width }: Hanging, { cloth, live }: Half, { tones }: Picture) {
  bows.length = 0;
  pen.fillStyle = tones.middle;
  pen.beginPath();
  pen.moveTo(live[ROWS], hem - 1);
  for (let fold = 0; fold < cloth.folds; fold++) {
    const x = live[fold * POINTS + ROWS];
    const next = live[(fold + 1) * POINTS + ROWS];
    const low = hem + Math.min(13, Math.abs(next - x) * 0.42);
    pen.quadraticCurveTo((x + next) / 2, low, next, hem);
    bows.push(x, hem, low, next, hem);
  }
  pen.lineTo(live[cloth.folds * POINTS + ROWS], hem - 1);
  pen.fill();
  fringe(pen, tones.fringe, Math.max(6, Math.min(11, width / 110)), bows);
}

/** New words run in from one side, and the folds they have not reached yet still show the old picture. */
export interface Sweep {
  old: Picture;
  from: number;
  front: number;
}

/** `haste` goes from 0 to 1. Nobody can follow a pixel on fast cloth, and longer slices leave the time that a smooth motion needs. */
export function paint(pen: CanvasRenderingContext2D, hanging: Hanging, picture: Picture, sweep: Sweep | null, haste: number) {
  const { hem, scale, halves } = hanging;
  for (const half of halves) {
    const { cloth, home, mirrored } = half;
    const strip: Strip = { half, a: 0, b: 0, row: hem / ROWS, scale, picture, narrow: false, close: 0.35 + haste * 0.9 };
    for (let fold = 0; fold < cloth.folds; fold++) {
      strip.a = (mirrored ? fold + 1 : fold) * POINTS;
      strip.b = (mirrored ? fold : fold + 1) * POINTS;
      if (sweep) strip.picture = Math.abs((home[strip.a] + home[strip.b]) / 2 - sweep.from) < sweep.front ? picture : sweep.old;
      strip.narrow = isGathered(half, strip.a, strip.b);
      cut(pen, strip, 0, ROWS);
    }
  }
  pen.setTransform(scale, 0, 0, scale, 0, 0);
  for (const half of halves) paintHem(pen, hanging, half, picture);
  const valance = picture.get("valance");
  pen.drawImage(valance, 0, 0, valance.width / scale, valance.height / scale);
}
