/** The shape of the stage opening: straight sides with a flat round arch on top. The CSS draws the same shape with border-radius. */
export interface Frame {
  width: number;
  height: number;
  /** How far the arch rises above the straight sides. */
  rise: number;
  /** The width of the frame that carries the bulbs. */
  band: number;
}

export interface Place {
  x: number;
  y: number;
}

/** How far below the top of the arch its edge is, at a distance from the left side. */
export function archAt(x: number, width: number, rise: number): number {
  const side = Math.min(1, Math.abs(x / (width / 2) - 1));
  return rise * (1 - Math.sqrt(1 - side * side));
}

/** Places for the bulbs, evenly spaced along the middle of the frame, from the lower left over the top to the lower right. */
export function ring({ width, height, rise, band }: Frame, spacing: number): Place[] {
  if (width < band * 3 || height < rise + spacing) return [];
  const half = band / 2;
  const line: Place[] = [{ x: half, y: height - half }];
  const STEPS = 120;
  for (let i = 0; i <= STEPS; i++) {
    const turn = Math.PI + (Math.PI * i) / STEPS;
    line.push({ x: width / 2 + (width / 2 - half) * Math.cos(turn), y: rise + (rise - half) * Math.sin(turn) });
  }
  line.push({ x: width - half, y: height - half });

  const lengths = [0];
  for (let i = 1; i < line.length; i++) lengths.push(lengths[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y));
  const total = lengths[lengths.length - 1];
  const count = Math.max(2, Math.round(total / spacing) + 1);
  const places: Place[] = [];
  let at = 1;
  for (let i = 0; i < count; i++) {
    const wanted = (total * i) / (count - 1);
    while (at < lengths.length - 1 && lengths[at] < wanted) at++;
    const part = (wanted - lengths[at - 1]) / (lengths[at] - lengths[at - 1] || 1);
    places.push({ x: line[at - 1].x + (line[at].x - line[at - 1].x) * part, y: line[at - 1].y + (line[at].y - line[at - 1].y) * part });
  }
  return places;
}
