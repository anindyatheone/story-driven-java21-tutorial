import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  UserProgress,
  ViewMode,
  ExecutionResult,
  Achievement,
} from '@/types';

interface TutorialState {
  progress: UserProgress;
  currentEpisodeId: number;
  activeView: ViewMode;
  plotTwistRevealed: boolean;
  hintsUsed: number;
  code: string;
  executionResult: ExecutionResult | undefined;
  isExecuting: boolean;
  isMobileMenuOpen: boolean;
  isPlotTwistAnimating: boolean;
}

interface TutorialActions {
  setCurrentEpisode: (id: number) => void;
  markEpisodeComplete: (id: number) => void;
  setCode: (code: string) => void;
  setExecutionResult: (result: ExecutionResult | undefined) => void;
  setIsExecuting: (v: boolean) => void;
  revealPlotTwist: () => void;
  useHint: () => void;
  setActiveView: (view: ViewMode) => void;
  toggleMobileMenu: () => void;
  addAchievement: (achievement: Achievement) => void;
  resetProgress: () => void;
}

const initialProgress: UserProgress = {
  currentEpisode: 1,
  completedEpisodes: [],
  unlockedEpisodes: [1],
  totalXP: 0,
  achievements: [],
  hintsUsedPerEpisode: {},
};

const XP_PER_EPISODE: Record<number, number> = {
  1: 100, 2: 150, 3: 200, 4: 250, 5: 300,
  6: 350, 7: 400, 8: 450, 9: 500, 10: 600, 11: 1000,
};

export const useTutorialStore = create<TutorialState & TutorialActions>()(
  persist(
    (set, get) => ({
      // State
      progress: initialProgress,
      currentEpisodeId: 1,
      activeView: 'story',
      plotTwistRevealed: false,
      hintsUsed: 0,
      code: '',
      executionResult: undefined,
      isExecuting: false,
      isMobileMenuOpen: false,
      isPlotTwistAnimating: false,

      // Actions
      setCurrentEpisode: (id) => {
        set({
          currentEpisodeId: id,
          plotTwistRevealed: false,
          hintsUsed: 0,
          code: '',
          executionResult: undefined,
          activeView: 'story',
        });
      },

      markEpisodeComplete: (id) => {
        const { progress } = get();
        if (progress.completedEpisodes.includes(id)) return;

        const xp = XP_PER_EPISODE[id] ?? 100;
        const nextEpisode = id + 1;
        const newUnlocked = progress.unlockedEpisodes.includes(nextEpisode)
          ? progress.unlockedEpisodes
          : [...progress.unlockedEpisodes, nextEpisode];

        const newAchievements: Achievement[] = [];

        // First completion achievement
        if (id === 1) {
          newAchievements.push({
            id: 'first-blood',
            title: 'First Contact',
            description: 'Completed your first CIPHER mission',
            icon: '🎯',
            earnedAt: new Date().toISOString(),
          });
        }
        // No hints used
        if ((progress.hintsUsedPerEpisode[id] ?? 0) === 0) {
          newAchievements.push({
            id: `no-hints-ep${id}`,
            title: 'Ghost Protocol',
            description: `Completed Episode ${id} without any hints`,
            icon: '👻',
            earnedAt: new Date().toISOString(),
          });
        }
        // Finale completion
        if (id === 11) {
          newAchievements.push({
            id: 'zero-day',
            title: 'Operation: Zero Day',
            description: 'Completed the full CIPHER tutorial. You are CIPHER.',
            icon: '🏆',
            earnedAt: new Date().toISOString(),
          });
        }

        set({
          progress: {
            ...progress,
            completedEpisodes: [...progress.completedEpisodes, id],
            unlockedEpisodes: newUnlocked,
            totalXP: progress.totalXP + xp,
            achievements: [...progress.achievements, ...newAchievements],
            currentEpisode: nextEpisode <= 11 ? nextEpisode : id,
          },
        });
      },

      setCode: (code) => set({ code }),

      setExecutionResult: (result) => set({ executionResult: result }),

      setIsExecuting: (v) => set({ isExecuting: v }),

      revealPlotTwist: () => {
        set({ plotTwistRevealed: true, isPlotTwistAnimating: true });
        setTimeout(() => set({ isPlotTwistAnimating: false }), 2000);
      },

      useHint: () => {
        const { hintsUsed, currentEpisodeId, progress } = get();
        set({
          hintsUsed: hintsUsed + 1,
          progress: {
            ...progress,
            hintsUsedPerEpisode: {
              ...progress.hintsUsedPerEpisode,
              [currentEpisodeId]: (progress.hintsUsedPerEpisode[currentEpisodeId] ?? 0) + 1,
            },
          },
        });
      },

      setActiveView: (view) => set({ activeView: view }),

      toggleMobileMenu: () => set((s) => ({ isMobileMenuOpen: !s.isMobileMenuOpen })),

      addAchievement: (achievement) => {
        const { progress } = get();
        if (progress.achievements.find((a) => a.id === achievement.id)) return;
        set({
          progress: {
            ...progress,
            achievements: [...progress.achievements, achievement],
          },
        });
      },

      resetProgress: () => {
        set({
          progress: initialProgress,
          currentEpisodeId: 1,
          activeView: 'story',
          plotTwistRevealed: false,
          hintsUsed: 0,
          code: '',
          executionResult: undefined,
        });
      },
    }),
    {
      name: 'cipher-tutorial-progress',
      partialize: (state) => ({
        progress: state.progress,
        currentEpisodeId: state.currentEpisodeId,
      }),
    }
  )
);
