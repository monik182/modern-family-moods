import type { MoodId } from "./moods";

export interface Photo {
  src: string; // file in public/photos/
  sourceUrl: string;
  license: string;
  position?: string; // CSS object-position to keep the face in the crop
}

// A mood without an entry shows a stand-in: a TMDB still of one of its top episodes.
// See public/photos/README.md.
export const PHOTOS: Partial<Record<MoodId, Photo>> = {};
