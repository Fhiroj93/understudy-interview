/**
 * A braid with threads that hang from it. `bows` holds five numbers for each bow: where it starts (x, y),
 * how low its middle is pulled, and where it ends (x, y). These are the same points as in a quadratic curve.
 */
export function fringe(pen: CanvasRenderingContext2D, colour: string, thick: number, bows: readonly number[]) {
  const wide = thick * 0.32;
  pen.fillStyle = colour;
  pen.strokeStyle = colour;
  for (let k = 0; k < bows.length; k += 5) {
    const across = bows[k + 3] - bows[k];
    const count = Math.max(1, Math.round(Math.abs(across) / (thick * 0.5)));
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const y = (1 - t) * (1 - t) * bows[k + 1] + 2 * t * (1 - t) * bows[k + 2] + t * t * bows[k + 4];
      // Single rectangles are much cheaper for the graphics chip than one large shape with hundreds of corners.
      pen.fillRect(bows[k] + across * t - wide / 2, y, wide, thick);
    }
  }
  pen.lineWidth = Math.max(1.5, thick * 0.3);
  pen.beginPath();
  for (let k = 0; k < bows.length; k += 5) {
    if (k === 0 || bows[k] !== bows[k - 2]) pen.moveTo(bows[k], bows[k + 1]);
    pen.quadraticCurveTo((bows[k] + bows[k + 3]) / 2, bows[k + 2], bows[k + 3], bows[k + 4]);
  }
  pen.stroke();
}
