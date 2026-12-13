'use client';

import { motion } from 'framer-motion';
import { EASE_PREMIUM, VIEWPORT_ONCE } from '@/lib/motion';

interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  highlight?: string;
  description?: string;
  align?: 'left' | 'center';
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  highlight,
  description,
  align = 'left',
}: SectionHeaderProps) {
  const isCentered = align === 'center';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.55, ease: EASE_PREMIUM }}
      className={
        isCentered
          ? 'mx-auto mb-14 max-w-2xl text-center'
          : 'mb-14 max-w-2xl text-left'
      }
    >
      <div
        className={`mb-4 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-mono tracking-widest text-zinc-400 uppercase ${
          isCentered ? 'mx-auto' : ''
        }`}
      >
        <span className="text-violet-400">{index}</span>
        <span className="h-1 w-1 rounded-full bg-zinc-600" aria-hidden="true" />
        <span>{eyebrow}</span>
      </div>

      <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
        {title}{' '}
        {highlight ? (
          <span className="text-gradient-accent">{highlight}</span>
        ) : null}
      </h2>

      {description ? (
        <p className="mt-4 text-base leading-relaxed text-zinc-400 sm:text-lg">
          {description}
        </p>
      ) : null}
    </motion.div>
  );
}
