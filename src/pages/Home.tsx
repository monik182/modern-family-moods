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
      if (photo) return [m.id, { src: photo.src, position: photo.position, alt: photo.alt, sourceUrl: photo.sourceUrl, originalUrl: photo.originalUrl }];
      const ep = recommend(m.id, "match", 20).find((e) => e.still && !used.has(e.id));
      if (ep) used.add(ep.id);
      return [m.id, { still: ep?.still ?? null, standIn: true, alt: ep ? `Temporary episode still from ${ep.title}; character photo pending` : "Character photo pending", sourceUrl: ep ? `https://www.themoviedb.org/tv/1421/season/${ep.season}/episode/${ep.episode}` : undefined }];
    })) as Record<MoodId, Picture>;
  }, [PHOTOS]);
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
      <header className="site-header">
        <Link to="/" className="brand">
          <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="none">
            <path d="M6 7.5 26.5 5.5 27 25.5 7 27Z" stroke="#d62f25" strokeWidth="3" strokeLinejoin="round" />
          </svg>
          <span>Modern Family <span className="brand-moods">Moods</span></span>
        </Link>
        <Link to="/random" className="btn btn-dark" data-surprise>
          <ShuffleIcon />
          Surprise me
        </Link>
      </header>

      <section className="hero" aria-labelledby="mood-heading">
        <p className="eyebrow">Good days. Bad days. Dunphy days.</p>
        <h1 id="mood-heading" className="headline">
          How are you{" "}
          <span className="relative inline-block whitespace-nowrap">
            feeling?
            <svg aria-hidden="true" className="underline-mark" viewBox="0 0 300 24" preserveAspectRatio="none" fill="none">
              <path d="M4 15C70 7 170 4 282 9M46 20C120 13 200 13 296 18" pathLength="1" />
            </svg>
          </span>
        </h1>
        <p className="hero-subtitle">Pick a mood for a Modern Family episode.</p>
      </section>

      <section className="collection" aria-label="Choose your mood">
        <div className="collection-heading">
        <span className="collection-index">The mood collection <span aria-hidden="true"> / </span> 01–12</span>
        <span className="collection-note hand" aria-hidden="true">There's an episode for that.
          <svg width="39" height="32" viewBox="0 0 39 32" fill="none"><path d="M3 3c18-4 29 6 24 24m-8-7 8 8 9-7" /></svg>
        </span>
      </div>
      <ul className="mood-grid" aria-labelledby="mood-heading">
        {MOODS.map((m, i) => {
          const [rotate, tape] = PLACEMENT[i];
          return (
            <li key={m.id} style={{ "--r": `${rotate}deg`, "--i": i } as CSSProperties}>
              <Link
                to={`/mood/${m.id}`}
                data-mood={m.id}
                className={`card-link ${mood?.id === m.id ? "invisible" : ""}`}
                aria-label={m.id === "laugh" ? "Want to laugh? Find an episode" : `Feeling ${m.label.toLowerCase()}? Find an episode`}
                onClick={pick(rotate)}
              >
                <Polaroid picture={pictures[m.id]} label={m.label} tape={tape} />
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="album-end">
        <p className="hand"><svg aria-hidden="true" viewBox="0 0 28 26" width="21" height="20"><path d="M14 23S1 15 3 7c2-7 10-5 11 0 2-6 10-6 11 0 2 7-11 16-11 16Z" /></svg> Same family. Every feeling.</p>
        <span>12 moods. One wonderfully imperfect family.</span>
      </div>
      </section>

      <details className="photo-notes">
        <summary>About the photographs</summary>
        <p>Real episodes. Familiar faces. These Modern Family photographs were selected from TMDB and cropped to capture each mood. Expressions are unaltered. Copyright belongs to the respective rights holders.</p>
        <ul>{MOODS.map((m) => <li key={m.id}>
          <span>{m.label}</span>
          {pictures[m.id].sourceUrl ? <a href={pictures[m.id].sourceUrl} target="_blank" rel="noreferrer">{pictures[m.id].standIn ? "Temporary episode image source" : "Source episode"} ↗</a> : <span>Photo pending</span>}
          {pictures[m.id].originalUrl && <a href={pictures[m.id].originalUrl} target="_blank" rel="noreferrer">Original image ↗</a>}
        </li>)}</ul>
      </details>

      {(mood || random) && <Reveal key={mood?.id ?? "random"} mood={mood} picture={mood && pictures[mood.id]} />}
    </>
  );
}
