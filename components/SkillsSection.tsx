'use client';

import { motion } from 'framer-motion';
import {
  BarChart3,
  BrainCircuit,
  Code2,
  Database,
  Layout,
  Wrench,
} from 'lucide-react';
import { skillCategories } from '@/data/skills';
import type { SkillIconName } from '@/lib/types';
import { GlowCard } from '@/components/ui/GlowCard';
import { StaggerGrid, StaggerItem } from '@/components/ui/MotionPrimitives';
import { SectionHeader } from '@/components/ui/SectionHeader';

const ICON_MAP: Record<SkillIconName, typeof Code2> = {
  code: Code2,
  brain: BrainCircuit,
  layout: Layout,
  database: Database,
  wrench: Wrench,
  barChart: BarChart3,
};

export function SkillsSection() {
  return (
    <section id="skills" className="relative py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          index="02"
          eyebrow="Technical Arsenal"
          title="Skills engineered for"
          highlight="modern data & web systems."
          description="Organized across languages, analytics & AI frameworks, web technologies, databases, and everyday productivity platforms."
        />

        <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
          {skillCategories.map((category, idx) => {
            const Icon = ICON_MAP[category.icon] ?? Code2;
            const spanClass =
              idx < 2 ? 'lg:col-span-3' : 'lg:col-span-2';
            const iconStyle =
              category.accent === 'violet'
                ? 'border-violet-500/30 bg-violet-500/10 text-violet-300'
                : 'border-sky-500/30 bg-sky-500/10 text-sky-300';

            return (
              <StaggerItem key={category.id} className={spanClass}>
                <GlowCard accent={category.accent} className="h-full">
                  <div className="flex items-center justify-between gap-4">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${iconStyle}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs text-zinc-500">
                      {String(category.skills.length).padStart(2, '0')} ITEMS
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl font-semibold text-white">
                    {category.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {category.description}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2.5">
                    {category.skills.map((skill) => (
                      <motion.div
                        key={skill.name}
                        whileHover={{ y: -2, scale: 1.02 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                        className="group/chip rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 transition-colors hover:border-white/20 hover:bg-white/[0.06]"
                      >
                        <p className="text-sm font-medium text-zinc-100">
                          {skill.name}
                        </p>
                        {skill.context ? (
                          <p className="mt-0.5 text-[11px] text-zinc-400">
                            {skill.context}
                          </p>
                        ) : null}
                      </motion.div>
                    ))}
                  </div>
                </GlowCard>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
