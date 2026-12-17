import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadDM } from "@remotion/google-fonts/DMSans";

const caveat = loadCaveat().fontFamily;
const dm = loadDM().fontFamily;

export const FPS = 30;
export const DURATION = 21.5;

const APP_W = 1280;
const APP_H = 800;
const BASE = 1.1; // window scale at camera zoom 1
const ACCENT = "#d62a1f";

// screenshots appear (crossfade) right after each click
const SCREENS = [
  { file: "01-home.png", from: 0 },
  { file: "02-sad-lift.png", from: 4.4 },
  { file: "03-sad-stay.png", from: 6.65 },
  { file: "04-sad-stay-another.png", from: 9.35 },
  { file: "05-home-again.png", from: 11.65 },
  { file: "06-random.png", from: 13.55 },
  { file: "07-random-another.png", from: 15.75 },
];

// cursor waypoints in app px (from the real page's element centers)
const PATH = [
  { t: 2.0, x: 860, y: 640 },
  { t: 4.0, x: 343, y: 430 },
  { t: 4.35, x: 343, y: 430 },
  { t: 6.3, x: 411, y: 142 },
  { t: 6.6, x: 411, y: 142 },
  { t: 9.0, x: 729, y: 494 },
  { t: 9.3, x: 729, y: 494 },
  { t: 11.3, x: 980, y: 64 },
  { t: 11.6, x: 980, y: 64 },
  { t: 13.2, x: 1154, y: 47 },
  { t: 13.5, x: 1154, y: 47 },
  { t: 15.4, x: 729, y: 393 },
  { t: 15.7, x: 729, y: 393 },
  { t: 17.2, x: 930, y: 560 },
];
const CLICKS = [4.2, 6.45, 9.15, 11.45, 13.35, 15.55];

// camera: zoom (relative to BASE) and focus point in app px
const CAMERA = [
  { t: 0, s: 1, x: 640, y: 400 },
  { t: 2.4, s: 1, x: 640, y: 400 },
  { t: 3.3, s: 1.5, x: 500, y: 400 },
  { t: 4.9, s: 1.5, x: 500, y: 400 },
  { t: 5.7, s: 1.45, x: 560, y: 300 },
  { t: 7.1, s: 1.45, x: 560, y: 300 },
  { t: 7.9, s: 1.45, x: 700, y: 420 },
  { t: 10.0, s: 1.45, x: 700, y: 420 },
  { t: 10.8, s: 1.45, x: 800, y: 250 },
  { t: 11.9, s: 1.45, x: 800, y: 250 },
  { t: 12.5, s: 1, x: 640, y: 400 },
  { t: 12.8, s: 1, x: 640, y: 400 },
  { t: 13.5, s: 1.45, x: 1000, y: 200 },
  { t: 14.0, s: 1.45, x: 1000, y: 200 },
  { t: 14.7, s: 1.45, x: 700, y: 400 },
  { t: 17.0, s: 1.45, x: 700, y: 400 },
  { t: 18.0, s: 1, x: 640, y: 400 },
  { t: 21.5, s: 1, x: 640, y: 400 },
];

const smooth = Easing.bezier(0.65, 0, 0.35, 1);
const glide = Easing.bezier(0.45, 0.05, 0.25, 1);

const cameraAt = (t: number) => {
  const ts = CAMERA.map((k) => k.t);
  const s = interpolate(t, ts, CAMERA.map((k) => k.s), { easing: smooth });
  let x = interpolate(t, ts, CAMERA.map((k) => k.x), { easing: smooth });
  let y = interpolate(t, ts, CAMERA.map((k) => k.y), { easing: smooth });
  // visible area in app px is the video frame divided by the render scale
  const k = BASE * s;
  const halfW = 960 / k;
  const halfH = 540 / k;
  // if the frame is bigger than the window on an axis, center it; else keep edges out of view
  const M = 18; // keep the window's rounded corners out of frame
  x = halfW * 2 + 2 * M >= APP_W ? APP_W / 2 : Math.min(Math.max(x, halfW + M), APP_W - halfW - M);
  y = halfH * 2 + 2 * M >= APP_H ? APP_H / 2 : Math.min(Math.max(y, halfH + M), APP_H - halfH - M);
  return { s, x, y };
};

const cursorAt = (t: number) => {
  if (t <= PATH[0].t) return PATH[0];
  const last = PATH[PATH.length - 1];
  if (t >= last.t) return last;
  const i = PATH.findIndex((p, k) => t >= p.t && t < PATH[k + 1].t);
  const a = PATH[i];
  const b = PATH[i + 1];
  const p = glide((t - a.t) / (b.t - a.t));
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  // gentle arc so the motion feels human, not a straight line
  const arc = dist > 1 ? Math.sin(Math.PI * p) * dist * 0.1 : 0;
  const nx = dist > 1 ? -dy / dist : 0;
  const ny = dist > 1 ? dx / dist : 0;
  return { t, x: a.x + dx * p + nx * arc, y: a.y + dy * p + ny * arc };
};

const Cursor = ({ t }: { t: number }) => {
  const pos = cursorAt(t);
  const prev = cursorAt(t - 1 / FPS);
  const speed = Math.hypot(pos.x - prev.x, pos.y - prev.y);
  const blur = Math.min(speed * 0.1, 3.5);
  const opacity = interpolate(t, [1.8, 2.3, 17.0, 17.8], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const press = CLICKS.reduce((acc, c) => Math.min(acc, interpolate(t, [c - 0.06, c + 0.04, c + 0.22], [1, 0.82, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), 1);

  return (
    <>
      {CLICKS.map((c) => {
        const p = (t - c) / 0.65;
        if (p < 0 || p > 1) return null;
        const hot = CLICKS.indexOf(c);
        const at = cursorAt(PATH.filter((w) => w.t >= c - 0.5)[0].t);
        const r = interpolate(p, [0, 1], [6, 44], { easing: Easing.out(Easing.cubic) });
        return (
          <div
            key={hot}
            style={{
              position: "absolute", left: at.x - r, top: at.y - r, width: r * 2, height: r * 2, borderRadius: "50%",
              border: `3px solid ${ACCENT}`, background: "rgba(214,42,31,0.14)", opacity: 1 - p, pointerEvents: "none",
            }}
          />
        );
      })}
      <svg
        width={30} height={32} viewBox="0 0 28 30"
        style={{
          position: "absolute", left: pos.x - 5 * (30 / 28), top: pos.y - 3 * (32 / 30), opacity,
          transform: `scale(${press})`, transformOrigin: `${5 * (30 / 28)}px ${3 * (32 / 30)}px`,
          filter: `blur(${blur}px) drop-shadow(0 3px 4px rgba(0,0,0,0.35))`,
        }}
      >
        <path d="M5 3 L5 24 L10.5 19 L14 27 L17.5 25.5 L14 17.8 L21.5 17.5 Z" fill="#fff" stroke="#111" strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
    </>
  );
};

const Card = ({ t, from, to, children }: { t: number; from: number; to: number; children: React.ReactNode }) => {
  const o = interpolate(t, [from, from + 0.5, to - 0.5, to], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = interpolate(t, [from, from + 0.7], [24, 0], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: o, transform: `translateY(${y}px)`, color: "#f7f3ec", textAlign: "center" }}>
      {children}
    </AbsoluteFill>
  );
};

export const Demo = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cam = cameraAt(t);
  const k = BASE * cam.s;
  const tx = 960 - cam.x * k;
  const ty = 540 - cam.y * k;

  const intro = interpolate(t, [1.2, 2.0], [0, 1], { easing: smooth, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const outro = interpolate(t, [18.2, 19.0], [1, 0], { easing: smooth, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const winOpacity = Math.min(intro, outro);
  const winScale = interpolate(intro, [0, 1], [0.9, 1]) * interpolate(outro, [0, 1], [0.94, 1]);

  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg, #1d1716 0%, #5a1f1a 55%, #b8332a 100%)", fontFamily: dm }}>
      <AbsoluteFill style={{ opacity: winOpacity, transform: `scale(${winScale})` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: APP_W, height: APP_H, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${k})` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 16, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,0.5), 0 8px 24px rgba(0,0,0,0.35)", background: "#f3efe8" }}>
            {SCREENS.map((s, i) => {
              const o = i === 0 ? 1 : interpolate(t, [s.from, s.from + 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return <Img key={s.file} src={staticFile(s.file)} style={{ position: "absolute", inset: 0, width: APP_W, height: APP_H, opacity: o }} />;
            })}
          </div>
          <Cursor t={t} />
        </div>
      </AbsoluteFill>

      <Card t={t} from={0.2} to={1.9}>
        <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: -3 }}>
          Modern Family <span style={{ fontFamily: caveat, color: "#ff8a7a", fontWeight: 700 }}>Moods</span>
        </div>
        <div style={{ fontSize: 38, opacity: 0.8, marginTop: 8 }}>An episode for every mood</div>
      </Card>

      <Card t={t} from={18.9} to={DURATION + 0.5}>
        <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -2 }}>
          Modern Family <span style={{ fontFamily: caveat, color: "#ff8a7a", fontWeight: 700 }}>Moods</span>
        </div>
        <div style={{ fontSize: 40, marginTop: 20, opacity: 0.9 }}>An episode for every mood</div>
      </Card>
    </AbsoluteFill>
  );
};
