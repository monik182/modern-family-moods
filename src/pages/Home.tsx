import { useMemo, type CSSProperties, type MouseEvent } from "react";
import { Link, Navigate, useMatch } from "react-router-dom";
import { MOODS, type MoodId } from "../data/moods";
import { PHOTOS } from "../data/photos";
import { recommend } from "../lib/recommend";
import { Polaroid, ShuffleIcon, type Picture } from "../components";
import Reveal from "../Reveal";

// Hand-placed: rotation in degrees and masking tape colour, so no two neighbours match.
const PLACEMENT: [number, string?][] = [
  [-3.5, "pink"], [1.5], [-1], [2.5, "yellow"], [-2], [3.5, "mint"],
  [2], [-3, "lilac"], [1], [-2.5], [3, "pink"], [-1.5],
];

// One picture per mood; stand-ins never repeat an episode.
function usePictures() {
  return useMemo(() => {
    const used = new Set<number>();
    return Object.fromEntries(MOODS.map((m) => {
      const photo = PHOTOS[m.id];
      if (photo) return [m.id, { src: photo.src, position: photo.position }];
      const ep = recommend(m.id, "match", 20).find((e) => e.still && !used.has(e.id));
      if (ep) used.add(ep.id);
      return [m.id, { still: ep?.still ?? null, standIn: true }];
    })) as Record<MoodId, Picture>;
  }, []);
}

// Where the clicked photograph sits, so the reveal can lift it from there.
export interface Origin { x: number; y: number; width: number; rotate: number }

export default function Home() {
  const pictures = usePictures();
  const id = useMatch("/mood/:id")?.params.id;
  const mood = MOODS.find((m) => m.id === id);
  const random = !!useMatch("/random");

  const pick = (rotate: number) => (e: MouseEvent<HTMLAnchorElement>) => {
    const el = e.currentTarget;
    const box = el.getBoundingClientRect();
    el.dataset.origin = JSON.stringify({ x: box.x + box.width / 2, y: box.y + box.height / 2, width: el.offsetWidth, rotate } satisfies Origin);
  };

  if (id && !mood) return <Navigate to="/" replace />;

  return (
    <>
      <header className="flex items-center justify-between gap-3">
        <Link to="/" className="brand">
          <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="none">
            <path d="M6 7.5 26.5 5.5 27 25.5 7 27Z" stroke="#d62f25" strokeWidth="3" strokeLinejoin="round" />
          </svg>
          Modern Family Moods
        </Link>
        <Link to="/random" className="btn btn-dark" data-surprise>
          <ShuffleIcon />
          Surprise me
        </Link>
      </header>

      <div className="mt-6 text-center lg:mt-2">
        <h1 className="headline">
          How are you{" "}
          <span className="relative inline-block whitespace-nowrap">
            feeling?
            <svg aria-hidden="true" className="underline-mark" viewBox="0 0 300 24" preserveAspectRatio="none" fill="none">
              <path d="M4 15C70 7 170 4 282 9M46 20C120 13 200 13 296 18" pathLength="1" />
            </svg>
          </span>
        </h1>
        <p className="mt-4 text-[17px] text-muted md:text-xl">Pick a mood for a Modern Family episode.</p>
      </div>

      <ul className="mood-grid">
        {MOODS.map((m, i) => {
          const [rotate, tape] = PLACEMENT[i];
          return (
            <li key={m.id} style={{ "--r": `${rotate}deg` } as CSSProperties}>
              <Link
                to={`/mood/${m.id}`}
                data-mood={m.id}
                className={`card-link ${mood?.id === m.id ? "invisible" : ""}`}
                onClick={pick(rotate)}
              >
                <Polaroid picture={pictures[m.id]} label={m.label} tape={tape} />
              </Link>
            </li>
          );
        })}
      </ul>

      {(mood || random) && <Reveal key={mood?.id ?? "random"} mood={mood} picture={mood && pictures[mood.id]} />}
    </>
  );
}
