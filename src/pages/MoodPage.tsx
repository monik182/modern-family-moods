import { useMemo, useState, type CSSProperties } from "react";
import { Link, useParams } from "react-router-dom";
import { MOODS, type Mode, type MoodId } from "../data/moods";
import { recommend, still } from "../lib/recommend";
import { Meta, PageHeader, Still, TopBar, WhereToWatch } from "../components";
import { MOOD_COLORS, rgb } from "../shapes";

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

// Only moods where "lift me out of it" vs "stay in it" is a real choice.
const TOGGLE_MOODS: MoodId[] = ["sad", "angry", "stressed", "anxious", "lonely"];

export default function MoodPage() {
  const { id } = useParams();
  const mood = MOODS.find((m) => m.id === id);
  const hasToggle = !!mood && TOGGLE_MOODS.includes(mood.id);
  const [chosenMode, setChosenMode] = useState<Mode>("lift");
  const mode: Mode = hasToggle ? chosenMode : "match";
  const [page, setPage] = useState(0);
  const [top, setTop] = useState(0);
  const [open, setOpen] = useState(false);

  const pool = useMemo(() => (mood ? shuffle(recommend(mood.id as MoodId, mode, 20)) : []), [mood, mode]);
  const batch = Array.from({ length: Math.min(3, pool.length) }, (_, i) => pool[(page * 3 + i) % pool.length]);
  const pick = batch[top];
  const backups = batch.filter((_, i) => i !== top);

  const show = (next: () => void) => { next(); setTop(0); setOpen(false); };

  if (!mood) {
    return (
      <>
        <TopBar back />
        <div className="glass mt-6 rounded-[26px] p-6">
          <p>That mood doesn&apos;t exist. <Link to="/" className="text-link underline">Pick another one</Link></p>
        </div>
      </>
    );
  }

  const style = { "--mood": rgb(MOOD_COLORS[mood.id as MoodId]) } as CSSProperties;

  return (
    <div style={style}>
      <TopBar back />

      <PageHeader title={mood.label} subtitle="One top pick, two backups." shape={mood.id as MoodId} />

      {hasToggle && (
        <div className="glass mt-2 flex rounded-full p-1 md:mb-6 md:mt-0 md:max-w-sm" role="group" aria-label="Recommendation style">
          {([["lift", "Lift my mood"], ["match", "Stay in the mood"]] as const).map(([m, label]) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => show(() => { setChosenMode(m); setPage(0); })}
              className={`min-h-[44px] flex-1 rounded-full px-4 text-[15px] font-semibold transition-[background-color,box-shadow] duration-200 ${mode === m ? "bg-white/90 shadow-[0_4px_14px_rgba(70,60,130,0.14)]" : "text-muted hover:bg-white/40"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {!pick ? (
        <div className="glass mt-3 rounded-[26px] p-6 text-muted">No episodes yet. Load data/seed.sql into Supabase.</div>
      ) : (
        <div className="mt-2 flex flex-wrap items-start gap-3 md:gap-6">
          <article className="glass flex min-w-0 flex-[999_1_640px] flex-col rounded-[30px] p-2 md:flex-row md:gap-6 md:rounded-[36px] md:p-3">
            <Still ep={pick} sizes="(min-width: 768px) 50vw, 100vw" className="h-[200px] w-full rounded-[22px] md:h-[440px] md:w-1/2 md:rounded-[26px]" />
            <div className="flex min-w-0 flex-1 flex-col gap-2 px-2 pt-3 md:gap-3.5 md:p-4 md:pl-0">
              <Meta ep={pick} />
              <h2 className="text-[22px] font-bold leading-7 tracking-[-0.015em] md:text-[30px] md:leading-9">{pick.title}</h2>
              {pick.reason && (
                <p className="rounded-[18px] bg-[rgb(var(--mood)/0.24)] px-3.5 py-3 text-[15px] leading-[21px] md:rounded-[20px] md:px-4 md:py-3.5 md:text-[17px] md:leading-[25px]">
                  {pick.reason}
                </p>
              )}
              <p id="synopsis" className={`${open ? "" : "hidden"} text-[15px] leading-[22px] text-muted md:block md:leading-[23px]`}>{pick.overview}</p>
              <button
                type="button"
                aria-expanded={open}
                aria-controls="synopsis"
                onClick={() => setOpen((o) => !o)}
                className="text-link min-h-[44px] self-start rounded-lg text-[15px] md:hidden"
              >
                {open ? "Hide the synopsis" : "Read the synopsis"}
              </button>
              <WhereToWatch season={pick.season} />
            </div>
          </article>

          <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-3 md:gap-4">
            {backups.length > 0 && (
              <ul className="glass rounded-[26px] px-3 md:rounded-[30px] md:px-4">
                {backups.map((ep) => (
                  <li key={ep.id} className="border-b border-[rgba(47,44,79,0.12)] last:border-0">
                    <button
                      type="button"
                      aria-label={`${ep.title}: make this the top pick`}
                      onClick={() => { setTop(batch.indexOf(ep)); setOpen(false); }}
                      className="group flex w-full items-center gap-3 rounded-2xl py-3 text-left md:py-4"
                    >
                      {ep.still
                        ? <img src={still(ep.still, "w300")!} alt="" className="h-[72px] w-[72px] shrink-0 rounded-2xl object-cover" loading="lazy" />
                        : <span className="h-[72px] w-[72px] shrink-0 rounded-2xl bg-[rgb(var(--mood)/0.35)]" />}
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <Meta ep={ep} />
                        <span className="text-[17px] font-semibold leading-[22px]">{ep.title}</span>
                        {ep.reason && <span className="line-clamp-2 text-[13px] leading-[18px] text-muted">{ep.reason}</span>}
                      </span>
                      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-0.5"><path d="M9 5l7 7-7 7" /></svg>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {pool.length > 3 && (
              <button type="button" onClick={() => show(() => setPage((p) => p + 1))} className="glass glass-btn h-14 w-full text-[17px]">
                Show me 3 others
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
