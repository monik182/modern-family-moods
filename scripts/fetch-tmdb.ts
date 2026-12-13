import { readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";

const key = parseEnv(readFileSync(".env", "utf8")).TMDB_API_KEY?.trim();
if (!key) throw new Error("TMDB_API_KEY missing");

const BASE = "https://api.themoviedb.org/3";
const get = async (path: string) => {
  const url = new URL(`${BASE}${path}`);
  url.searchParams.set("language", "en-US");
  const headers: Record<string, string> = {};
  // v4 read access tokens are JWTs; v3 API keys go in the query string
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  else url.searchParams.set("api_key", key);
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${path} -> ${res.status}: ${await res.text()}`);
  return res.json();
};

const search = await get("/search/tv?query=Modern%20Family");
const show = search.results.find((r: any) => r.name === "Modern Family");
if (!show) throw new Error("Modern Family not found");
const detail = await get(`/tv/${show.id}`);
console.log(`${detail.name} id=${show.id} seasons=${detail.number_of_seasons}`);

const episodes: any[] = [];
for (const s of detail.seasons.filter((s: any) => s.season_number > 0)) {
  const season = await get(`/tv/${show.id}/season/${s.season_number}`);
  for (const e of season.episodes) {
    episodes.push({
      id: e.id,
      season: e.season_number,
      episode: e.episode_number,
      title: e.name,
      overview: e.overview,
      air_date: e.air_date || null,
      runtime: e.runtime,
      rating: e.vote_average,
      votes: e.vote_count,
      still: e.still_path,
    });
  }
}

writeFileSync("data/episodes.raw.json", JSON.stringify({ show: { id: show.id, name: detail.name, poster: detail.poster_path, backdrop: detail.backdrop_path }, episodes }, null, 2));
console.log(`saved ${episodes.length} episodes`);
