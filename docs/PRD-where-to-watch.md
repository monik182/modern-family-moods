# PRD: Where to Watch

## Problem
The app tells you which episode to watch, but not where to watch it.

## Success criteria
- Each recommended episode shows where its season is available in the user's country.
- The user can change country, and the choice is remembered.
- If there is no data, a clear message is shown and nothing breaks.

## In scope
- "Where to watch" section on the top pick and the random episode: provider logos and
  names, grouped as Stream and Rent/Buy.
- Backups show it when expanded or selected as the top pick.
- Default country from the visitor's location, with a manual selector.
- Link to the TMDB watch page, plus visible JustWatch attribution.

## Out of scope
- Deep links to episodes, prices, filtering recommendations by the user's services.

## Technical notes
- GET /tv/{series_id}/season/{season_number}/watch/providers
- Call it server-side so the API key is not exposed, and cache per season (24h).

## Open questions
1. Is automatic country detection plus a selector right? (Proposed: yes.)
2. Stream only, or also Rent/Buy? (Proposed: both, Stream first.)
