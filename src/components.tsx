import { useEffect, useId, useState } from "react";
import type { Episode } from "./data/types";
import { still } from "./lib/recommend";
import { countryName, defaultCountry, fetchProviders, saveCountry, uniqueProviders, type Provider, type SeasonProviders } from "./lib/providers";

export interface Picture {
  src?: string; // local photo
  still?: string | null; // TMDB path
  position?: string;
  standIn?: boolean;
}

export function Polaroid({ picture, label, tape }: { picture: Picture; label: string; tape?: string }) {
  const src = picture.src ?? still(picture.still ?? null, "w500");
  return (
    <span className="polaroid paper">
      {tape && <span className={`tape tape-${tape}`} aria-hidden="true" />}
      <span className="photo">
        {src
          ? <img src={src} alt="" style={{ objectPosition: picture.position }} draggable={false} />
          : <span className="hand flex h-full items-center justify-center p-2 text-center text-muted">Photo missing</span>}
        {picture.standIn && <span className="stand-in">stand-in still</span>}
      </span>
      <span className="caption hand">
        <span className="relative px-[0.5em]">
          {label}
          <svg aria-hidden="true" className="circle-mark" viewBox="0 0 120 50" preserveAspectRatio="none" fill="none">
            <path d="M84 6C50-1 6 8 5 26s36 21 64 19c28-2 47-10 46-23C114 9 88 2 52 6" pathLength="1" />
          </svg>
        </span>
      </span>
    </span>
  );
}

export function ShuffleIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c1.8 0 3-1.300 4-3M13.500 10c1-1.700 2.200-3 4-3H21M18 4l3 3-3 3M18 14l3 3-3 3" />
    </svg>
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
    <section aria-labelledby={`${selectId}-h`} className="mt-4 flex flex-col gap-2.5 border-t-2 border-dashed border-black/15 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={`${selectId}-h`} className="text-[15px] font-semibold leading-5">Where to watch Season {season}</h3>
        <label htmlFor={selectId} className="sr-only">Country</label>
        <select
          id={selectId}
          value={country}
          onChange={(e) => { setCountry(e.target.value); saveCountry(e.target.value); }}
          className="min-h-[44px] max-w-full rounded-sm border border-black/25 bg-white px-3 text-[15px]"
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
        {here?.link && <><a href={here.link} target="_blank" rel="noopener" className="font-semibold underline">See all options on TMDB</a>. </>}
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
            <img src={`https://image.tmdb.org/t/p/w92${p.logo_path}`} alt="" className="h-8 w-8 rounded" loading="lazy" />
            {p.provider_name}
          </li>
        ))}
      </ul>
    </div>
  );
}
