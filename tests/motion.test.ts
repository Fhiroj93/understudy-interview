import { describe, expect, it } from "vitest";
import { ClothHalf, meet, NODES, STEP } from "@/lib/motion/cloth";
import { hangHalf, looksFor, place, POINTS, ROWS } from "@/lib/motion/folds";
import { paint } from "@/lib/motion/painter";
import type { Hanging, Picture } from "@/lib/motion/picture";
import { archAt, ring } from "@/lib/motion/ring";

const run = (cloth: ClothHalf, seconds: number, each?: (time: number) => void) => {
  for (let time = 0; time < seconds; time += STEP) {
    each?.(time);
    cloth.step();
  }
};
const inOrder = (cloth: ClothHalf) => {
  for (let i = 0; i < NODES; i++) for (let j = 1; j < cloth.strands; j++) if (cloth.x[j * NODES + i] < cloth.x[(j - 1) * NODES + i] - 0.01) return false;
  return true;
};

describe("the curtain", () => {
  it.each([
    [645, 22, 6],
    [158, 9, 1.6],
  ])("opens and closes at %i pixels without tangling, and comes to rest", (width, folds, squeezed) => {
    const cloth = new ClothHalf(width, folds, squeezed, () => 0.5);
    expect(cloth.isStill()).toBe(true);
    run(cloth, 1.3, (time) => {
      cloth.pull(width + (cloth.gathered - width) * Math.min(1, time / 1.2));
      expect(inOrder(cloth)).toBe(true);
    });
    // The hem comes after the rail.
    expect(cloth.x[(folds + 1) * NODES - 1]).toBeGreaterThan(cloth.gathered + 4);
    run(cloth, 7);
    expect(cloth.isStill()).toBe(true);
    expect(cloth.x[(folds + 1) * NODES - 1]).toBeCloseTo(cloth.gathered, 0);
    run(cloth, 1.1, (time) => cloth.pull(cloth.gathered + (width - cloth.gathered) * Math.min(1, time)));
    run(cloth, 8);
    for (let j = 0; j <= folds; j++) expect(Math.abs(cloth.x[j * NODES + NODES - 1] - cloth.home[j])).toBeLessThan(1);
  });
  it("survives a storm", () => {
    const cloth = new ClothHalf(600, 20, 6, () => 0.5);
    run(cloth, 3, (time) => {
      cloth.blow(-50, (time * 1500) % 900, 170, 9000);
      cloth.brush(300, 0.6, 400, 74);
    });
    expect(cloth.x.every(Number.isFinite)).toBe(true);
    expect(Math.max(...cloth.x)).toBeLessThan(3000);
    run(cloth, 12);
    expect(cloth.isStill()).toBe(true);
  });
});

describe("two halves", () => {
  it.each([
    [645, 21, 5.5],
    [162, 9, 1.7],
  ])("of %i pixels meet in the middle, and nothing slips behind the other one", (width, folds, squeezed) => {
    const halves = [0.3, 0.7].map((value) => new ClothHalf(width, folds, squeezed, () => value));
    for (const cloth of halves) cloth.rest(cloth.gathered);
    const edge = folds * NODES;
    let widest = 0;
    for (let time = 0; time < 9; time += STEP) {
      for (const cloth of halves) {
        cloth.pull(cloth.gathered + (width - cloth.gathered) * Math.min(1, time));
        cloth.step();
      }
      meet(halves[0], halves[1]);
      for (let i = 1; i < NODES; i++) expect(halves[0].x[edge + i] + halves[1].x[edge + i] - 2 * width).toBeLessThan(0.01);
      if (time > 1.3) widest = Math.max(widest, 2 * width - halves[0].x[edge + NODES - 1] - halves[1].x[edge + NODES - 1]);
      expect(halves.every(inOrder)).toBe(true);
    }
    // They swing apart only a little after they have met.
    expect(widest).toBeLessThan(width * 0.2);
    expect(halves.every((cloth) => cloth.isStill())).toBe(true);
  });
});

describe("the painter", () => {
  const WIDTH = 1288;
  const FOLDS = 21;
  const setUp = () => {
    const halves = [false, true].map((mirrored) => {
      let value = mirrored ? 71 : 23;
      const random = () => ((value = (value * 16807) % 2147483647) - 1) / 2147483646;
      return hangHalf(new ClothHalf(WIDTH / 2 + 1, FOLDS, 5.4, random), looksFor(FOLDS, random), mirrored, WIDTH);
    });
    return { width: WIDTH, hem: 820, rise: 106, scale: 1, halves } satisfies Hanging;
  };
  /** Writes down where every slice lands instead of drawing it. */
  const slicesOf = (hanging: Hanging, haste = 0) => {
    let matrix = [1, 0, 0, 1, 0, 0];
    const slices: { top: number; bottom: number; left: (y: number) => number; right: (y: number) => number; part: string }[] = [];
    const known: Record<string, unknown> = {
      setTransform: (...next: number[]) => (matrix = next),
      drawImage: ({ part }: { part: string }, ...at: number[]) => {
        if (at.length < 8) return;
        const [stretch, , slant, , shift] = matrix;
        const [x, y, wide, tall] = at.slice(4);
        slices.push({ part, top: y, bottom: y + tall, left: (row) => stretch * x + slant * row + shift, right: (row) => stretch * (x + wide) + slant * row + shift });
      },
    };
    const pen = new Proxy(known, { get: (all, name: string) => all[name] ?? (() => {}), set: () => true }) as unknown as CanvasRenderingContext2D;
    const picture = { tones: {}, get: (part: string) => ({ part, width: 1, height: 1 }) } as unknown as Picture;
    for (const half of hanging.halves) place(half, WIDTH);
    paint(pen, hanging, picture, null, haste);
    return slices;
  };

  it("needs one slice for each fold while the curtain hangs still", () => {
    const slices = slicesOf(setUp());
    expect(slices).toHaveLength(FOLDS * 2);
    expect(slices.every(({ part }) => part === "wide")).toBe(true);
  });

  it("leaves no hole in the cloth while the curtain opens", () => {
    const hanging = setUp();
    let most = 0;
    for (let frame = 0; frame < 150; frame++) {
      const { cloth } = hanging.halves[0];
      for (const half of hanging.halves) {
        half.cloth.pull(cloth.width + (cloth.gathered - cloth.width) * Math.min(1, frame / 75));
        if (frame < 40) half.cloth.blow(-50, frame * 25, 170, 2100);
        half.cloth.step();
        half.cloth.step();
      }
      const slices = slicesOf(hanging, frame % 2);
      most = Math.max(most, slices.length);
      const [{ live }] = hanging.halves;
      for (let row = 1; row < ROWS; row += 3) {
        const y = (row * hanging.hem) / ROWS;
        let covered = 0;
        const here = slices.slice(0, slices.length / 2 + 40).filter(({ top, bottom }) => top <= y && bottom > y).map(({ left, right }) => [left(y), right(y)]).sort((a, b) => a[0] - b[0]);
        for (const [left, right] of here) if (left <= covered + 0.01) covered = Math.max(covered, right);
        expect(covered, `frame ${frame}, row ${row}`).toBeGreaterThanOrEqual(live[FOLDS * POINTS + row] - 0.5);
      }
    }
    expect(most).toBeLessThanOrEqual(FOLDS * 2 * ROWS);
    // Gathered at the side, every fold shows the picture with the deeper folds.
    for (const { cloth } of hanging.halves) cloth.rest(cloth.gathered);
    expect(slicesOf(hanging).every(({ part }) => part === "narrow")).toBe(true);
  });
});

describe("the bulbs", () => {
  it("stand on the frame with the same distance between them", () => {
    const places = ring({ width: 1376, height: 846, rise: 150, band: 44 }, 60);
    expect(places.length).toBeGreaterThan(40);
    const gaps = places.slice(1).map((place, i) => Math.hypot(place.x - places[i].x, place.y - places[i].y));
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(5);
    expect(places.every(({ x, y }) => x >= 21 && x <= 1355 && y >= 21)).toBe(true);
    expect(ring({ width: 0, height: 0, rise: 10, band: 26 }, 38)).toEqual([]);
  });
  it("follow the arch", () => {
    expect(archAt(500, 1000, 120)).toBe(0);
    expect(archAt(0, 1000, 120)).toBe(120);
  });
});
