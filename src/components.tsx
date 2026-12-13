import type { Episode } from "./data/types";
import { still } from "./lib/recommend";

export function EpisodeCard({ ep }: { ep: Episode }) {
  const img = still(ep.still);
  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200 sm:flex">
      {img && <img src={img} alt="" className="h-40 w-full object-cover sm:h-auto sm:w-56" loading="lazy" />}
      <div className="p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
          T{ep.season} E{ep.episode} · {ep.rating.toFixed(1)} ★{ep.runtime ? ` · ${ep.runtime} min` : ""}
        </p>
        <h3 className="font-display text-lg font-extrabold">{ep.title}</h3>
        <p className="mt-1 text-sm text-stone-600">{ep.overview}</p>
        {ep.reason && <p className="mt-2 text-sm italic text-amber-700">{ep.reason}</p>}
      </div>
    </article>
  );
}

export const btn = "rounded-full bg-stone-900 px-5 py-2 text-sm font-semibold text-white hover:bg-stone-700";
