import { Link } from "react-router-dom";
import { MOODS } from "../data/moods";

export default function Home() {
  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">How are you feeling today?</h1>
      <p className="mb-6 text-stone-600">Pick a mood and I&apos;ll tell you which episode to watch.</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {MOODS.map((m) => (
          <Link key={m.id} to={`/mood/${m.id}`} className={`${m.color} rounded-2xl p-4 text-center transition hover:scale-105`}>
            <div className="text-3xl">{m.emoji}</div>
            <div className="mt-1 font-semibold">{m.label}</div>
          </Link>
        ))}
      </div>
      <Link to="/random" className="mt-8 block rounded-2xl bg-stone-900 p-5 text-center font-display text-xl font-extrabold text-white hover:bg-stone-700">
        🎲 Surprise me with any episode
      </Link>
    </>
  );
}
