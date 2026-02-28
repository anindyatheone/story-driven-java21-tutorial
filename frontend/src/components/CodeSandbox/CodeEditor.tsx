import { useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { Play, Lightbulb, RotateCcw, ChevronDown, ChevronUp, CheckCircle, XCircle } from 'lucide-react';
import { useTutorialStore } from '@/store/tutorialStore';
import { useCodeExecution } from '@/hooks/useCodeExecution';
import { EPISODES } from '@/data/episodes';
import { clsx } from 'clsx';
import { useState } from 'react';

const MONACO_THEME: Parameters<typeof Editor>[0]['theme'] = 'vs-dark';

const MONACO_OPTIONS = {
  fontSize: 13,
  fontFamily: "'JetBrains Mono', Consolas, monospace",
  fontLigatures: true,
  lineHeight: 1.6,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  renderLineHighlight: 'gutter' as const,
  overviewRulerBorder: false,
  hideCursorInOverviewRuler: true,
  padding: { top: 12, bottom: 12 },
  automaticLayout: true,
  tabSize: 4,
  wordWrap: 'on' as const,
};

function HintPanel({ hints, hintsUsed }: { hints: string[]; hintsUsed: number }) {
  const { useHint } = useTutorialStore();
  const [open, setOpen] = useState(false);

  return (
    <div className="border-t border-border">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-2 text-xs font-mono text-text-muted hover:text-primary transition-colors"
      >
        <div className="flex items-center gap-1.5">
          <Lightbulb className="w-3.5 h-3.5" />
          Hints ({hintsUsed}/{hints.length} used)
        </div>
        {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>
      {open && (
        <div className="px-4 pb-3 space-y-2">
          {hints.map((hint, i) => {
            const isUnlocked = i < hintsUsed;
            return (
              <div key={i} className={clsx(
                'rounded border p-2 text-xs transition-all',
                isUnlocked
                  ? 'border-primary/20 bg-primary/5 text-text-primary'
                  : 'border-border bg-surface cursor-pointer hover:border-primary/20'
              )}>
                {isUnlocked ? (
                  <p>{hint}</p>
                ) : (
                  <button
                    className="w-full text-left text-text-muted hover:text-primary"
                    onClick={useHint}
                  >
                    Hint {i + 1} — click to reveal
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TestResults() {
  const { executionResult } = useTutorialStore();

  if (!executionResult?.testResults) return null;

  const passed = executionResult.testResults.filter((t) => t.passed).length;
  const total = executionResult.testResults.length;

  return (
    <div className="px-4 py-3 border-t border-border space-y-1.5">
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider">
          Tests
        </span>
        <span className={clsx(
          'text-[10px] font-mono font-bold',
          passed === total ? 'text-primary' : 'text-danger'
        )}>
          {passed}/{total} passed
        </span>
      </div>
      {executionResult.testResults.map((tr) => (
        <div key={tr.testId} className="flex items-start gap-2 text-xs">
          {tr.passed
            ? <CheckCircle className="w-3 h-3 text-primary flex-shrink-0 mt-0.5" />
            : <XCircle className="w-3 h-3 text-danger flex-shrink-0 mt-0.5" />}
          <span className={tr.passed ? 'text-text-muted' : 'text-text-primary'}>
            {tr.description}
          </span>
        </div>
      ))}
    </div>
  );
}

export function CodeEditor() {
  const {
    code, setCode, hintsUsed, currentEpisodeId,
    isExecuting, executionResult, markEpisodeComplete, revealPlotTwist, progress
  } = useTutorialStore();
  const { executeCode } = useCodeExecution();
  const episode = EPISODES.find((e) => e.id === currentEpisodeId);

  // Load starter code when episode changes
  useEffect(() => {
    if (episode && !code) {
      setCode(episode.challenge.starterCode);
    }
  }, [currentEpisodeId, episode, code, setCode]);

  const handleReset = () => {
    if (episode) setCode(episode.challenge.starterCode);
  };

  const handleRun = async () => {
    if (!episode || isExecuting) return;
    const result = await executeCode({
      episodeId: episode.id,
      challengeId: episode.challenge.id,
      code,
    });

    // Auto-complete if all tests pass
    if (result.testResults && result.testResults.every((t) => t.passed)) {
      if (!progress.completedEpisodes.includes(episode.id)) {
        markEpisodeComplete(episode.id);
        revealPlotTwist();
      }
    }
  };

  if (!episode) return null;

  const isComplete = progress.completedEpisodes.includes(episode.id);
  const allTestsPassed = executionResult?.testResults?.every((t) => t.passed) ?? false;

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Challenge header */}
      <div className="px-4 py-3 border-b border-border bg-surface flex items-start justify-between">
        <div>
          <div className="text-[10px] font-mono text-text-muted uppercase tracking-wider mb-0.5">
            Mission Challenge
          </div>
          <h3 className="text-sm font-mono text-text-primary">{episode.challenge.title}</h3>
        </div>
        {isComplete && (
          <div className="flex items-center gap-1 text-[10px] font-mono text-primary">
            <CheckCircle className="w-3.5 h-3.5" />
            Complete
          </div>
        )}
      </div>

      {/* Description */}
      <div className="px-4 py-3 border-b border-border bg-panel text-xs text-text-muted leading-relaxed max-h-24 overflow-y-auto">
        {episode.challenge.description}
      </div>

      {/* Editor */}
      <div className="flex-1 min-h-0">
        <Editor
          language="java"
          value={code}
          onChange={(v) => setCode(v ?? '')}
          theme={MONACO_THEME}
          options={MONACO_OPTIONS}
        />
      </div>

      {/* Test results */}
      <TestResults />

      {/* Hints */}
      <HintPanel hints={episode.challenge.hints} hintsUsed={hintsUsed} />

      {/* Actions */}
      <div className="flex items-center gap-2 px-4 py-3 border-t border-border bg-surface">
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-text-muted border border-border rounded hover:border-primary/30 hover:text-primary transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
        <button
          onClick={handleRun}
          disabled={isExecuting}
          className={clsx(
            'flex-1 flex items-center justify-center gap-2 py-1.5 rounded font-mono text-sm font-bold transition-all',
            isExecuting
              ? 'bg-primary/20 text-primary/60 cursor-wait border border-primary/20'
              : allTestsPassed
              ? 'bg-primary text-background hover:bg-primary/90'
              : 'bg-primary/15 text-primary border border-primary/40 hover:bg-primary/25'
          )}
        >
          <Play className={clsx('w-4 h-4', isExecuting && 'animate-spin')} />
          {isExecuting ? 'EXECUTING...' : allTestsPassed ? '✓ MISSION COMPLETE' : 'RUN CODE'}
        </button>
      </div>
    </div>
  );
}
