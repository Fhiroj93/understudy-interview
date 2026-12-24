import { Store } from "../store/store";
import { Curtain } from "./curtain";
import type { Frame } from "./ring";

/** Connects the curtain with the page: sizes, pointer, theme and words. The rest of the site only says "open" and "close". */
export class Stagehand {
  readonly frame = new Store<Frame>({ width: 0, height: 0, rise: 0, band: 0 });
  /** True as soon as the words are on the cloth. */
  readonly printed = new Store(false);
  private curtain: Curtain | null = null;
  private opening: HTMLElement | null = null;
  private startsOpen = false;

  /** For a visit in the middle of a rehearsal: no curtain at the start. */
  startOpen() {
    this.startsOpen = true;
  }
  get isThere() {
    return this.curtain !== null;
  }

  mount(opening: HTMLElement, canvas: HTMLCanvasElement): () => void {
    const arch = opening.parentElement as HTMLElement;
    const curtain = new Curtain(canvas, this.printed.write);
    this.curtain = curtain;
    this.opening = opening;
    if (this.startsOpen) void curtain.open(1);
    this.startsOpen = false;

    const measure = () => {
      const style = getComputedStyle(arch);
      const band = parseFloat(style.paddingTop);
      const rise = parseFloat(style.getPropertyValue("--rise"));
      this.frame.write({ width: arch.clientWidth, height: arch.clientHeight, rise, band });
      curtain.size(canvas.clientWidth, canvas.clientHeight, rise - band, opening, this.front(opening));
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(arch);
    void document.fonts.ready.then(() => this.print());

    let last: { x: number; y: number; at: number } | null = null;
    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const now = { x: event.clientX - box.left, y: event.clientY - box.top, at: event.timeStamp };
      if (last && now.at > last.at) curtain.brush(now.x, now.y, ((now.x - last.x) / (now.at - last.at)) * 1000 * Math.min(1, (now.at - last.at) / 16));
      last = now;
    };
    const out = () => (last = null);
    opening.addEventListener("pointermove", move, { passive: true });
    opening.addEventListener("pointerleave", out);

    const theme = new MutationObserver(curtain.relight);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      sizes.disconnect();
      theme.disconnect();
      opening.removeEventListener("pointermove", move);
      opening.removeEventListener("pointerleave", out);
      curtain.end();
      this.curtain = null;
      this.opening = null;
    };
  }

  private front = (opening: HTMLElement) => opening.querySelectorAll<HTMLElement>("[data-print]");

  /** Puts the words that hang in front of the curtain onto the cloth. With `from`, they run in from that side. */
  print = (from?: number) => {
    // While the curtain is open there are no words in front of it, and the old ones stay on the gathered cloth.
    if (this.opening && this.front(this.opening).length) this.curtain?.print(this.opening, this.front(this.opening), from);
  };

  open = async (ms?: number) => this.curtain?.open(ms);
  close = async (ms?: number) => this.curtain?.close(ms);
  peek = (on: boolean) => this.curtain?.peek(on);
  /** A gust from an element that the visitor has just used. */
  gust = (element: Element | null, strength?: number) => {
    if (!element || !this.opening) return;
    const box = element.getBoundingClientRect();
    this.curtain?.gust(box.left + box.width / 2 - this.opening.getBoundingClientRect().left, strength);
  };
}
