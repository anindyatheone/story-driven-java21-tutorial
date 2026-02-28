import { clsx } from 'clsx';
import type { JavaConcept } from '@/types';

interface ConceptBadgeProps {
  concept: JavaConcept;
  size?: 'sm' | 'md';
}

export function ConceptBadge({ concept, size = 'md' }: ConceptBadgeProps) {
  return (
    <div
      title={concept.description}
      className={clsx(
        'inline-flex items-center gap-1.5 rounded border font-mono',
        concept.isNew
          ? 'border-primary/40 bg-primary/8 text-primary'
          : 'border-border bg-surface text-text-muted',
        size === 'sm' ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[10px]'
      )}
    >
      {concept.isNew && (
        <span className="text-[8px] bg-primary text-background px-1 rounded-sm font-bold">NEW</span>
      )}
      <span>{concept.tag}</span>
      <span className={clsx('opacity-60', size === 'sm' ? 'text-[8px]' : 'text-[9px]')}>
        {concept.javaVersion}
      </span>
    </div>
  );
}

interface ConceptPanelProps {
  concepts: JavaConcept[];
}

export function ConceptPanel({ concepts }: ConceptPanelProps) {
  return (
    <div className="px-4 py-3 border-b border-border bg-panel">
      <p className="text-[10px] text-text-muted uppercase tracking-widest mb-2 font-mono">
        Java Concepts in This Episode
      </p>
      <div className="flex flex-wrap gap-1.5">
        {concepts.map((concept) => (
          <ConceptBadge key={concept.name} concept={concept} />
        ))}
      </div>
    </div>
  );
}
