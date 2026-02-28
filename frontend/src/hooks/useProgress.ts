import { useMemo } from 'react';
import { useTutorialStore } from '@/store/tutorialStore';
import { EPISODES } from '@/data/episodes';

export function useProgress() {
  const { progress, currentEpisodeId } = useTutorialStore();

  const totalEpisodes = EPISODES.length;

  const completionPercentage = useMemo(() => {
    return Math.round((progress.completedEpisodes.length / totalEpisodes) * 100);
  }, [progress.completedEpisodes.length, totalEpisodes]);

  const currentEpisode = useMemo(() => {
    return EPISODES.find((e) => e.id === currentEpisodeId);
  }, [currentEpisodeId]);

  const isEpisodeLocked = (episodeId: number): boolean => {
    return !progress.unlockedEpisodes.includes(episodeId);
  };

  const isEpisodeComplete = (episodeId: number): boolean => {
    return progress.completedEpisodes.includes(episodeId);
  };

  const xpToNextLevel = useMemo(() => {
    const levels = [0, 500, 1500, 3000, 5500, 9000];
    const currentXP = progress.totalXP;
    const nextThreshold = levels.find((l) => l > currentXP);
    if (!nextThreshold) return 0;
    return nextThreshold - currentXP;
  }, [progress.totalXP]);

  const level = useMemo(() => {
    const levels = [0, 500, 1500, 3000, 5500, 9000];
    const xp = progress.totalXP;
    return levels.filter((l) => l <= xp).length;
  }, [progress.totalXP]);

  const levelTitle = useMemo(() => {
    const titles = ['Civilian', 'Recruit', 'Agent', 'Senior Agent', 'Field Operative', 'CIPHER Elite'];
    return titles[Math.min(level, titles.length - 1)];
  }, [level]);

  return {
    progress,
    totalEpisodes,
    completionPercentage,
    currentEpisode,
    isEpisodeLocked,
    isEpisodeComplete,
    xpToNextLevel,
    level,
    levelTitle,
  };
}
