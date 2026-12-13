import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MOODS, type Mode, type MoodId } from "../data/moods";
import { recommend } from "../lib/recommend";
import { EpisodeCard, btn } from "../components";

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

export default function MoodPage() {
  const { id } = useParams();
  const mood = MOODS.find((m) => m.id === id);
  const [mode, setMode] = useState<Mode>("lift");
  const [seed, setSeed] = useState(0);

  const picks = useMemo(
    () => (mood ? shuffle(recommend(mood.id as MoodId, mode, 20)).slice(0, 6) : []),
    [mood, mode, seed]
  );

  if (!mood) return <p>Mood no encontrado. <Link to="/" className="underline">Volver</Link></p>;

  const tab = (m: Mode, label: string) => (
    <button onClick={() => setMode(m)} className={`rounded-full px-4 py-2 text-sm font-semibold ${mode === m ? "bg-stone-900 text-white" : "bg-white ring-1 ring-stone-300"}`}>
      {label}
    </button>
  );

  return (
    <>
      <Link to="/" className="text-sm underline">← Moods</Link>
      <h1 className="mt-2 font-display text-3xl font-extrabold">{mood.emoji} {mood.label}</h1>
      <div className="my-4 flex flex-wrap gap-2">
        {tab("lift", "Subirme el animo")}
        {tab("match", "Quedarme en el mood")}
        <button onClick={() => setSeed((s) => s + 1)} className={`${btn} ml-auto`}>Otras opciones</button>
      </div>
      <div className="space-y-4">
        {picks.length ? picks.map((e) => <EpisodeCard key={e.id} ep={e} />) : <p>Sin datos aun. Carga data/seed.sql en Supabase.</p>}
      </div>
    </>
  );
}
