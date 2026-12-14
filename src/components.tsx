import { useEffect, useId, useState, type CSSProperties } from "react";
import { Link, useMatch } from "react-router-dom";
import type { Episode } from "./data/types";
import type { MoodId } from "./data/moods";
import { still } from "./lib/recommend";
import { countryName, defaultCountry, fetchProviders, saveCountry, uniqueProviders, type Provider, type SeasonProviders } from "./lib/providers";
import { MOOD_COLORS, LAUGH_CIRCLES, rgb, clipPath, shapeColor, shapePath, type ShapeId } from "./shapes";

// Laugh is a union of circles: stroke each one only where the others don't cover it.
function Rim({ shape, d, id, ...stroke }: { shape: ShapeId; d: string; id: string; stroke: string; strokeWidth: number; strokeOpacity?: number }) {
  const common = { fill: "none", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke", ...stroke } as const;
  if (shape !== "laugh") return <path d={d} {...common} />;
  return (
    <>
      {LAUGH_CIRCLES.map(([cx, cy, r], i) => (
        <g key={i}>
          <mask id={`${id}${i}`} maskUnits="userSpaceOnUse" x="-6" y="-6" width="112" height="112">
            <rect x="-6" y="-6" width="112" height="112" fill="#fff" />
            {LAUGH_CIRCLES.map(([x, y, rr], j) => j !== i && <circle key={j} cx={x} cy={y} r={rr} fill="#000" />)}
          </mask>
          <circle cx={cx} cy={cy} r={r} mask={`url(#${id}${i})`} {...common} />
        </g>
      ))}
    </>
  );
}

// Echo offset direction cycles top-right, top-left, bottom-right, bottom-left.
const ECHO = [[9, -8], [-9, -8], [9, 8], [-9, 8]];

export function MoodShape({ shape, label, index = 0, size = 112, lgSize = size }: {
  shape: ShapeId; label?: string; index?: number; size?: number; lgSize?: number;
}) {
  const rimId = useId();
  const d = shapePath(shape);
  const color = shapeColor(shape);
  const [dx, dy] = ECHO[index % 4];
  const style = {
    "--mood": rgb(color),
    "--s-sm": `${size}px`,
    "--s-lg": `${lgSize}px`,
    "--clip-sm": clipPath(shape, size),
    "--clip-lg": clipPath(shape, lgSize),
  } as CSSProperties;
  return (
    <span className="shape" style={style}>
      <svg className="shape-layer" viewBox="-6 -6 112 112" aria-hidden="true">
        <path d={d} fill={color} fillOpacity={0.95} transform={`translate(${dx} ${dy}) translate(50 50) scale(0.82) translate(-50 -50)`} />
      </svg>
      <span className="shape-glass" />
      <svg className="shape-layer" viewBox="-6 -6 112 112" aria-hidden="true">
        <defs>
          <linearGradient id={rimId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={1} />
            <stop offset="0.45" stopColor="#fff" stopOpacity={0.15} />
            <stop offset="1" stopColor="#fff" stopOpacity={0.9} />
          </linearGradient>
        </defs>
        <Rim shape={shape} d={d} stroke={color} strokeOpacity={0.6} strokeWidth={1} id={`${rimId}o`} />
        {shape === "lonely" && <circle cx={50} cy={50} r={47} fill="none" stroke={color} strokeOpacity={0.7} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />}
        <g transform="translate(50 50) scale(0.965) translate(-50 -50)">
          <Rim shape={shape} d={d} stroke={`url(#${rimId})`} strokeWidth={2} id={`${rimId}i`} />
        </g>
      </svg>
      {label && <span className={`shape-label${shape === "hyped" ? " shape-label-low" : ""}`}>{label}</span>}
    </span>
  );
}

export function Backdrop() {
  const id = useMatch("/mood/:id")?.params.id as MoodId | undefined;
  const tint = id && MOOD_COLORS[id] ? rgb(MOOD_COLORS[id]) : null;
  const style = {
    "--c1": tint ?? "var(--lilac)",
    "--c2": tint ? "var(--lilac)" : "var(--sky)",
    "--c3": tint ?? "var(--pink)",
    "--c4": tint ? "var(--sky)" : "var(--mint)",
  } as CSSProperties;
  return <div className="backdrop" style={style} aria-hidden="true" />;
}

export function SurpriseLink({ className = "" }: { className?: string }) {
  return (
    <Link to="/random" className={`glass glass-btn ${className}`}>
      <MoodShape shape="surprise" size={24} />
      Surprise me
    </Link>
  );
}

export function BackButton() {
  return (
    <Link to="/" aria-label="Back to moods" className="glass glass-btn h-11 w-11 md:h-12 md:w-12">
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
    </Link>
  );
}

// Mobile: back button or small app name. Desktop: both, plus "Surprise me" on the right.
export function TopBar({ back = false, surprise = true }: { back?: boolean; surprise?: boolean }) {
  return (
    <header className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-4">
        {back && <BackButton />}
        <Link to="/" className={`inline-flex min-h-[44px] items-center rounded-lg text-[13px] font-semibold leading-5 text-muted md:text-[17px] md:font-bold md:tracking-[-0.01em] md:text-ink ${back ? "hidden md:inline-flex" : ""}`}>
          Modern Family Moods
        </Link>
      </div>
      {surprise && <SurpriseLink className="hidden h-12 px-6 text-base md:inline-flex" />}
    </header>
  );
}

export function Meta({ ep }: { ep: Episode }) {
  const parts = [`S${ep.season} E${ep.episode}`, <>{ep.rating.toFixed(1)}<span className="sr-only"> rating</span><Star /></>, ep.runtime ? `${ep.runtime} min` : null].filter(Boolean);
  return (
    <span className="flex flex-wrap items-center gap-x-2 text-xs font-semibold uppercase leading-4 tracking-wide text-muted">
      {parts.map((p, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <span aria-hidden="true" className="mr-1 h-[3px] w-[3px] rounded-full bg-current" />}
          {p}
        </span>
      ))}
    </span>
  );
}

function Star() {
  return <svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.6 6 20.9l1.3-6.7-5-4.7 6.8-.8z" /></svg>;
}

// Large still for the top pick: let the browser choose among TMDB sizes.
export function Still({ ep, className, sizes }: { ep: Episode; className: string; sizes: string }) {
  if (!ep.still) return <div className={`${className} bg-[rgb(var(--mood,195_170_245)/0.35)]`} />;
  return (
    <img
      src={still(ep.still, "w780")!}
      srcSet={`${still(ep.still, "w500")} 500w, ${still(ep.still, "w780")} 780w, ${still(ep.still, "w1280")} 1280w`}
      sizes={sizes}
      alt={`Still from ${ep.title}`}
      className={`${className} object-cover`}
    />
  );
}

// Results and Random header: title on the left, big shape top right (overlapping on mobile).
export function PageHeader({ title, subtitle, shape }: { title: string; subtitle: string; shape: ShapeId }) {
  return (
    <div className="relative mt-2 min-h-[100px] md:mb-6 md:mt-8 md:flex md:min-h-0 md:items-center md:justify-between md:gap-4">
      <div className="pointer-events-none absolute -right-6 -top-10 md:static">
        <MoodShape shape={shape} size={156} lgSize={128} />
      </div>
      <div className="relative pt-3.5 md:order-first md:pt-0">
        <h1 className="title">{title}</h1>
        <p className="mt-1 text-[15px] leading-5 text-muted md:mt-2 md:text-lg md:leading-6">{subtitle}</p>
      </div>
    </div>
  );
}

// Where the episode's season streams or can be rented in the chosen country.
export function WhereToWatch({ season }: { season: number }) {
  const [data, setData] = useState<SeasonProviders | null | undefined>();
  const [country, setCountry] = useState(defaultCountry);
  const selectId = useId();

  useEffect(() => {
    let live = true;
    setData(undefined);
    fetchProviders(season).then((d) => live && setData(d), () => live && setData(null));
    return () => { live = false; };
  }, [season]);

  const here = data?.[country];
  const stream = uniqueProviders(here?.flatrate, here?.free, here?.ads);
  const rent = uniqueProviders(here?.rent, here?.buy);
  const countries = [...new Set([country, ...Object.keys(data ?? {})])].sort((a, b) => countryName(a).localeCompare(countryName(b)));

  return (
    <section aria-labelledby={`${selectId}-h`} className="flex flex-col gap-2.5 rounded-[18px] bg-white/40 px-3.5 py-3 md:rounded-[20px] md:px-4 md:py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={`${selectId}-h`} className="text-[15px] font-semibold leading-5">Where to watch Season {season}</h3>
        <label htmlFor={selectId} className="sr-only">Country</label>
        <select
          id={selectId}
          value={country}
          onChange={(e) => { setCountry(e.target.value); saveCountry(e.target.value); }}
          className="min-h-[44px] max-w-full rounded-xl bg-white/70 px-3 text-[15px]"
        >
          {countries.map((c) => <option key={c} value={c}>{countryName(c)}</option>)}
        </select>
      </div>

      {data === undefined ? (
        <p role="status" className="text-[15px] leading-[22px] text-muted">Checking where to watch...</p>
      ) : !stream.length && !rent.length ? (
        <p className="text-[15px] leading-[22px] text-muted">No streaming info for {countryName(country)} yet.</p>
      ) : (
        <>
          <ProviderGroup title="Stream" providers={stream} />
          <ProviderGroup title="Rent or buy" providers={rent} />
        </>
      )}

      <p className="text-[13px] leading-[18px] text-muted">
        {here?.link && <><a href={here.link} target="_blank" rel="noopener" className="text-link underline">See all options on TMDB</a>. </>}
        Availability data by JustWatch.
      </p>
    </section>
  );
}

function ProviderGroup({ title, providers }: { title: string; providers: Provider[] }) {
  if (!providers.length) return null;
  return (
    <div className="flex flex-col gap-1.5">
      <h4 className="text-xs font-semibold uppercase leading-4 tracking-wide text-muted">{title}</h4>
      <ul className="flex flex-wrap gap-x-3 gap-y-2">
        {providers.map((p) => (
          <li key={p.provider_id} className="flex items-center gap-2 text-[15px] leading-5">
            <img src={`https://image.tmdb.org/t/p/w92${p.logo_path}`} alt="" className="h-8 w-8 rounded-lg" loading="lazy" />
            {p.provider_name}
          </li>
        ))}
      </ul>
    </div>
  );
}
