import { ClothHalf, meet, STEP } from "./cloth";
import { hangHalf, looksFor, place } from "./folds";
import { paint } from "./painter";
import { Picture, type Hanging, type Tones } from "./picture";
import { readWords, type Word } from "./print";
import { onFrame, prefersCalm, reach } from "./ticker";

/** The same folds on every visit, so the curtain is a thing and not a pattern. */
function seeded(seed: number) {
  let value = seed;
  return () => ((value = (value * 16807) % 2147483647) - 1) / 2147483646;
}

interface Wind {
  from: number;
  seconds: number;
  strength: number;
}
interface Pull {
  from: number;
  to: number;
  ms: number;
  done: number;
  finish: () => void;
}
/** New words run in behind a gust from one side. New colours fade in, together with the rest of the room. */
type Change = { old: Picture; type: "sweep"; from: number; front: number } | { old: Picture; type: "fade"; done: number };

const WIND_SPEED = 1500;
const WIND_WIDTH = 170;
const FADE_MS = 900;
/** More pixels than this on a large sharp screen cost a lot and nobody sees them. */
const MOST_PIXELS = 5_000_000;

/** Everything the curtain can do. It draws only while something moves, and it never needs React. */
export class Curtain {
  private readonly pen: CanvasRenderingContext2D | null;
  private hanging: Hanging | null = null;
  private height = 0;
  private words: Word[] = [];
  private picture: Picture | null = null;
  private change: Change | null = null;
  /** 0 is closed, 1 is open. */
  private openness = 0;
  private pulling: Pull | null = null;
  private winds: Wind[] = [];
  private left = 0;
  private stopFrame: (() => void) | null = null;
  private seen = true;
  private readonly watcher: IntersectionObserver;
  private draft: ReturnType<typeof setTimeout> | undefined;
  private preparing: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    /** The page puts the words back on its own text when the picture cannot be used. */
    private readonly onPrinted: (printed: boolean) => void,
  ) {
    this.pen = canvas.getContext("2d");
    this.watcher = new IntersectionObserver(([entry]) => {
      this.seen = entry.isIntersecting;
      if (this.seen) this.wake();
    });
    this.watcher.observe(canvas);
    this.waitForDraft();
  }

  end() {
    this.stopFrame?.();
    this.pulling?.finish();
    this.watcher.disconnect();
    clearTimeout(this.draft);
    clearTimeout(this.preparing);
    this.change?.old.close();
    this.picture?.close();
  }

  size(width: number, height: number, rise: number, root: HTMLElement, front: Iterable<HTMLElement>) {
    if (width < 80 || height < 80) return;
    const scale = Math.min(2, devicePixelRatio || 1, Math.sqrt(MOST_PIXELS / (width * height)));
    const old = this.hanging;
    if (old && width === old.width && height === this.height && scale === old.scale && rise === old.rise) return;
    this.height = height;
    this.canvas.width = Math.round(width * scale);
    this.canvas.height = Math.round(height * scale);
    const folds = Math.max(9, Math.round(width / 2 / 30));
    // On a phone the open curtain almost leaves the stage, because the words need the room.
    const bunch = width < 700 ? 15 : Math.min(132, width * 0.09);
    const halves = [false, true].map((mirrored) => {
      const random = seeded(mirrored ? 71 : 23);
      const cloth = new ClothHalf(width / 2 + 1, folds, bunch / folds, random);
      return hangHalf(cloth, looksFor(folds, random), mirrored, width);
    });
    this.hanging = { width, hem: height - 26, rise, scale, halves };
    for (const { cloth } of halves) cloth.rest(this.leadAt(this.openness));
    const words = readWords(root, front);
    // While the curtain is open there are no words in front of it, and the old ones stay on it. They only fit the same width.
    if (words.length || width !== old?.width) this.words = words;
    this.repaint();
  }

  /** Puts the words of the page on the cloth. With `from`, they run in behind a gust from that place. */
  print(root: HTMLElement, front: Iterable<HTMLElement>, from?: number) {
    this.words = readWords(root, front);
    this.repaint(from === undefined ? undefined : (old) => ({ old, type: "sweep", from, front: 0 }));
    if (from !== undefined) this.gust(from, 1);
  }

  /** The house lights change, and the cloth changes with them. */
  relight = () => this.repaint((old) => ({ old, type: "fade", done: 0 }));

  open = (ms = 1300) => this.move(1, ms);
  close = (ms = 1150) => this.move(0, ms);
  /** Someone looks out from behind the curtain. */
  peek = (on: boolean) => {
    if (this.openness > 0.2) return;
    void this.move(on ? Math.min(0.09, 34 / (this.hanging?.width || 1)) : 0, on ? 420 : 520);
  };

  gust = (from: number, strength = 1) => {
    if (prefersCalm()) return;
    this.winds = [...this.winds.slice(-2), { from, seconds: 0, strength }];
    this.wake();
  };

  /** The pointer moves over the cloth. */
  brush = (x: number, y: number, speed: number) => {
    if (prefersCalm() || !this.hanging) return;
    const { width, halves } = this.hanging;
    const push = Math.max(-420, Math.min(420, speed * 0.32));
    for (const { cloth, mirrored } of halves) cloth.brush(mirrored ? width - x : x, y / this.height, mirrored ? -push : push, 74);
    this.wake();
  };

  private repaint(change?: (old: Picture) => Change) {
    if (!this.hanging) return;
    const [light, middle, dark, deep, fringe] = getComputedStyle(this.canvas).getPropertyValue("--tones").trim().split(/\s+/);
    const tones: Tones = { light, middle, dark, deep, fringe };
    const old = this.picture;
    this.change?.old.close();
    this.change = old && change && !prefersCalm() ? change(old) : null;
    if (!this.change) old?.close();
    this.picture = new Picture(this.hanging, this.words, tones);
    this.onPrinted(this.words.length > 0 && !!this.pen);
    this.draw();
    if (this.change) this.wake();
    // While nobody is waiting, paint what the next opening will need.
    clearTimeout(this.preparing);
    this.preparing = setTimeout(() => this.picture?.get(this.openness < 0.5 ? "narrow" : "wide"), 1200);
  }

  private leadAt(openness: number) {
    const cloth = this.hanging?.halves[0].cloth;
    return cloth ? cloth.width + (cloth.gathered - cloth.width) * openness : 0;
  }

  private move(to: number, ms: number): Promise<void> {
    this.pulling?.finish();
    this.pulling = null;
    if (prefersCalm() || !this.hanging || !this.pen) {
      this.openness = to;
      for (const { cloth } of this.hanging?.halves ?? []) cloth.rest(this.leadAt(to));
      this.draw();
      return Promise.resolve();
    }
    // Both pictures are ready before the first step, because painting one of them takes longer than a frame.
    this.picture?.get("wide");
    this.picture?.get("narrow");
    return new Promise((resolve) => {
      this.pulling = { from: this.openness, to, ms, done: 0, finish: resolve };
      this.wake();
    });
  }

  private waitForDraft() {
    this.draft = setTimeout(
      () => {
        if (this.seen && !document.hidden && this.openness < 0.1) this.gust(Math.random() < 0.5 ? -80 : (this.hanging?.width ?? 0) + 80, 0.42);
        this.waitForDraft();
      },
      7000 + Math.random() * 4000,
    );
  }

  private wake() {
    if (this.stopFrame || !this.seen || !this.pen || !this.hanging) return;
    this.left = 0;
    const stop = onFrame((ms) => this.frame(ms));
    this.stopFrame = () => {
      stop();
      this.stopFrame = null;
    };
  }

  private frame(ms: number): boolean {
    const { hanging, pulling, change } = this;
    if (!hanging) return false;
    const { width, halves } = hanging;
    if (pulling) {
      pulling.done = Math.min(1, pulling.done + ms / pulling.ms);
      this.openness = pulling.from + (pulling.to - pulling.from) * reach(pulling.done);
      for (const { cloth } of halves) cloth.pull(this.leadAt(this.openness));
      if (pulling.done === 1) {
        this.pulling = null;
        pulling.finish();
      }
    }
    if (change?.type === "sweep") change.front += (ms / 1000) * WIND_SPEED;
    if (change?.type === "fade") change.done += ms / FADE_MS;
    if (change && (change.type === "fade" ? change.done >= 1 : change.front > width * 1.1)) {
      change.old.close();
      this.change = null;
    }
    this.left += ms / 1000;
    while (this.left >= STEP) {
      this.left -= STEP;
      for (const wind of this.winds) {
        wind.seconds += STEP;
        for (const { cloth, mirrored } of halves) cloth.blow(mirrored ? width - wind.from : wind.from, wind.seconds * WIND_SPEED, WIND_WIDTH, 2100 * wind.strength);
      }
      for (const { cloth } of halves) cloth.step();
      meet(halves[0].cloth, halves[1].cloth);
    }
    this.winds = this.winds.filter((wind) => wind.seconds * WIND_SPEED < width * 1.6);
    const busy = !!this.pulling || !!this.change || this.winds.length > 0 || !halves.every(({ cloth }) => cloth.isStill());
    // Hanging exactly straight, the words are as sharp as printed ones.
    if (!busy) for (const { cloth } of halves) cloth.settle();
    this.draw();
    if (busy && this.seen) return true;
    this.stopFrame = null;
    return false;
  }

  private draw() {
    const { pen, hanging, picture, change } = this;
    if (!pen || !hanging || !picture) return;
    const haste = Math.min(1, Math.max(...hanging.halves.map(({ cloth }) => cloth.haste())) / 240);
    for (const half of hanging.halves) place(half, hanging.width);
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (change?.type === "fade") {
      paint(pen, hanging, change.old, null, haste);
      pen.globalAlpha = reach(Math.min(1, change.done));
    }
    paint(pen, hanging, picture, change?.type === "sweep" ? change : null, haste);
    pen.globalAlpha = 1;
  }
}
