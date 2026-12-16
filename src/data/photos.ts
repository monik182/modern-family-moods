import type { MoodId } from "./moods";

export interface Photo {
  src: string;
  sourceUrl: string;
  originalUrl: string;
  license: string;
  alt: string;
  season: number;
  episode: number;
  episodeTitle: string;
  position?: string;
}

// Authentic TMDB episode photographs, visually reviewed and locally cropped.
// Full provenance, original dimensions and crop coordinates: public/photos/sources.json.
// Copyright stays with the respective rights holders; TMDB is the source, not a CC license.
export const PHOTOS: Partial<Record<MoodId, Photo>> = {
  "happy": {
    "src": "/photos/happy.webp",
    "sourceUrl": "https://www.themoviedb.org/tv/1421-modern-family/season/10/episode/14/images/backdrops",
    "originalUrl": "https://image.tmdb.org/t/p/original/kX8u9uEpIuRz9xS0gu2nkIBlbTk.jpg",
    "license": "TMDB-sourced television still; copyright belongs to the respective rights holders. Not an open-content license.",
    "alt": "Phil Dunphy smiling and clasping his hands excitedly.",
    "season": 10,
    "episode": 14,
    "episodeTitle": "We Need to Talk About Lily"
  },
  "sad": {
    "src": "/photos/sad.webp",
    "sourceUrl": "https://www.themoviedb.org/tv/1421-modern-family/season/11/episode/18/images/backdrops",
    "originalUrl": "https://image.tmdb.org/t/p/original/jXYjecIiWubBfWrTDuMMVem6AkY.jpg",
    "license": "TMDB-sourced television still; copyright belongs to the respective rights holders. Not an open-content license.",
    "alt": "The family sharing a tearful farewell hug in the series finale, with Haley, Gloria, Claire and Mitchell at the center.",
    "season": 11,
    "episode": 18,
    "episodeTitle": "Finale (2)"
  },
  "angry": {
    "src": "/photos/angry.webp",
    "sourceUrl": "https://www.themoviedb.org/tv/1421-modern-family/season/11/episode/1/images/backdrops",
    "originalUrl": "https://image.tmdb.org/t/p/original/c32YHCCcXOxKy7HfT4jS1XjVm7n.jpg",
    "license": "TMDB-sourced television still; copyright belongs to the respective rights holders. Not an open-content license.",
    "alt": "Claire Dunphy confronting Haley with knitted brows and clenched teeth while holding a parenting book.",
    "season": 11,
    "episode": 1,
    "episodeTitle": "New Kids on the Block"
  },
  "stressed": {
    "src": "/photos/stressed.webp",
    "sourceUrl": "https://www.themoviedb.org/tv/1421-modern-family/season/1/episode/19/images/backdrops",
    "originalUrl": "https://image.tmdb.org/t/p/original/qgZGk3hUKyGZJ9x60OMroQczvRS.jpg",
    "license": "TMDB-sourced television still; copyright belongs to the respective rights holders. Not an open-content license.",
    "alt": "Claire Dunphy looking overwhelmed while clutching her phone, with Mitchell and Phil beside her.",
    "season": 1,
    "episode": 19,
    "episodeTitle": "Game Changer"
  },
  "anxious": {
    "src": "/photos/anxious.webp",
    "sourceUrl": "https://www.themoviedb.org/tv/1421-modern-family/season/7/episode/2/images/backdrops",
    "originalUrl": "https://image.tmdb.org/t/p/original/aFqVhHQVN349LyEVzzIqi24icjR.jpg",
    "license": "TMDB-sourced television still; copyright belongs to the respective rights holders. Not an open-content license.",
    "alt": "Mitchell Pritchett looking uneasy with his eyebrows raised and lips tightly drawn.",
    "season": 7,
    "episode": 2,
    "episodeTitle": "The Day Alex Left for College"
  },
  "tired": {
    "src": "/photos/tired.webp",
    "sourceUrl": "https://www.themoviedb.org/tv/1421-modern-family/season/6/episode/19/images/backdrops",
    "originalUrl": "https://image.tmdb.org/t/p/original/nQd3kE8A6pNHFiaIg873mdRMvuX.jpg",
    "license": "TMDB-sourced television still; copyright belongs to the respective rights holders. Not an open-content license.",
    "alt": "Jay Pritchett asleep in a deck chair, wearing a paper crown.",
    "season": 6,
    "episode": 19,
    "episodeTitle": "Grill, Interrupted"
  },
  "nostalgic": {
    "src": "/photos/nostalgic.webp",
    "sourceUrl": "https://www.themoviedb.org/tv/1421-modern-family/season/5/episode/22/images/backdrops",
    "originalUrl": "https://image.tmdb.org/t/p/original/neTfz9qPp6YanrZGk1V1YBBPMYo.jpg",
    "license": "TMDB-sourced television still; copyright belongs to the respective rights holders. Not an open-content license.",
    "alt": "Manny Delgado sitting at the table with a pensive, downcast expression.",
    "season": 5,
    "episode": 22,
    "episodeTitle": "Message Received"
  },
  "lonely": {
    "src": "/photos/lonely.webp",
    "sourceUrl": "https://www.themoviedb.org/tv/1421-modern-family/season/3/episode/21/images/backdrops",
    "originalUrl": "https://image.tmdb.org/t/p/original/h3ad1YrQzAFDYWEEecRtlaKas7b.jpg",
    "license": "TMDB-sourced television still; copyright belongs to the respective rights holders. Not an open-content license.",
    "alt": "Phil Dunphy sitting alone on the sofa with clasped hands and a subdued expression.",
    "season": 3,
    "episode": 21,
    "episodeTitle": "Planes, Trains and Cars"
  },
  "romantic": {
    "src": "/photos/romantic.webp",
    "sourceUrl": "https://www.themoviedb.org/tv/1421-modern-family/season/1/episode/4/images/backdrops",
    "originalUrl": "https://image.tmdb.org/t/p/original/vKkVu42KFX2JEKe9BxeptXF4VAB.jpg",
    "license": "TMDB-sourced television still; copyright belongs to the respective rights holders. Not an open-content license.",
    "alt": "Haley Dunphy smiling affectionately as she cuddles Dylan on the sofa.",
    "season": 1,
    "episode": 4,
    "episodeTitle": "The Incident"
  },
  "bored": {
    "src": "/photos/bored.webp",
    "sourceUrl": "https://www.themoviedb.org/tv/1421-modern-family/season/8/episode/14/images/backdrops",
    "originalUrl": "https://image.tmdb.org/t/p/original/ysoezvavABJ5t4bi8RNhaPnOu8n.jpg",
    "license": "TMDB-sourced television still; copyright belongs to the respective rights holders. Not an open-content license.",
    "alt": "Alex Dunphy looking unimpressed, with her finger resting against her lips.",
    "season": 8,
    "episode": 14,
    "episodeTitle": "Heavy Is the Head"
  },
  "hyped": {
    "src": "/photos/hyped.webp",
    "sourceUrl": "https://www.themoviedb.org/tv/1421-modern-family/season/9/episode/14/images/backdrops",
    "originalUrl": "https://image.tmdb.org/t/p/original/jkBROPbw9m19GROnRrHC3fTcyF3.jpg",
    "license": "TMDB-sourced television still; copyright belongs to the respective rights holders. Not an open-content license.",
    "alt": "Cameron Tucker and Mitchell Pritchett celebrating with open mouths and an exuberant gesture.",
    "season": 9,
    "episode": 14,
    "episodeTitle": "Written in the Stars"
  },
  "laugh": {
    "src": "/photos/laugh.webp",
    "sourceUrl": "https://www.themoviedb.org/tv/1421-modern-family/season/7/episode/3/images/backdrops",
    "originalUrl": "https://image.tmdb.org/t/p/original/jmVUZSytcR4yQPiGgsbGdS7O49L.jpg",
    "license": "TMDB-sourced television still; copyright belongs to the respective rights holders. Not an open-content license.",
    "alt": "Gloria Pritchett beaming with a broad, amused smile.",
    "season": 7,
    "episode": 3,
    "episodeTitle": "The Closet Case"
  }
};
