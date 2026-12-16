import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import type { MOODS, Mode, MoodId } from "./data/moods";
import { randomEpisode, recommend } from "./lib/recommend";
import { Meta, Polaroid, ShuffleIcon, Still, WhereToWatch, type Picture } from "./components";
import type { Origin } from "./pages/Home";

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

// Only moods where "lift me out of it" vs "stay in it" is a real choice.
const TOGGLE_MOODS: MoodId[] = ["sad", "angry", "stressed", "anxious", "lonely"];

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const readOrigin = (selector: string): Origin | null => {
  const raw = document.querySelector<HTMLElement>(selector)?.dataset.origin;
  return raw ? JSON.parse(raw) : null;
};

type Mood = (typeof MOODS)[number];

export default function Reveal({ mood, picture }: { mood?: Mood; picture?: Picture }) {
  const navigate = useNavigate();
  const fromApp = useLocation().key !== "default";
  const dialog = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const flight = useRef<Animation>(undefined);
  const closing = useRef(false);
  const source = mood ? `[data-mood="${mood.id}"]` : "[data-surprise]";

  const hasToggle = !!mood && TOGGLE_MOODS.includes(mood.id);
  const [chosenMode, setChosenMode] = useState<Mode>("lift");
  const mode: Mode = hasToggle ? chosenMode : "match";
  const pool = useMemo(() => (mood ? shuffle(recommend(mood.id, mode, 20)) : []), [mood, mode]);
  const [index, setIndex] = useState(0);
  const [randomPick, setRandomPick] = useState(() => (mood ? undefined : randomEpisode()));
  const ep = mood ? pool[index % pool.length] : randomPick;
  const others = mood ? [1, 2].filter((n) => n < pool.length).map((n) => (index + n) % pool.length) : [];

  useLayoutEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
    const el = card.current!;
    if (reducedMotion()) {
      flight.current = el.animate([{ opacity: 1 }, { opacity: 1 }], 1);
    } else {
      // Start as the small photograph (front face) where it was clicked, land showing the back.
      const origin = readOrigin(source);
      const box = el.getBoundingClientRect();
      let from = "translateY(40px) scale(0.85) perspective(1600px) rotateY(-180deg)";
      if (origin && front.current) {
        const dx = origin.x - (box.x + box.width / 2);
        const dy = origin.y - (box.y + box.height / 2);
        from = `translate(${dx}px, ${dy}px) rotate(${origin.rotate}deg) scale(${origin.width / front.current.offsetWidth}) perspective(1600px) rotateY(-180deg)`;
      }
      flight.current = el.animate(
        [
          { transform: from, offset: 0 },
          { transform: "translate(0, 0) rotate(-2deg) scale(1.1) perspective(1600px) rotateY(-180deg)", offset: .48 },
          { transform: "translate(0, 0) rotate(0deg) scale(1) perspective(1600px) rotateY(0deg)", offset: 1 },
        ],
        { duration: 950, easing: "cubic-bezier(.22,.75,.22,1)", fill: "backwards" },
      );
    }
    return () => flight.current?.cancel();
  }, [source]);

  // Hand focus back to the photograph, also when the browser's back button closes the card.
  useEffect(() => () => {
    setTimeout(() => document.querySelector<HTMLElement>(source)?.focus({ preventScroll: true }));
  }, [source]);

  const leave = () => (fromApp ? navigate(-1) : navigate("/", { replace: true }));
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const a = flight.current;
    if (!a || reducedMotion()) return leave();
    a.onfinish = leave;
    a.updatePlaybackRate(1.6);
    a.effect!.updateTiming({ fill: "both" });
    a.reverse();
  };

  const another = () => (mood ? setIndex((i) => i + 1) : setRandomPick(randomEpisode(ep?.id)));

  return (
    <dialog
      ref={dialog}
      className="reveal"
      aria-label={mood ? `An episode for feeling ${mood.label}` : "A surprise episode"}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div ref={card} className="flipper">
        <div className="face-front" aria-hidden="true">
          <div ref={front} className="w-[220px]">
            <Polaroid picture={picture ?? { still: ep?.still ?? null }} label={mood?.label ?? "Surprise!"} tape="yellow" />
          </div>
        </div>

        <article className="face-back paper">
          <span className="tape tape-pink" aria-hidden="true" />
          <div className="flex items-center justify-between gap-3">
            <p className="hand text-2xl">{mood ? `Feeling: ${mood.label}` : "Surprise!"}</p>
            <button type="button" onClick={close} className="btn btn-plain">Back to moods</button>
          </div>
          <p className="episode-eyebrow">A little something for your mood</p>

          {hasToggle && (
            <div className="mt-2 flex gap-4" role="group" aria-label="Recommendation style">
              {([["lift", "Lift my mood"], ["match", "Stay in the mood"]] as const).map(([m, label]) => (
                <button key={m} type="button" aria-pressed={mode === m} className="toggle" onClick={() => { setChosenMode(m); setIndex(0); }}>
                  {label}
                </button>
              ))}
            </div>
          )}

          {!ep ? (
            <p className="mt-4 text-muted">No episodes found for this mood yet. Try another mood or let us surprise you.</p>
          ) : (
            <>
              <div key={ep.id} className="swap mt-3 grid gap-5 md:grid-cols-2">
                <div className="print self-start">
                  <Still ep={ep} className="aspect-video w-full" />
                </div>
                <div className="flex min-w-0 flex-col gap-3">
                  <h2 className="text-[26px] font-extrabold leading-8 tracking-[-0.02em]" aria-live="polite">{ep.title}</h2>
                  <Meta ep={ep} />
                  {mood && ep.reason && <p className="hand text-xl leading-7 text-red">{ep.reason}</p>}
                  <p className="text-[15px] leading-6">{ep.overview}</p>
                  <button type="button" onClick={another} className="btn btn-dark self-start">
                    <ShuffleIcon />
                    Another one
                  </button>
                </div>
              </div>

              {others.length > 0 && (
                <p className="mt-4 flex flex-wrap items-center gap-x-4 text-[15px]">
                  <span className="hand text-xl">Also good:</span>
                  {others.map((n) => (
                    <button key={pool[n].id} type="button" onClick={() => setIndex(n)} className="min-h-[44px] text-left font-semibold underline decoration-red decoration-2 underline-offset-4">
                      {pool[n].title}
                    </button>
                  ))}
                </p>
              )}

              <WhereToWatch season={ep.season} />
            </>
          )}
        </article>
      </div>
    </dialog>
  );
}
