import { useState } from "react";
import { Link } from "react-router-dom";
import { randomEpisode } from "../lib/recommend";
import { EpisodeCard, btn } from "../components";

export default function RandomPage() {
  const [ep, setEp] = useState(() => randomEpisode());
  return (
    <>
      <Link to="/" className="text-sm underline">← Moods</Link>
      <h1 className="my-2 font-display text-3xl font-extrabold">🎲 Capitulo random</h1>
      {ep ? <EpisodeCard ep={{ ...ep, reason: "" }} /> : <p>Sin datos aun. Carga data/seed.sql en Supabase.</p>}
      <button onClick={() => setEp(randomEpisode(ep?.id))} className={`${btn} mt-4`}>Otro</button>
    </>
  );
}
