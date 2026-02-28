import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppLayout } from '@/components/Layout/AppLayout';
import { EpisodeNav } from '@/components/EpisodeNav/EpisodeNav';
import { StoryPanel } from '@/components/StoryPanel/StoryPanel';
import { CodeEditor } from '@/components/CodeSandbox/CodeEditor';
import { CodeTerminal } from '@/components/CodeSandbox/CodeTerminal';
import { ProgressDashboard } from '@/components/Progress/ProgressDashboard';
import { MobileTabBar } from '@/components/Layout/MobileNav';
import { useTutorialStore } from '@/store/tutorialStore';
import { EPISODES } from '@/data/episodes';

function DesktopLayout() {
  const { activeView } = useTutorialStore();
  return (
    <div className="hidden lg:flex h-full">
      <EpisodeNav />
      <AnimatePresence mode="wait">
        {activeView === 'progress' ? (
          <motion.div
            key="progress"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1"
          >
            <ProgressDashboard />
          </motion.div>
        ) : (
          <motion.div
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex overflow-hidden"
          >
            {/* Left: Story */}
            <div className="w-[45%] min-w-[340px] flex flex-col overflow-hidden">
              <StoryPanel />
            </div>
            {/* Right: Code + Terminal */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 overflow-hidden">
                <CodeEditor />
              </div>
              <CodeTerminal />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileLayout() {
  const { activeView } = useTutorialStore();
  return (
    <div className="lg:hidden flex flex-col h-full pb-14">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeView}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="flex-1 overflow-hidden"
        >
          {activeView === 'story' && <StoryPanel />}
          {activeView === 'code' && <CodeEditor />}
          {activeView === 'terminal' && <CodeTerminal />}
          {activeView === 'progress' && <ProgressDashboard />}
          {activeView === 'map' && (
            <div className="h-full overflow-y-auto p-4">
              <EpisodeMap />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <MobileTabBar />
    </div>
  );
}

function EpisodeMap() {
  const { setCurrentEpisode, setActiveView, currentEpisodeId, progress } = useTutorialStore();
  return (
    <div>
      <h2 className="font-heading text-primary text-lg mb-4">Mission Files</h2>
      <div className="space-y-2">
        {EPISODES.map((ep) => {
          const locked = !progress.unlockedEpisodes.includes(ep.id);
          const complete = progress.completedEpisodes.includes(ep.id);
          const current = ep.id === currentEpisodeId;
          return (
            <button
              key={ep.id}
              disabled={locked}
              onClick={() => { setCurrentEpisode(ep.id); setActiveView('story'); }}
              className={[
                'w-full text-left p-3 rounded border transition-all',
                locked ? 'opacity-40 cursor-not-allowed border-border' : '',
                current ? 'border-primary/40 bg-primary/8' : 'border-border hover:border-primary/20',
              ].join(' ')}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-primary w-6">
                  {complete ? '✓' : ep.isFinale ? '★' : String(ep.number).padStart(2, '0')}
                </span>
                <div>
                  <div className="text-sm text-text-primary">{ep.title}</div>
                  <div className="text-[11px] text-text-muted">{ep.subtitle}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  // Unlock episode 1 on first load
  const { progress } = useTutorialStore();
  useEffect(() => {
    // Initial state is handled by store defaults
    void progress;
  }, [progress]);

  return (
    <AppLayout>
      <DesktopLayout />
      <MobileLayout />
    </AppLayout>
  );
}
