# Mood photos

No photo is in place yet: all 12 moods show a marked stand-in still.
Show stills are studio copyright and no freely licensed set was found.

To add one (only with permission to use it):

1. Save a square crop as `public/photos/<mood>.webp`, about 600x600, under 80 KB.
2. Add it to `src/data/photos.ts`:

```ts
happy: { src: "/photos/happy.webp", sourceUrl: "https://...", license: "...", position: "50% 30%" },
```

Mood ids: happy, sad, angry, stressed, anxious, tired, nostalgic, lonely, romantic, bored, hyped, laugh.
