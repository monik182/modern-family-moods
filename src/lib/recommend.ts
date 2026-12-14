import type { Episode } from "../data/types";
import type { MoodId, Mode } from "../data/moods";

let episodes: Episode[] = [];

export async function loadEpisodes() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Missing VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env");
  const res = await fetch(`${url}/rest/v1/episodes?select=*`, { headers: { apikey: key } });
  if (!res.ok) throw new Error(`Supabase responded ${res.status}`);
  episodes = await res.json();
}

export function recommend(mood: MoodId, mode: Mode, limit = 8): Episode[] {
  return [...episodes]
    .sort((a, b) => b[mode][mood] - a[mode][mood] || b.rating - a.rating)
    .slice(0, limit);
}

export function randomEpisode(exclude?: number): Episode | undefined {
  const pool = episodes.length > 1 ? episodes.filter((e) => e.id !== exclude) : episodes;
  return pool[Math.floor(Math.random() * pool.length)];
}

export const still = (path: string | null, size = "w500") => (path ? `https://image.tmdb.org/t/p/${size}${path}` : null);
