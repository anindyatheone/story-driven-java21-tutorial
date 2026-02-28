import { Lock, CheckCircle2, Star } from 'lucide-react';
import { useTutorialStore } from '@/store/tutorialStore';
import { EPISODES } from '@/data/episodes';
import { useProgress } from '@/hooks/useProgress';
import { clsx } from 'clsx';

const CLASSIFICATION_COLORS: Record<string, string> = {
  'UNCLASSIFIED': 'text-text-muted',
  'CONFIDENTIAL': 'text-blue-400',
  'SECRET': 'text-warning',
  'TOP SECRET': 'text-danger',
  'EYES ONLY': 'text-secondary',
};

export function EpisodeNav() {
  const { currentEpisodeId, setCurrentEpisode } = useTutorialStore();
  const { isEpisodeLocked, isEpisodeComplete } = useProgress();

  return (
    <aside className="hidden lg:flex flex-col w-64 xl:w-72 border-r border-border bg-panel overflow-y-auto">
      <div className="px-4 py-3 border-b border-border">
        <h2 className="text-[10px] font-mono text-text-muted uppercase tracking-[0.2em]">
          Mission Files
        </h2>
      </div>
      <div className="flex-1 py-2">
        {EPISODES.map((ep) => {
          const locked = isEpisodeLocked(ep.id);
          const complete = isEpisodeComplete(ep.id);
          const current = ep.id === currentEpisodeId;
          const clsColor = CLASSIFICATION_COLORS[ep.classification] ?? 'text-text-muted';

          return (
            <button
              key={ep.id}
              disabled={locked}
              onClick={() => !locked && setCurrentEpisode(ep.id)}
              className={clsx(
                'w-full flex items-start gap-3 px-4 py-3 text-left transition-all duration-150 group',
                locked && 'cursor-not-allowed opacity-40',
                current && 'bg-primary/8 border-r-2 border-primary',
                !locked && !current && 'hover:bg-primary/5 border-r-2 border-transparent'
              )}
            >
              {/* Status icon */}
              <div className="flex-shrink-0 mt-0.5">
                {locked ? (
                  <Lock className="w-3.5 h-3.5 text-text-dim" />
                ) : complete ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                ) : ep.isFinale ? (
                  <Star className="w-3.5 h-3.5 text-warning" />
                ) : (
                  <div className={clsx(
                    'w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[8px] font-mono font-bold',
                    current ? 'border-primary text-primary bg-primary/10' : 'border-border text-text-muted'
                  )}>
                    {ep.number}
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1">
                <div className={clsx(
                  'text-xs font-mono font-medium leading-tight',
                  current ? 'text-primary' : 'text-text-primary group-hover:text-primary/80'
                )}>
                  {ep.isFinale ? '⚡ FINALE: ' : ''}{ep.title}
                </div>
                <div className="text-[10px] text-text-muted mt-0.5 leading-tight line-clamp-1">
                  {ep.subtitle}
                </div>
                <div className={clsx('text-[9px] font-mono mt-1 tracking-wider', clsColor)}>
                  {ep.classification}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
