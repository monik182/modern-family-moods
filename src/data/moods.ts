export const MOODS = [
  { id: "happy", label: "Happy", emoji: "😄", color: "bg-yellow-200" },
  { id: "sad", label: "Sad", emoji: "😢", color: "bg-sky-200" },
  { id: "angry", label: "Angry", emoji: "😠", color: "bg-red-200" },
  { id: "stressed", label: "Stressed", emoji: "😵", color: "bg-orange-200" },
  { id: "anxious", label: "Anxious", emoji: "😰", color: "bg-purple-200" },
  { id: "tired", label: "Tired", emoji: "😴", color: "bg-indigo-200" },
  { id: "nostalgic", label: "Nostalgic", emoji: "🥹", color: "bg-amber-200" },
  { id: "lonely", label: "Lonely", emoji: "🫥", color: "bg-slate-200" },
  { id: "romantic", label: "Romantic", emoji: "🥰", color: "bg-pink-200" },
  { id: "bored", label: "Bored", emoji: "🥱", color: "bg-lime-200" },
  { id: "hyped", label: "Hyped", emoji: "🤩", color: "bg-fuchsia-200" },
  { id: "laugh", label: "Want to laugh", emoji: "😂", color: "bg-emerald-200" },
] as const;

export type MoodId = (typeof MOODS)[number]["id"];
export const MOOD_IDS = MOODS.map((m) => m.id) as MoodId[];
export type Mode = "match" | "lift";
