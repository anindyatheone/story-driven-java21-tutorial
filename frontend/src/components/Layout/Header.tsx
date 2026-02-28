import { Shield, Menu, X, ChevronRight, Zap } from 'lucide-react';
import { useTutorialStore } from '@/store/tutorialStore';
import { useProgress } from '@/hooks/useProgress';
import { clsx } from 'clsx';

export function Header() {
  const { isMobileMenuOpen, toggleMobileMenu, currentEpisodeId } = useTutorialStore();
  const { progress, level, levelTitle, completionPercentage } = useProgress();

  return (
    <header className="relative z-50 flex items-center justify-between px-4 py-2 border-b border-border bg-surface/80 backdrop-blur-sm">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <Shield className="w-7 h-7 text-primary cipher-text-glow" />
          <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-primary animate-pulse" />
        </div>
        <div className="hidden sm:block">
          <div className="font-heading text-primary text-sm font-bold tracking-[0.2em] cipher-text-glow">
            CIPHER
          </div>
          <div className="text-text-muted text-[10px] tracking-widest uppercase">
            Operation Zero Day
          </div>
        </div>
      </div>

      {/* Center: Episode indicator */}
      <div className="hidden md:flex items-center gap-2 text-xs font-mono">
        <span className="text-text-muted">EPISODE</span>
        <span className="text-primary font-bold">{String(currentEpisodeId).padStart(2, '0')}</span>
        <ChevronRight className="w-3 h-3 text-text-dim" />
        <span className="text-text-primary truncate max-w-[200px]">
          {/* episode title filled by parent */}
        </span>
      </div>

      {/* Right: XP + Level */}
      <div className="flex items-center gap-4">
        {/* XP Bar */}
        <div className="hidden sm:flex items-center gap-2">
          <Zap className="w-3.5 h-3.5 text-warning" />
          <div className="flex flex-col items-end gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-text-muted font-mono uppercase tracking-wider">
                {levelTitle}
              </span>
              <span className="text-[10px] text-primary font-mono font-bold">
                Lv.{level}
              </span>
            </div>
            <div className="w-24 h-1 bg-border rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>
          <span className="text-xs font-mono text-primary font-bold">
            {progress.totalXP} XP
          </span>
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={toggleMobileMenu}
          className="lg:hidden p-2 rounded border border-border text-text-muted hover:text-primary hover:border-primary/50 transition-colors"
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Scanline effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
        <div className="absolute left-0 right-0 h-px bg-primary/20 animate-scan" />
      </div>
    </header>
  );
}

export function ClassificationBanner({ classification }: { classification: string }) {
  const colorMap: Record<string, string> = {
    'UNCLASSIFIED': 'text-text-muted border-text-dim',
    'CONFIDENTIAL': 'text-blue-400 border-blue-400/30',
    'SECRET': 'text-warning border-warning/30',
    'TOP SECRET': 'text-danger border-danger/30',
    'EYES ONLY': 'text-secondary border-secondary/30',
  };
  const cls = colorMap[classification] ?? colorMap['UNCLASSIFIED'];
  return (
    <div className={clsx('text-center text-[10px] font-mono tracking-[0.3em] py-0.5 border-b', cls)}>
      {classification}
    </div>
  );
}
