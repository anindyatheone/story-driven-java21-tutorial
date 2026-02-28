import { Trophy, Zap, Shield, Target, Star } from 'lucide-react';
import { useTutorialStore } from '@/store/tutorialStore';
import { useProgress } from '@/hooks/useProgress';
import { EPISODES } from '@/data/episodes';
import { clsx } from 'clsx';

function StatCard({ icon: Icon, label, value, color = 'text-primary' }: {
  icon: typeof Trophy;
  label: string;
  value: string | number;
  color?: string;
}) {
  return (
    <div className="flex flex-col gap-1 p-3 rounded border border-border bg-surface">
      <div className={clsx('flex items-center gap-1.5 text-[10px] font-mono text-text-muted uppercase tracking-wider')}>
        <Icon className={clsx('w-3 h-3', color)} />
        {label}
      </div>
      <div className={clsx('text-xl font-heading font-bold', color)}>{value}</div>
    </div>
  );
}

export function ProgressDashboard() {
  const { progress } = useTutorialStore();
  const { completionPercentage, level, levelTitle, xpToNextLevel, isEpisodeComplete, isEpisodeLocked } = useProgress();

  return (
    <div className="flex flex-col h-full overflow-y-auto p-4 space-y-4">
      {/* Header */}
      <div>
        <h2 className="font-heading text-primary text-lg cipher-text-glow">Agent Status</h2>
        <p className="text-xs text-text-muted font-mono mt-0.5">
          Codename: AXIOM | Clearance: Level {level} — {levelTitle}
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2">
        <StatCard icon={Zap} label="Total XP" value={progress.totalXP} />
        <StatCard icon={Shield} label="Level" value={`${level} · ${levelTitle}`} color="text-secondary" />
        <StatCard icon={Target} label="Completed" value={`${progress.completedEpisodes.length}/${EPISODES.length}`} color="text-accent" />
        <StatCard icon={Trophy} label="Achievements" value={progress.achievements.length} color="text-warning" />
      </div>

      {/* Overall progress */}
      <div>
        <div className="flex justify-between text-[10px] font-mono text-text-muted mb-1.5">
          <span>OVERALL PROGRESS</span>
          <span className="text-primary">{completionPercentage}%</span>
        </div>
        <div className="h-2 bg-border rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-700"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
        {xpToNextLevel > 0 && (
          <p className="text-[10px] text-text-muted mt-1 font-mono">{xpToNextLevel} XP to next level</p>
        )}
      </div>

      {/* Episode status */}
      <div>
        <h3 className="text-[10px] font-mono text-text-muted uppercase tracking-wider mb-2">Episode Status</h3>
        <div className="space-y-1">
          {EPISODES.map((ep) => {
            const complete = isEpisodeComplete(ep.id);
            const locked = isEpisodeLocked(ep.id);
            return (
              <div key={ep.id} className={clsx(
                'flex items-center gap-2 p-2 rounded text-xs',
                complete ? 'bg-primary/8 border border-primary/20' :
                locked ? 'opacity-40' : 'border border-border'
              )}>
                <span className={clsx('font-mono text-[10px] w-5 text-center',
                  complete ? 'text-primary' : locked ? 'text-text-dim' : 'text-text-muted'
                )}>
                  {complete ? '✓' : ep.isFinale ? '★' : String(ep.number).padStart(2, '0')}
                </span>
                <span className={complete ? 'text-text-primary' : locked ? 'text-text-dim' : 'text-text-muted'}>
                  {ep.title}
                </span>
                {complete && (
                  <span className="ml-auto text-[10px] font-mono text-primary">+{ep.xpReward} XP</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievements */}
      {progress.achievements.length > 0 && (
        <div>
          <h3 className="text-[10px] font-mono text-text-muted uppercase tracking-wider mb-2">
            Achievements ({progress.achievements.length})
          </h3>
          <div className="space-y-1.5">
            {progress.achievements.map((ach) => (
              <div key={ach.id} className="flex items-center gap-2 p-2 rounded border border-warning/20 bg-warning/5">
                <Star className="w-3.5 h-3.5 text-warning flex-shrink-0" />
                <div>
                  <div className="text-xs text-text-primary">{ach.title}</div>
                  <div className="text-[10px] text-text-muted">{ach.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
