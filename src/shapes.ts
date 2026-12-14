import type { MoodId } from "./data/moods";

export const MOOD_COLORS: Record<MoodId, string> = {
  happy: "#FFD97A",
  sad: "#93C5F4",
  angry: "#F79C9C",
  stressed: "#FFB98A",
  anxious: "#C3AAF5",
  tired: "#A3B0F5",
  nostalgic: "#EDBB9C",
  lonely: "#B4C3DC",
  romantic: "#F7A6CC",
  bored: "#BEDF92",
  hyped: "#E49EEC",
  laugh: "#92E0C4",
};

export const SURPRISE_COLOR = "#8B7BE0";

// "#RRGGBB" -> "r g b", for rgb(var(--x) / a)
export const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");

// Silhouettes live in a 100x100 space, drawn with viewBox "-6 -6 112 112".
// Each builder takes p (maps a coordinate) and k (scales a length), so the same
// definition yields both the SVG path (identity) and a pixel path for clip-path.
type Builder = (p: (n: number) => number, k: number) => string;
export type ShapeId = MoodId | "surprise";

const f = (n: number) => +n.toFixed(2);

const raw = (d: string): Builder => (p) => d.replace(/-?\d*\.?\d+/g, (m) => String(f(p(+m))));

const points = (pts: [number, number][]): Builder => (p) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${f(p(x))} ${f(p(y))}`).join("") + "Z";

const polar = (r: (t: number) => number) =>
  points(Array.from({ length: 96 }, (_, i) => {
    const t = (i / 96) * Math.PI * 2;
    return [50 + r(t) * Math.cos(t), 50 + r(t) * Math.sin(t)] as [number, number];
  }));

const star = (n: number, outer: number, inner: number) =>
  points(Array.from({ length: n * 2 }, (_, i) => {
    const t = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? inner : outer;
    return [50 + r * Math.cos(t), 50 + r * Math.sin(t)] as [number, number];
  }));

// Same winding for every circle, so nonzero fill gives their union.
const circles = (cs: [number, number, number][]): Builder => (p, k) =>
  cs.map(([cx, cy, r]) => {
    const x = f(p(cx)), y = f(p(cy)), rr = f(r * k);
    return `M${f(x - rr)} ${y}A${rr} ${rr} 0 1 0 ${f(x + rr)} ${y}A${rr} ${rr} 0 1 0 ${f(x - rr)} ${y}Z`;
  }).join("");

export const LAUGH_CIRCLES: [number, number, number][] = [[30, 58, 25], [52, 36, 27], [72, 57, 24], [50, 66, 24]];

const SHAPES: Record<ShapeId, Builder> = {
  happy: polar((t) => 43 + 5 * Math.cos(9 * t)),
  sad: raw("M24 80C11 80 2 71 3 61C4 51 13 45 22 47C20 31 33 19 49 20C62 21 71 29 73 40C87 37 98 47 97 61C96 72 87 80 76 80Z"),
  angry: star(12, 49, 37),
  stressed: raw("M12 8C30 2 70 2 88 8C98 14 94 28 86 36C80 43 80 57 86 64C94 72 98 86 88 92C70 98 30 98 12 92C2 86 6 72 14 64C20 57 20 43 14 36C6 28 2 14 12 8Z"),
  anxious: polar((t) => 42 + 4 * Math.sin(5 * t) + 3 * Math.sin(7 * t + 1)),
  tired: raw("M4 66C4 42 24 22 50 22C76 22 96 42 96 66C96 78 84 82 50 82C16 82 4 78 4 66Z"),
  nostalgic: polar((t) => 40 + 8 * Math.cos(4 * t)),
  lonely: circles([[50, 50, 34]]),
  romantic: raw("M50 90C22 72 4 55 4 35C4 20 16 11 29 11C38 11 46 16 50 24C54 16 62 11 71 11C84 11 96 20 96 35C96 55 78 72 50 90Z"),
  bored: raw("M3 52C3 35 24 27 52 29C80 30 97 37 97 51C97 68 76 75 47 73C19 71 3 66 3 52Z"),
  hyped: raw("M50 2C54 18 72 24 83 40C92 53 94 66 86 79C78 91 65 97 50 97C33 97 18 90 12 76C6 62 11 48 21 38C23 48 28 53 34 54C30 33 37 15 50 2Z"),
  laugh: circles(LAUGH_CIRCLES),
  surprise: star(4, 50, 18),
};

export const shapePath = (id: ShapeId) => SHAPES[id]((n) => n, 1);

// Pixel path for clip-path: path(), which ignores viewBox.
export const clipPath = (id: ShapeId, size: number) => {
  const k = size / 112;
  return `path("${SHAPES[id]((n) => (n + 6) * k, k)}")`;
};

export const shapeColor = (id: ShapeId) => (id === "surprise" ? SURPRISE_COLOR : MOOD_COLORS[id]);
