import type { ReactNode } from 'react';

export default function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'neutral',
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
  tone?: 'neutral' | 'gain' | 'loss';
}) {
  const toneClass = tone === 'gain' ? 'text-gain' : tone === 'loss' ? 'text-loss' : 'text-fg';

  return (
    <div className="rounded-lg border border-border-soft bg-surface p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs uppercase tracking-wide text-faint">{label}</span>
        {icon && <span className="text-faint">{icon}</span>}
      </div>
      <p className={`font-display text-2xl font-semibold tabular-nums ${toneClass}`}>{value}</p>
      {hint && <p className="mt-1 font-mono text-xs text-muted">{hint}</p>}
    </div>
  );
}
