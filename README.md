# Mente Activa / Active Mind

Ejercicios cortos y amables para entrenar la memoria, pensados para personas de 60 años o más.
A memory-training web app (installable PWA) for adults 60+, built from one codebase in two languages:

| Site | Language | Live |
|---|---|---|
| **Mente Activa** | Spanish (neutral Latin American, *tú*) | https://oscars99.github.io/mente-activa/ |
| **Active Mind** | English (US) | https://oscars99.github.io/active-mind/ |

The language is chosen at build time with `VITE_LANG` (`es` is the default, `en` builds Active Mind).
Each site keeps its own saved progress (`mente-activa:v1` / `active-mind:v1`), so both can live on one phone.

## Run it

```bash
npm install
npm run dev      # Spanish, http://localhost:5173
npm run dev:en   # English
npm test         # logic tests (levels, streaks, weekly summary, daily plan, matching locale keys)
npm run build    # production build in dist/ (static files, host anywhere)
```

## Publish

Both sites are GitHub Pages sites served from a `gh-pages` branch: Spanish from this repo,
English from [oscars99/active-mind](https://github.com/oscars99/active-mind) (which holds only the built site).

```bash
npm run deploy      # Spanish: tests, build for /mente-activa/, push dist/ to this repo's gh-pages
npm run deploy:en   # English: tests, build for /active-mind/, push dist/ to oscars99/active-mind's gh-pages
```

GitHub takes a minute or two to update the site after a deploy.

## What's in Phase 1

- **Onboarding:** name, age range, text size.
- **Daily session ("Entrenamiento de hoy"):** 4 exercises (~4 min each, about 15 min a day), rotated so the least recently played come first.
- **Exercises:** `Parejas` (visual), `Secuencia` (Corsi blocks / spatial), `Números` (digit span + chunking),
  `Lista de compras` (word recall by recognition + story method), `Caras y nombres` (face-name association).
- **Adaptive levels:** 3 correct rounds in a row → level up; 1 miss → level down (min 1). Optional practice round.
- **Progress ("Mi progreso"):** streak, monthly calendar, plain-language weekly summary, personal bests, one chart per exercise.
- **Settings ("Ajustes"):** name, text size (20/23/26 px base), sounds, read-aloud, optional time limit, backup/restore file, reset.
- No time limits by default, large touch targets, Atkinson Hyperlegible font, works offline once loaded.

Data lives only in the browser (`localStorage`). Accounts and sync are planned for Phase 3.

## Where things are

| Path | What |
|---|---|
| `src/locales/es.json`, `en.json` | **All UI text**, including exercise content (names, list items). Keep the keys identical; a test checks it |
| `src/config.ts` | Per-language settings: storage key, backup file name, read-aloud voices, first day of the week |
| `src/exercises/` | One component per exercise + `registry.ts` (rounds per session, max level) |
| `src/components/ExerciseRunner.tsx` | Intro → practice → rounds → feedback → results, level updates |
| `src/lib/` | Levels, stats, daily plan, storage/backup, sound, speech |
| `src/pages/` | Home, Train (daily session), ExercisePage (free play), Progress, Settings, Onboarding |
