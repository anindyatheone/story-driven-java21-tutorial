import { useRef, useEffect } from 'react';
import { Terminal, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import { useTutorialStore } from '@/store/tutorialStore';
import { clsx } from 'clsx';

export function CodeTerminal() {
  const { executionResult, isExecuting } = useTutorialStore();
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [executionResult, isExecuting]);

  return (
    <div className="flex flex-col bg-background border-t border-border" style={{ minHeight: '180px', maxHeight: '280px' }}>
      {/* Terminal header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-surface/50 flex-shrink-0">
        <Terminal className="w-3.5 h-3.5 text-primary" />
        <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider">
          Output Terminal
        </span>
        {executionResult && (
          <div className="ml-auto flex items-center gap-2">
            <Clock className="w-3 h-3 text-text-dim" />
            <span className="text-[10px] font-mono text-text-dim">
              {executionResult.executionTime}ms
            </span>
            {executionResult.success ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-danger" />
            )}
          </div>
        )}
      </div>

      {/* Output */}
      <div ref={outputRef} className="flex-1 overflow-y-auto p-3 font-mono text-xs leading-relaxed">
        {isExecuting && (
          <div className="flex items-center gap-2 text-primary">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
            <span className="animate-pulse">Compiling and executing Java 21...</span>
          </div>
        )}

        {!isExecuting && !executionResult && (
          <div className="text-text-dim italic">
            {'> '}Press &quot;RUN CODE&quot; to execute your Java program...
          </div>
        )}

        {!isExecuting && executionResult && (
          <>
            {/* Compilation errors */}
            {executionResult.compilationErrors && (
              <div className="mb-3">
                <div className="text-danger text-[10px] uppercase tracking-wider mb-1">
                  Compilation Error
                </div>
                <pre className="text-danger/80 whitespace-pre-wrap">{executionResult.compilationErrors}</pre>
              </div>
            )}

            {/* Standard output */}
            {executionResult.output && (
              <div>
                <div className="text-text-dim text-[10px] mb-1">{'> '} stdout</div>
                <pre className={clsx(
                  'whitespace-pre-wrap',
                  executionResult.success ? 'text-primary' : 'text-text-primary'
                )}>
                  {executionResult.output}
                </pre>
              </div>
            )}

            {/* Runtime error */}
            {executionResult.error && !executionResult.compilationErrors && (
              <div className={clsx('mt-2', executionResult.output ? 'border-t border-border pt-2' : '')}>
                <div className="text-danger text-[10px] uppercase tracking-wider mb-1">
                  Runtime Error
                </div>
                <pre className="text-danger/80 whitespace-pre-wrap">{executionResult.error}</pre>
              </div>
            )}

            {/* Success message */}
            {executionResult.success && executionResult.testResults?.every((t) => t.passed) && (
              <div className="mt-3 border-t border-primary/20 pt-3">
                <div className="text-primary font-bold">
                  ✓ All tests passed — Mission accomplished, Agent.
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
