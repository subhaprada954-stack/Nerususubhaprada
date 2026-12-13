import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'accent' | 'subtle';
  className?: string;
}

export function Badge({
  children,
  variant = 'default',
  className,
}: BadgeProps) {
  const styles = {
    default: 'border-white/10 bg-white/[0.04] text-zinc-300',
    accent: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
    subtle: 'border-sky-500/25 bg-sky-500/10 text-sky-300',
  }[variant];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium tracking-wide',
        styles,
        className
      )}
    >
      {children}
    </span>
  );
}
