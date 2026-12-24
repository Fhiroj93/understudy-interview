/**
 * One half of a stage curtain. Carriers run on a rail and push or pull their neighbours, and from each carrier
 * hangs a heavy strand that swings behind it. Distances are pixels from the outer edge, so the left and the
 * right half use the same code. Nothing in here draws, which makes it easy to test.
 */

/** Points along one strand. The first one sits on the rail. */
export const NODES = 13;
const LAST = NODES - 1;

/** With this pull a strand swings once in about two seconds, whatever its length. */
const PULL = 7.2;
/** The hem of a real curtain is weighted, so that it hangs straight. */
const HEM = 0.14;
const AIR = 1.7;
/** Heavy cloth has no small ripples. */
const THICK = 16;
/** How much one strand takes the next one with it. */
const SIDEWAYS = 70;
/** Folds touch at this part of the width that they have in the open curtain. */
const TOUCH = 0.45;
export const STEP = 1 / 120;

export type Random = () => number;

export class ClothHalf {
  readonly strands: number;
  /** Position and speed of every node: strand by strand, from the rail to the hem. */
  readonly x: Float32Array;
  readonly speed: Float32Array;
  /** Where each carrier hangs when the curtain is closed. */
  readonly home: Float32Array;
  private readonly rail: Float32Array;
  private lead: number;

  constructor(
    readonly width: number,
    readonly folds: number,
    /** The width of one fold when the curtain is open. */
    readonly squeezed: number,
    random: Random = Math.random,
  ) {
    this.strands = folds + 1;
    this.x = new Float32Array(this.strands * NODES);
    this.speed = new Float32Array(this.strands * NODES);
    this.home = new Float32Array(this.strands);
    this.rail = new Float32Array(this.strands);
    const widths = Array.from({ length: folds }, () => 0.72 + random() * 0.56);
    const scale = width / widths.reduce((sum, value) => sum + value, 0);
    for (let j = 1; j <= folds; j++) this.home[j] = this.home[j - 1] + widths[j - 1] * scale;
    this.lead = width;
    this.rest(width);
  }

  /** The width of the bunch at the side when the curtain is open. */
  get gathered() {
    return this.folds * this.squeezed;
  }

  /** Puts the leading edge somewhere at once, with every strand hanging still. */
  rest(lead: number) {
    this.lead = lead;
    this.rail.set(this.home);
    for (let pass = 0; pass < 3; pass++) this.moveCarriers(1);
    this.speed.fill(0);
    for (let j = 0; j < this.strands; j++) this.x.fill(this.rail[j], j * NODES, (j + 1) * NODES);
  }

  /** The leading edge is pulled along the rail. Everything else follows from that. */
  pull(lead: number) {
    this.lead = lead;
  }

  /** A hand or a pointer brushes over the cloth. */
  brush(at: number, height: number, speed: number, reach: number) {
    for (let j = 1; j < this.strands; j++) {
      for (let i = 1; i < NODES; i++) {
        const k = j * NODES + i;
        const across = (this.x[k] - at) / reach;
        const down = ((i / LAST - height) * 3.2) ** 2;
        this.speed[k] += speed * Math.exp(-across * across - down) * Math.sqrt(i / LAST);
      }
    }
  }

  /** Wind that has come `front` pixels far from the place `from`. It pushes outwards and is strongest at the hem. */
  blow(from: number, front: number, wide: number, strength: number) {
    for (let j = 1; j < this.strands; j++) {
      for (let i = 1; i < NODES; i++) {
        const k = j * NODES + i;
        const away = this.x[k] - from;
        const place = (Math.abs(away) - front) / wide;
        if (place > -3 && place < 3) this.speed[k] += Math.sign(away) * strength * Math.exp(-place * place) * (i / LAST) ** 1.3 * STEP;
      }
    }
  }

  /** Carriers cannot come closer than a folded fold, and they cannot go further apart than the cloth between them. */
  private moveCarriers(ease: number) {
    const { rail, home, folds, squeezed } = this;
    rail[folds] = this.lead;
    for (let j = folds - 1; j > 0; j--) {
      const full = home[j + 1] - home[j];
      const wanted = Math.min(Math.max(rail[j], rail[j + 1] - full), rail[j + 1] - squeezed);
      rail[j] += (Math.max(wanted, j * squeezed) - rail[j]) * ease;
    }
  }

  step() {
    const { x, speed, rail, strands } = this;
    this.moveCarriers(0.6);
    for (let j = 1; j < strands; j++) {
      const top = j * NODES;
      x[top] = rail[j];
      const before = top - NODES;
      const after = j < strands - 1 ? top + NODES : top;
      for (let i = 1; i < NODES; i++) {
        const k = top + i;
        // The pull in the cloth grows with the weight that hangs below.
        const above = PULL * (LAST - i + 0.5 + HEM * LAST) * LAST;
        const below = i < LAST ? PULL * (LAST - i - 0.5 + HEM * LAST) * LAST : 0;
        const next = i < LAST ? x[k + 1] : x[k];
        const nextSpeed = i < LAST ? speed[k + 1] : speed[k];
        const lean = x[k] - x[top];
        const pull = above * (x[k - 1] - x[k]) + below * (next - x[k]);
        const thick = THICK * (speed[k - 1] - 2 * speed[k] + nextSpeed);
        const neighbours = SIDEWAYS * (x[before + i] - x[before] - 2 * lean + (x[after + i] - x[after]));
        speed[k] += (pull + thick + neighbours - AIR * speed[k]) * STEP;
      }
      speed[top] = 0;
    }
    for (let j = 1; j < strands; j++) for (let i = 1; i < NODES; i++) x[j * NODES + i] += speed[j * NODES + i] * STEP;
    this.keepOrder();
  }

  /** Two strands never pass each other. Where they touch, they move on together. */
  private keepOrder() {
    const { x, speed, strands, squeezed } = this;
    const least = squeezed * TOUCH;
    for (let i = 1; i < NODES; i++) {
      for (let j = 1; j < strands; j++) {
        const k = j * NODES + i;
        const short = x[k - NODES] + least - x[k];
        if (short <= 0) continue;
        x[k] += short;
        const shared = Math.max(speed[k], speed[k - NODES]);
        speed[k] += (shared - speed[k]) * 0.5;
      }
    }
  }

  /** The other half pushes back at the leading edge, and the folds behind it close up. */
  giveWay(i: number, by: number, slower: number) {
    const { x, speed, strands, squeezed } = this;
    const edge = (strands - 1) * NODES + i;
    x[edge] -= by;
    speed[edge] -= slower;
    for (let k = edge - NODES; k > NODES; k -= NODES) {
      const over = x[k] + squeezed * TOUCH - x[k + NODES];
      if (over <= 0) break;
      x[k] -= over;
      speed[k] += (Math.min(speed[k], speed[k + NODES]) - speed[k]) * 0.5;
    }
  }

  /** True when nobody would see the next step. At the end of a swing the speed is zero too, so the place counts as well. */
  isStill(): boolean {
    for (let k = 0; k < this.speed.length; k++) {
      if (Math.abs(this.speed[k]) > 1.2 || Math.abs(this.x[k] - this.rail[Math.floor(k / NODES)]) > 0.4) return false;
    }
    return true;
  }

  /** The speed of the fastest point, in pixels per second. */
  haste(): number {
    let most = 0;
    for (let k = 0; k < this.speed.length; k++) most = Math.max(most, Math.abs(this.speed[k]));
    return most;
  }

  /** Lets every strand hang exactly straight below its carrier. */
  settle() {
    for (let j = 0; j < this.strands; j++) this.x.fill(this.rail[j], j * NODES, (j + 1) * NODES);
    this.speed.fill(0);
  }
}

/** In the middle the two halves push each other and go on with one speed. So a gust moves them together, and nothing on the cloth disappears behind the other half. */
export function meet(one: ClothHalf, other: ClothHalf) {
  for (let i = 1; i < NODES; i++) {
    const a = (one.strands - 1) * NODES + i;
    const b = (other.strands - 1) * NODES + i;
    const over = one.x[a] + other.x[b] - one.width - other.width;
    if (over <= 0) continue;
    const shared = Math.max(0, (one.speed[a] + other.speed[b]) / 2);
    one.giveWay(i, over / 2, shared);
    other.giveWay(i, over / 2, shared);
  }
}
