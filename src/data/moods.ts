export const MOODS = [
  { id: "happy", label: "Happy" },
  { id: "sad", label: "Sad" },
  { id: "angry", label: "Angry" },
  { id: "stressed", label: "Stressed" },
  { id: "anxious", label: "Anxious" },
  { id: "tired", label: "Tired" },
  { id: "nostalgic", label: "Nostalgic" },
  { id: "lonely", label: "Lonely" },
  { id: "romantic", label: "Romantic" },
  { id: "bored", label: "Bored" },
  { id: "hyped", label: "Hyped" },
  { id: "laugh", label: "Want to laugh" },
] as const;

export type MoodId = (typeof MOODS)[number]["id"];
export const MOOD_IDS = MOODS.map((m) => m.id) as MoodId[];
export type Mode = "match" | "lift";
