# Modern Family Moods

An episode recommender for Modern Family, based on your mood.

**Live app:** https://modern-family-moods.monik182.workers.dev/

![Modern Family Moods home screen](shots/01-home.png)

## Why I built it

This is a small project I have wanted to build for a long time. Modern Family is one of my favorite shows, and I always felt it has an episode for absolutely every mood you can be in: the day you are sad, the day you need to laugh without thinking, the day you are in a bad mood, the day you want something nostalgic.

The idea was simple: instead of opening the show and deciding what to watch, you pick how you feel and the app tells you which episode to put on.

It is a simple app, but I had a lot of fun building it.

## How it works

1. **Pick a mood.** There are 12: happy, sad, angry, stressed, anxious, tired, nostalgic, lonely, romantic, bored, hyped and want to laugh.
2. **Pick what you want to do with that mood.** Each mood has two modes:
   - *Lift my mood*: episodes that cheer you up.
   - *Stay in the mood*: episodes that match what you feel (if you are sad, an emotional one).
3. **Get an episode** with a short line explaining why it fits your mood. If it does not convince you, ask for another one.

On top of that there is **Surprise me**, a randomizer that ignores the mood and picks any episode from the show.

| Lift my mood | Stay in the mood | Surprise me |
| --- | --- | --- |
| ![Lift my mood](shots/02-sad-lift.png) | ![Stay in the mood](shots/03-sad-stay.png) | ![Surprise me randomizer](shots/06-random.png) |

## The technical side

Under the hood the app is static: all the intelligence is processed once, before anyone uses it.

**1. Initial load from TMDB.** A script pulls all the show's information from the TMDB API: the 11 seasons and 250 episodes, with title, synopsis, air date, runtime and rating.

**2. Mood extraction with Claude.** Each synopsis is processed with Claude, which returns a score from 0 to 1 for each of the 12 moods for every episode, in two versions: how well it fits staying in that mood, and how much it helps lift it. It also generates the short line that explains the recommendation. The output is validated against a schema before it is saved, and the process can be resumed in batches.

**3. Database on Supabase.** Each episode is stored with its TMDB information, its mood scores and its short line. The table has Row Level Security enabled and a single public read policy, so the app can only read, never write.

**4. Recommendation.** Picking a mood and a mode means sorting the episodes by their score, with the TMDB rating as a tiebreaker, and showing one of the best. There are no model calls while a person uses the app, so it is fast and has no per-visit cost.

**5. Published.** The app is public and runs on Cloudflare, at the link above.

### Stack

- Vite, React and TypeScript on the front end
- Tailwind for styling
- TMDB as the data source
- Claude to classify the moods
- Supabase (Postgres with RLS) as the database
- Cloudflare for hosting

## What I took away

- For a problem like this, you do not need a live AI backend. Using the model once to enrich the data and then serving everything from a simple database is cheaper, faster and easier to maintain.
- TMDB has no mood data, and that is where an LLM helps: turning free text (the synopsis) into structured data that can be sorted.
- Separating "stay in the mood" from "lift my mood" was the most useful product decision. We do not all want the same thing when we are sad.

Data and images from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.
