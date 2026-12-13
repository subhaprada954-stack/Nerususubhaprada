'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface GlowCardProps {
  children: ReactNode;
  className?: string;
  accent?: 'violet' | 'blue';
}

export function GlowCard({
  children,
  className,
  accent = 'violet',
}: GlowCardProps) {
  const borderHover =
    accent === 'violet'
      ? 'hover:border-violet-500/40'
      : 'hover:border-sky-500/40';

  const glowColor =
    accent === 'violet'
      ? 'from-violet-600/15 via-transparent to-transparent'
      : 'from-sky-500/15 via-transparent to-transparent';

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0e0e13]/90 p-6 backdrop-blur-xl transition-colors duration-300',
        borderHover,
        className
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -inset-px bg-gradient-to-br opacity-0 transition-opacity duration-500 group-hover:opacity-100',
          glowColor
        )}
      />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
