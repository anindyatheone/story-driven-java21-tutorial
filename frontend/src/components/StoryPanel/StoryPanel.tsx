import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Eye, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTutorialStore } from '@/store/tutorialStore';
import { EPISODES } from '@/data/episodes';
import { CHARACTERS } from '@/data/characters';
import { ConceptPanel } from '@/components/MissionBriefing/ConceptBadge';
import { ClassificationBanner } from '@/components/Layout/Header';
import { clsx } from 'clsx';
import type { Act } from '@/types';

const MOOD_STYLES: Record<string, string> = {
  tense: 'border-l-danger/50 bg-danger/5',
  urgent: 'border-l-accent/50 bg-accent/5',
  shocked: 'border-l-warning/50 bg-warning/5',
  mysterious: 'border-l-secondary/50 bg-secondary/5',
  ominous: 'border-l-danger/30 bg-surface',
  calm: 'border-l-border',
  triumphant: 'border-l-primary/50 bg-primary/5',
};

const ACT_TYPE_STYLES: Record<string, string> = {
  narration: 'italic text-text-muted',
  dialogue: 'text-text-primary',
  action: 'text-accent font-medium',
  revelation: 'text-warning font-medium',
  briefing: 'text-blue-300 font-mono text-sm',
  transmission: 'text-primary font-mono text-sm',
};

function ActBlock({ act, index }: { act: Act; index: number }) {
  const character = act.speaker ? CHARACTERS[act.speaker] : null;
  const moodStyle = act.mood ? MOOD_STYLES[act.mood] : '';
  const typeStyle = ACT_TYPE_STYLES[act.type] ?? '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className={clsx('border-l-2 pl-4 py-2 mb-4', moodStyle || 'border-l-border')}
    >
      {character && (
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-base">{character.avatar}</span>
          <span className={clsx(
            'text-[10px] font-mono font-bold tracking-wider uppercase',
            character.role === 'ai' ? 'text-primary' :
            character.role === 'antagonist' ? 'text-danger' :
            character.role === 'protagonist' ? 'text-blue-300' : 'text-text-muted'
          )}>
            {character.codename}
          </span>
          {act.type === 'transmission' && (
            <span className="text-[9px] text-primary/60 font-mono border border-primary/20 px-1 rounded">
              TRANSMISSION
            </span>
          )}
        </div>
      )}
      <p className={clsx('leading-relaxed text-sm', typeStyle)}>
        {act.type === 'dialogue' && '"'}
        {act.content}
        {act.type === 'dialogue' && '"'}
      </p>
    </motion.div>
  );
}

function PlotTwistSection({ episodeId }: { episodeId: number }) {
  const { plotTwistRevealed, revealPlotTwist } = useTutorialStore();
  const { progress } = useTutorialStore();
  const episode = EPISODES.find((e) => e.id === episodeId);
  const isComplete = progress.completedEpisodes.includes(episodeId);

  if (!episode) return null;

  if (!isComplete && !plotTwistRevealed) {
    return (
      <div className="mx-4 mb-4 rounded border border-danger/20 bg-danger/5 p-4 text-center">
        <AlertTriangle className="w-5 h-5 text-danger/60 mx-auto mb-2" />
        <p className="text-xs text-text-muted font-mono">
          Complete the coding challenge to reveal the plot twist
        </p>
      </div>
    );
  }

  if (!plotTwistRevealed && isComplete) {
    return (
      <div className="mx-4 mb-4">
        <button
          onClick={revealPlotTwist}
          className="w-full flex items-center justify-center gap-2 py-3 rounded border border-danger/40 bg-danger/8 text-danger hover:bg-danger/15 transition-colors font-mono text-sm group"
        >
          <Eye className="w-4 h-4 group-hover:animate-pulse" />
          REVEAL PLOT TWIST
        </button>
      </div>
    );
  }

  return (
    <AnimatePresence>
      {plotTwistRevealed && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mx-4 mb-4 rounded border border-danger/40 bg-danger/8 p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-danger animate-pulse" />
            <span className="text-[10px] font-mono text-danger tracking-widest uppercase">
              Plot Twist
            </span>
          </div>
          <h3 className="font-heading text-danger text-sm mb-2">{episode.plotTwist.title}</h3>
          <p className="text-sm text-text-primary leading-relaxed mb-3">
            {episode.plotTwist.revelation}
          </p>
          <p className="text-xs text-text-muted italic leading-relaxed mb-3">
            {episode.plotTwist.impact}
          </p>
          <div className="border-t border-danger/20 pt-3 mt-3">
            <p className="text-[10px] font-mono text-danger/60 uppercase tracking-wider mb-1">
              Next Episode
            </p>
            <p className="text-xs text-text-muted italic">{episode.plotTwist.nextEpisodeHook}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function StoryPanel() {
  const { currentEpisodeId } = useTutorialStore();
  const episode = EPISODES.find((e) => e.id === currentEpisodeId);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollHint, setShowScrollHint] = useState(false);

  useEffect(() => {
    if (scrollRef.current) {
      const el = scrollRef.current;
      setShowScrollHint(el.scrollHeight > el.clientHeight + 50);
    }
  }, [currentEpisodeId]);

  if (!episode) return null;

  return (
    <div className="flex flex-col h-full border-r border-border bg-panel">
      {/* Classification banner */}
      <ClassificationBanner classification={episode.classification} />

      {/* Episode header */}
      <div className="px-4 py-4 border-b border-border">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-1">
              Episode {String(episode.number).padStart(2, '0')}
              {episode.isFinale && ' · FINALE'}
            </div>
            <h1 className="font-heading text-lg text-text-primary leading-tight">
              {episode.title}
            </h1>
            <p className="text-xs text-text-muted mt-1 italic">{episode.subtitle}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="text-[10px] font-mono text-primary">+{episode.xpReward} XP</div>
            <div className="text-[10px] font-mono text-text-muted">~{episode.duration}min</div>
          </div>
        </div>
      </div>

      {/* Concept badges */}
      <ConceptPanel concepts={episode.javaConcepts} />

      {/* Story content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="px-4 pt-4">
          {episode.acts.map((act, i) => (
            <ActBlock key={act.id} act={act} index={i} />
          ))}
        </div>

        {/* Plot twist */}
        <PlotTwistSection episodeId={currentEpisodeId} />
      </div>

      {/* Scroll hint */}
      {showScrollHint && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 animate-bounce pointer-events-none">
          <ChevronDown className="w-4 h-4 text-primary/40" />
        </div>
      )}
    </div>
  );
}
