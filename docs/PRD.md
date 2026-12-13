# PRD: Modern Family Moods, Glass UI Redesign

## Problem
The app works, but the UI undermines it: emoji mood tiles, a yellow-cream background,
black buttons, red italic reasons and long walls of synopsis text. It does not feel
like something you would enjoy opening, and choosing an episode takes too much reading.

## Goal
A calm, Apple-like glassmorphism UI, mobile first, with desktop layouts. Visual and UX
redesign only: the recommendation logic stays as it is.

## Success criteria
- All existing flows work as before: pick a mood, see recommendations, get more options,
  get a random episode, go back.
- No emojis, no black, no yellow page background, no red text.
- Each of the 12 moods has its own recognizable shape.
- Usable from 360px to 1440px wide with no horizontal scroll.
- Text contrast of at least 4.5:1, visible keyboard focus, touch targets of 44px or more.
- Smooth scrolling on a mid-range phone.

## In scope
- Home: 12 glass mood shapes and a "Surprise me" button.
- Mood results: one top pick, two backups, "Show me 3 others".
- "Lift my mood / Stay in the mood" toggle only for Sad, Angry, Stressed, Anxious, Lonely.
- Synopsis behind "Read the synopsis" on mobile, visible on desktop.
- Random episode screen with "Another one".
- Loading, empty and error states in the same visual style.
- TMDB attribution.

## Out of scope
- Changes to mood matching or reason generation.
- Accounts, favorites, history.
- Dark mode, localization, new data sources.

## Constraints
- Keep the current stack, hosting and TMDB integration.
- UI copy stays in English.
- Avoid new dependencies unless clearly justified.

## Plan
1. Audit the current codebase and list what each screen uses.
2. Add design tokens and the glass surface styles.
3. Build the mood shape component.
4. Redesign Home.
5. Redesign Mood results, including the toggle rule.
6. Redesign Random episode.
7. Desktop layouts, states, accessibility and performance pass.

## Assumptions
- Results show three episodes per batch instead of a long list.

## Open questions
- Should Tired and Bored also get the toggle? Default: no.
- What should moods without the toggle show? Default: the current "Stay in the mood" results.
- Does TMDB's attribution policy require their logo in addition to the text notice?