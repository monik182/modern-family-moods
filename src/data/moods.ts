export const MOODS = [
  { id: "happy", label: "Feliz", emoji: "😄", color: "bg-yellow-200" },
  { id: "sad", label: "Triste", emoji: "😢", color: "bg-sky-200" },
  { id: "angry", label: "Enojada", emoji: "😠", color: "bg-red-200" },
  { id: "stressed", label: "Estresada", emoji: "😵", color: "bg-orange-200" },
  { id: "anxious", label: "Ansiosa", emoji: "😰", color: "bg-purple-200" },
  { id: "tired", label: "Cansada", emoji: "😴", color: "bg-indigo-200" },
  { id: "nostalgic", label: "Nostalgica", emoji: "🥹", color: "bg-amber-200" },
  { id: "lonely", label: "Sola", emoji: "🫥", color: "bg-slate-200" },
  { id: "romantic", label: "Romantica", emoji: "🥰", color: "bg-pink-200" },
  { id: "bored", label: "Aburrida", emoji: "🥱", color: "bg-lime-200" },
  { id: "hyped", label: "Con energia", emoji: "🤩", color: "bg-fuchsia-200" },
  { id: "laugh", label: "Quiero reir", emoji: "😂", color: "bg-emerald-200" },
] as const;

export type MoodId = (typeof MOODS)[number]["id"];
export const MOOD_IDS = MOODS.map((m) => m.id) as MoodId[];
export type Mode = "match" | "lift";
