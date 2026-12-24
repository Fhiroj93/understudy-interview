import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import { archAt, ring } from "@/lib/motion/ring";

export const size = { width: 1200, height: 630 };

const FRAME = { width: 1160, height: 612, rise: 120, band: 34 };
const LEFT = (size.width - FRAME.width) / 2;
const TOP = size.height - FRAME.height;
const FOLDS = 34;

/** Between 0 and 1, and always the same for the same number. The folds should differ, but not from build to build. */
const vary = (value: number) => Math.abs(Math.sin(value * 12.9898) * 43758.5453) % 1;

/** The stage with its closed curtain, drawn with the same colours and shapes as on the page. */
function drawStage(): string {
  const { width, height, rise, band } = FRAME;
  const arch = (inset: number) => {
    const [w, r] = [width - inset * 2, rise - inset];
    return `M${inset} ${height}V${rise}A${w / 2} ${r} 0 0 1 ${width - inset} ${rise}V${height}z`;
  };
  const wide = (width - band * 2) / FOLDS;
  const blade = (x: number, half: number, from: number) => `M${x} ${from}Q${x + half * 1.1} ${from + 130} ${x + half} ${height}H${x - half}Q${x - half * 1.1} ${from + 130} ${x} ${from}z`;
  const folds = Array.from({ length: FOLDS }, (_, i) => {
    const x = band + i * wide;
    return `<path fill="#45061b" d="${blade(x + wide * 0.22, wide * (0.1 + vary(i) * 0.09), vary(i + 9) * 90)}"/><path fill="#7c1b3c" d="${blade(x + wide * 0.68, wide * (0.05 + vary(i + 40) * 0.07), 60 + vary(i + 70) * 130)}"/><path fill="#2e0411" d="${blade(x, wide * 0.07, 0)}"/>`;
  });
  const swags = Array.from({ length: 7 }, (_, i) => {
    const w = (width - band * 2) / 7;
    const [a, b] = [band + i * w, band + (i + 1) * w];
    const edge = (x: number) => band + archAt(x - band, width - band * 2, rise - band) + 14;
    return `<path fill="#5e0b27" stroke="#ffe2a8" stroke-width="7" stroke-dasharray="2.600 1.300" d="M${a} -40V${edge(a)}Q${(a + b) / 2} ${edge((a + b) / 2) + 66} ${b} ${edge(b)}V-40z"/>`;
  });
  const bulbs = ring(FRAME, 47).map(({ x, y }) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9.5"/>`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#fbefe6"/><g transform="translate(${LEFT} ${TOP})"><path fill="#2a0412" d="${arch(0)}"/><clipPath id="in"><path d="${arch(band)}"/></clipPath><g clip-path="url(#in)"><path fill="#5e0b27" d="M0 0h${width}v${height}H0z"/>${folds.join("")}${swags.join("")}</g><path fill="none" stroke="#ffe2a8" stroke-width="3" d="${arch(band)}"/><g fill="#ffe2a8">${bulbs.join("")}</g></g></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** Cached, so the picture is made while the site is built. The server never needs the font files. */
async function font(file: string) {
  "use cache";
  cacheLife("max");
  return new Uint8Array(await readFile(join(process.cwd(), "src/app/fonts", file)));
}

/** What comes out of the cache may be a window on a larger buffer. The picture needs exactly the font. */
const exactly = (bytes: Uint8Array) => new Uint8Array(bytes).buffer;

/** The picture that apps show next to a link. */
export async function socialImage() {
  const [gloock, karla] = await Promise.all([font("gloock.ttf"), font("karla-medium.ttf")]);
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", position: "relative", color: "#ffe2a8", fontFamily: "Gloock" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- this is drawn into a picture, not shown on a page */}
        <img src={drawStage()} width={1200} height={630} alt="" style={{ position: "absolute", inset: 0 }} />
        {/* One box for each word. The picture maker forgets that "To" stands closer together, so the first box is too wide. */}
        <div style={{ position: "absolute", left: 118, top: 172, display: "flex", gap: 11, fontSize: 44 }}>
          {["Tonight", "the", "part", "of"].map((word) => (
            <span key={word} style={{ marginRight: word === "Tonight" ? -9 : 0 }}>
              {word}
            </span>
          ))}
        </div>
        <div style={{ position: "absolute", left: 114, top: 204, fontSize: 158, letterSpacing: -3 }}>Software</div>
        <div style={{ position: "absolute", right: 118, top: 336, fontSize: 158, letterSpacing: -3 }}>engineer</div>
        <div style={{ position: "absolute", left: 118, top: 520, fontSize: 44 }}>is played by you.</div>
        <div style={{ position: "absolute", right: 84, bottom: 0, display: "flex", padding: "14px 24px 16px", background: "#fbefe6", color: "#5e0b27", fontFamily: "Karla", fontSize: 28 }}>Practise job interviews out loud. Free.</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Gloock", data: exactly(gloock), weight: 400 }, { name: "Karla", data: exactly(karla), weight: 500 }] },
  );
}
