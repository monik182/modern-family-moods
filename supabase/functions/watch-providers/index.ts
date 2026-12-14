import { createClient } from "jsr:@supabase/supabase-js@2";

const SERIES_ID = 1421;
const SEASONS = 11;
const TTL = 24 * 60 * 60 * 1000;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json", "Cache-Control": status === 200 ? "public, max-age=86400" : "no-store" },
  });

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

type Provider = { provider_id: number; provider_name: string; logo_path: string };
const pick = (list?: Provider[]) => list?.map(({ provider_id, provider_name, logo_path }) => ({ provider_id, provider_name, logo_path }));

async function fetchTmdb(season: number) {
  const key = Deno.env.get("TMDB_API_KEY")!.trim();
  const url = new URL(`https://api.themoviedb.org/3/tv/${SERIES_ID}/season/${season}/watch/providers`);
  const headers: Record<string, string> = {};
  // v4 read access tokens are JWTs; v3 API keys go in the query string
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  else url.searchParams.set("api_key", key);
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`TMDB responded ${res.status}`);
  const { results } = await res.json();
  return Object.fromEntries(
    Object.entries(results ?? {}).map(([country, r]: [string, any]) => [
      country,
      { link: r.link, flatrate: pick(r.flatrate), free: pick(r.free), ads: pick(r.ads), rent: pick(r.rent), buy: pick(r.buy) },
    ]),
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  const season = Number(new URL(req.url).searchParams.get("season"));
  if (!Number.isInteger(season) || season < 1 || season > SEASONS) return json({ error: "Invalid season" }, 400);

  const { data: cached } = await db.from("watch_providers").select("data, fetched_at").eq("season", season).maybeSingle();
  if (cached && Date.now() - new Date(cached.fetched_at).getTime() < TTL) return json(cached.data);

  try {
    const data = await fetchTmdb(season);
    await db.from("watch_providers").upsert({ season, data, fetched_at: new Date().toISOString() });
    return json(data);
  } catch (e) {
    if (cached) return json(cached.data);
    return json({ error: (e as Error).message }, 502);
  }
});
