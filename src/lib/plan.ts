import { parseDay } from './dates';
import { EXERCISE_IDS, type AppData, type DailyPlan, type ExerciseId } from './types';

/** About 4 minutes each, so roughly 15 minutes a day. */
export const EXERCISES_PER_DAY = 4;

/**
 * Today's plan: the exercises played least recently (never-played first),
 * so the user rotates through every kind of memory over the week.
 * A shorter plan saved earlier today is topped up, keeping what's already done.
 */
export function planForDay(data: AppData, today: string): DailyPlan {
  const saved = data.plan?.date === today ? data.plan : null;
  if (saved && saved.exercises.length >= EXERCISES_PER_DAY) return saved;

  const lastPlayed = new Map<ExerciseId, string>();
  for (const r of data.results) {
    const prev = lastPlayed.get(r.exercise);
    if (!prev || r.finishedAt > prev) lastPlayed.set(r.exercise, r.finishedAt);
  }

  // Rotate the tie-break order by day so new users don't always get the same pair.
  const offset = Math.floor(parseDay(today).getTime() / 86_400_000) % EXERCISE_IDS.length;
  const rotated = EXERCISE_IDS.map((_, i) => EXERCISE_IDS[(i + offset) % EXERCISE_IDS.length]);

  const ranked = [...rotated].sort((a, b) => (lastPlayed.get(a) ?? '').localeCompare(lastPlayed.get(b) ?? ''));
  const kept = saved?.exercises ?? [];
  const exercises = [...kept, ...ranked.filter((id) => !kept.includes(id))].slice(0, EXERCISES_PER_DAY);

  return { date: today, exercises, done: saved?.done ?? [] };
}
