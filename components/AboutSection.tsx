'use client';

import { Compass, Layers, Lightbulb, UserCheck } from 'lucide-react';
import { profileData } from '@/data/profile';
import { GlowCard } from '@/components/ui/GlowCard';
import { Reveal, StaggerGrid, StaggerItem } from '@/components/ui/MotionPrimitives';
import { SectionHeader } from '@/components/ui/SectionHeader';

const PILLARS = [
  {
    key: 'journey' as const,
    label: 'Development Journey',
    icon: Compass,
    accent: 'violet' as const,
  },
  {
    key: 'specialization' as const,
    label: 'Core Specialization',
    icon: Layers,
    accent: 'blue' as const,
  },
  {
    key: 'problemSolving' as const,
    label: 'Problem-Solving Approach',
    icon: Lightbulb,
    accent: 'violet' as const,
  },
];

export function AboutSection() {
  return (
    <section id="about" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          index="01"
          eyebrow="About Me"
          title="Turning complex data into"
          highlight="clarity & impact."
          description={profileData.about.headline}
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Narrative + Soft Skills */}
          <Reveal className="lg:col-span-5">
            <div className="glass-panel flex h-full flex-col justify-between rounded-2xl p-7 sm:p-8">
              <div>
                <div className="mb-5 inline-flex items-center gap-2 rounded-lg border border-violet-500/25 bg-violet-500/10 px-3 py-1.5 text-xs font-mono text-violet-300">
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>PROFILE OVERVIEW</span>
                </div>
                <p className="text-base leading-relaxed text-zinc-300 sm:text-[17px]">
                  {profileData.about.introduction}
                </p>
              </div>

              <div className="mt-8 border-t border-white/[0.08] pt-6">
                <p className="mb-3 font-mono text-xs uppercase tracking-widest text-zinc-400">
                  Professional Strengths
                </p>
                <div className="flex flex-wrap gap-2">
                  {profileData.softSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right: 3 Structured Pillars */}
          <StaggerGrid className="grid grid-cols-1 gap-5 lg:col-span-7">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <StaggerItem key={pillar.key}>
                  <GlowCard accent={pillar.accent} className="p-6">
                    <div className="flex items-start gap-4">
                      <div
                        className={
                          pillar.accent === 'violet'
                            ? 'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-300'
                            : 'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-300'
                        }
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-semibold text-white">
                          {pillar.label}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-400 sm:text-base">
                          {profileData.about[pillar.key]}
                        </p>
                      </div>
                    </div>
                  </GlowCard>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>

        {/* Achievement Statistics */}
        <StaggerGrid className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {profileData.stats.map((stat) => (
            <StaggerItem key={stat.label}>
              <div className="rounded-2xl border border-white/[0.08] bg-[#0d0d12] p-6 transition-colors hover:border-white/15">
                <p className="font-display text-3xl font-bold tracking-tight text-gradient-accent sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {stat.label}
                </p>
                {stat.detail ? (
                  <p className="mt-1 text-xs text-zinc-400">{stat.detail}</p>
                ) : null}
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
