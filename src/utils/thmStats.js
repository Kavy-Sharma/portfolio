import thmData from '../../data/thm.json';
import site from '../data/site.json';

/**
 * Returns TryHackMe stats, preserving the highest recorded streak if the
 * current streak drops to 0 or resets below the all-time best.
 */
export function getThmStats() {
  const rank = thmData.rank ?? site.thm.rank;
  const currentStreak = Number(thmData.streak ?? site.thm.streak ?? 0);
  const highestStreak = Number(thmData.highestStreak ?? site.thm.highestStreak ?? currentStreak);
  const displayStreak = Math.max(currentStreak, highestStreak);
  const isOngoingHighest = currentStreak > 0 && currentStreak >= highestStreak;

  return {
    rank,
    currentStreak,
    highestStreak,
    displayStreak,
    displayStreakText: `${displayStreak}+`,
    isOngoingHighest,
    streakLabel: isOngoingHighest ? 'day streak' : 'best day streak',
    rooms: thmData.rooms ?? site.thm.rooms ?? null,
    updated: thmData.updated ?? site.thm.updated
  };
}
