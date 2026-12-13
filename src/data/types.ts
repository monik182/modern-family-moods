import type { MoodId } from "./moods";

export type Scores = Record<MoodId, number>;

export interface Episode {
  id: number;
  season: number;
  episode: number;
  title: string;
  overview: string;
  air_date: string | null;
  runtime: number | null;
  rating: number;
  votes: number;
  still: string | null;
  match: Scores;
  lift: Scores;
  reason: string;
}
