import type { ButtonHTMLAttributes, InputHTMLAttributes, LabelHTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={clsx('rounded-lg border border-border-soft bg-surface', className)}>
      {children}
    </div>
  );
}

export function Button({
  className,
  variant = 'primary',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none';
  const variants = {
    primary: 'bg-amber text-ink hover:bg-amber/90',
    ghost: 'border border-border text-fg hover:bg-surface-2',
    danger: 'bg-loss-soft text-loss hover:bg-loss/20',
  };
  return <button className={clsx(base, variants[variant], className)} {...props} />;
}

export function Label(props: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-faint" {...props} />;
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={clsx(
        'w-full rounded-md border border-border bg-surface-2 px-3 py-2 text-sm text-fg placeholder:text-faint',
        'focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber',
        className
      )}
      {...props}
    />
  );
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'gain' | 'loss' }) {
  const tones = {
    neutral: 'bg-surface-3 text-muted',
    gain: 'bg-gain-soft text-gain',
    loss: 'bg-loss-soft text-loss',
  };
  return (
    <span className={clsx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize', tones[tone])}>
      {children}
    </span>
  );
}
