import { NODES, type ClothHalf, type Random } from "./cloth";

/** The physics knows 13 points on a strand. For the picture we put one more between them, so long lines bend and do not break. */
export const ROWS = (NODES - 1) * 2;
export const POINTS = ROWS + 1;

/** A long shape that starts as a point near the rail and gets wider on its way down. */
export interface Blade {
  /** The middle of the blade and half its width, as parts of the fold. */
  at: number;
  half: number;
  /** The row where it starts. */
  from: number;
}

/** Every fold gets a dark blade, a light blade and a crease. Their widths differ, so nothing looks like stripes. */
export interface FoldLook {
  shade: Blade;
  light: Blade;
  crease: number;
  /** How much the fold leans at the hem. */
  lean: number;
}

const between = (random: Random, low: number, high: number) => low + random() * (high - low);

export const looksFor = (folds: number, random: Random): FoldLook[] =>
  Array.from({ length: folds + 1 }, () => ({
    shade: { at: between(random, 0.17, 0.27), half: between(random, 0.1, 0.19), from: 2 * Math.floor(between(random, 0, 4)) },
    light: { at: between(random, 0.6, 0.76), half: between(random, 0.05, 0.13), from: 2 * Math.floor(between(random, 1, 6)) },
    crease: between(random, 0.05, 0.11),
    lean: between(random, -0.22, 0.22),
  }));

/** One half of the curtain with its picture. The right half is the left one in a mirror. */
export interface Half {
  cloth: ClothHalf;
  looks: readonly FoldLook[];
  mirrored: boolean;
  /** Where every point of every strand is on the page: now, and when the curtain hangs closed and still. */
  live: Float32Array;
  home: Float32Array;
}

/** The lean of a fold grows on its way down. It belongs to the picture, the physics knows nothing about it. */
const LEAN = Float32Array.from({ length: POINTS }, (_, row) => (row / ROWS) ** 1.7);
let straight = new Float32Array(0);

/** Works out where the cloth is on the page at this moment. */
export function place({ cloth, looks, mirrored, live }: Half, width: number) {
  const { folds, x } = cloth;
  if (straight.length < live.length) straight = new Float32Array(live.length);
  for (let strand = 0; strand <= folds; strand++) {
    const from = strand * NODES;
    const to = strand * POINTS;
    for (let i = 0; i < NODES; i++) straight[to + i * 2] = x[from + i];
    for (let i = 0; i < NODES - 1; i++) {
      const before = x[from + Math.max(0, i - 1)];
      const after = x[from + Math.min(NODES - 1, i + 2)];
      straight[to + i * 2 + 1] = (9 * (x[from + i] + x[from + i + 1]) - before - after) / 16;
    }
  }
  for (let strand = 0; strand <= folds; strand++) {
    const lean = strand > 0 && strand < folds ? looks[strand].lean : 0;
    for (let row = 0; row < POINTS; row++) {
      const k = strand * POINTS + row;
      // A fold leans by a part of the narrower side, so two folds can never cross.
      const room = lean ? Math.min(straight[k + POINTS] - straight[k], straight[k] - straight[k - POINTS]) : 0;
      const at = straight[k] + lean * room * LEAN[row];
      live[k] = mirrored ? width - at : at;
    }
  }
}

/** Hangs one half on the page, closed and still. */
export function hangHalf(cloth: ClothHalf, looks: readonly FoldLook[], mirrored: boolean, width: number): Half {
  const half: Half = { cloth, looks, mirrored, live: new Float32Array(cloth.strands * POINTS), home: new Float32Array(0) };
  cloth.rest(cloth.width);
  place(half, width);
  half.home = half.live.slice();
  return half;
}
