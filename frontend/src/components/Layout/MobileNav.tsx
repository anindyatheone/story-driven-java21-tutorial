import { BookOpen, Code2, Terminal, Trophy, Map } from 'lucide-react';
import { useTutorialStore } from '@/store/tutorialStore';
import { EPISODES } from '@/data/episodes';
import { useProgress } from '@/hooks/useProgress';
import { clsx } from 'clsx';
import type { ViewMode } from '@/types';

const NAV_ITEMS: { view: ViewMode; icon: typeof BookOpen; label: string }[] = [
  { view: 'story', icon: BookOpen, label: 'Story' },
  { view: 'code', icon: Code2, label: 'Code' },
  { view: 'terminal', icon: Terminal, label: 'Output' },
  { view: 'progress', icon: Trophy, label: 'Progress' },
  { view: 'map', icon: Map, label: 'Episodes' },
];

export function MobileNav() {
  const { activeView, setActiveView, currentEpisodeId, setCurrentEpisode, toggleMobileMenu } =
    useTutorialStore();
  const { isEpisodeLocked, isEpisodeComplete } = useProgress();

  return (
    <div className="flex flex-col h-full bg-surface/95 backdrop-blur-md border-r border-border overflow-y-auto">
      {/* View switcher */}
      <div className="p-4 border-b border-border">
        <p className="text-[10px] text-text-muted uppercase tracking-widest mb-3">Navigate</p>
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map(({ view, icon: Icon, label }) => (
            <button
              key={view}
              onClick={() => { setActiveView(view); toggleMobileMenu(); }}
              className={clsx(
                'flex flex-col items-center gap-1 p-2 rounded text-[10px] font-mono transition-colors',
                activeView === view
                  ? 'bg-primary/10 text-primary border border-primary/30'
                  : 'text-text-muted hover:text-primary hover:bg-primary/5 border border-transparent'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Episode list */}
      <div className="p-4">
        <p className="text-[10px] text-text-muted uppercase tracking-widest mb-3">Episodes</p>
        <div className="space-y-1">
          {EPISODES.map((ep) => {
            const locked = isEpisodeLocked(ep.id);
            const complete = isEpisodeComplete(ep.id);
            const current = ep.id === currentEpisodeId;
            return (
              <button
                key={ep.id}
                disabled={locked}
                onClick={() => {
                  if (!locked) {
                    setCurrentEpisode(ep.id);
                    setActiveView('story');
                    toggleMobileMenu();
                  }
                }}
                className={clsx(
                  'w-full flex items-center gap-3 p-2 rounded text-left transition-colors',
                  locked && 'opacity-40 cursor-not-allowed',
                  current && 'bg-primary/10 border border-primary/30',
                  !locked && !current && 'hover:bg-primary/5 border border-transparent'
                )}
              >
                <span className={clsx(
                  'w-6 h-6 rounded flex items-center justify-center text-[10px] font-mono font-bold flex-shrink-0',
                  complete ? 'bg-primary text-background' : current ? 'border border-primary text-primary' : 'border border-border text-text-muted'
                )}>
                  {complete ? '✓' : ep.isFinale ? '★' : String(ep.number).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className={clsx('text-xs font-mono truncate', current ? 'text-primary' : 'text-text-primary')}>
                    {ep.title}
                  </div>
                  <div className="text-[10px] text-text-muted truncate">{ep.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function MobileTabBar() {
  const { activeView, setActiveView } = useTutorialStore();

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 flex border-t border-border bg-surface/95 backdrop-blur-md">
      {NAV_ITEMS.slice(0, 4).map(({ view, icon: Icon, label }) => (
        <button
          key={view}
          onClick={() => setActiveView(view)}
          className={clsx(
            'flex-1 flex flex-col items-center gap-1 py-2 text-[10px] font-mono transition-colors',
            activeView === view ? 'text-primary' : 'text-text-muted hover:text-primary'
          )}
        >
          <Icon className="w-4 h-4" />
          {label}
        </button>
      ))}
    </div>
  );
}
