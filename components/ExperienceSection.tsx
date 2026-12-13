'use client';

import { Award, Briefcase, GraduationCap, ShieldCheck, Trophy } from 'lucide-react';
import {
  achievementsData,
  certificationsData,
  timelineData,
} from '@/data/experience';
import { Badge } from '@/components/ui/Badge';
import { GlowCard } from '@/components/ui/GlowCard';
import { Reveal, StaggerGrid, StaggerItem } from '@/components/ui/MotionPrimitives';
import { SectionHeader } from '@/components/ui/SectionHeader';

export function ExperienceSection() {
  return (
    <section id="experience" className="relative py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          index="04"
          eyebrow="Experience & Education"
          title="Academic foundation &"
          highlight="practical training."
          description="Hands-on experience in data analytics and BI reporting, paired with a Computer Science & Engineering degree and industry certifications."
        />

        {/* Timeline */}
        <div className="relative space-y-8 pl-6 before:absolute before:bottom-4 before:left-[11px] before:top-4 before:w-px before:bg-gradient-to-b before:from-violet-500/70 before:via-sky-500/40 before:to-transparent sm:pl-10 sm:before:left-[15px]">
          {timelineData.map((entry, idx) => {
            const isExperience = entry.type === 'experience';
            const Icon = isExperience ? Briefcase : GraduationCap;

            return (
              <Reveal key={entry.id} delay={idx * 0.08} className="relative">
                {/* Timeline Dot */}
                <span
                  aria-hidden="true"
                  className={
                    isExperience
                      ? 'absolute -left-[25px] top-6 flex h-6 w-6 items-center justify-center rounded-full border border-violet-400/50 bg-[#0d0d14] text-violet-300 shadow-[0_0_16px_rgba(124,58,237,0.45)] sm:-left-[41px] sm:h-8 sm:w-8'
                      : 'absolute -left-[25px] top-6 flex h-6 w-6 items-center justify-center rounded-full border border-sky-400/50 bg-[#0d0d14] text-sky-300 shadow-[0_0_16px_rgba(56,189,248,0.4)] sm:-left-[41px] sm:h-8 sm:w-8'
                  }
                >
                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>

                <GlowCard
                  accent={isExperience ? 'violet' : 'blue'}
                  className="p-6 sm:p-8"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Badge variant={isExperience ? 'accent' : 'subtle'}>
                          {isExperience ? 'Experience' : 'Education'}
                        </Badge>
                        {entry.credential ? (
                          <Badge variant="default">{entry.credential}</Badge>
                        ) : null}
                      </div>

                      <h3 className="mt-3 font-display text-xl font-bold text-white sm:text-2xl">
                        {entry.title}
                      </h3>
                      <p className="mt-1 text-base font-medium text-zinc-300">
                        {entry.organization}
                      </p>
                    </div>

                    <span className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-zinc-300">
                      {entry.duration}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
                    {entry.summary}
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                      <h4 className="mb-3 font-mono text-xs uppercase tracking-widest text-zinc-400">
                        Key Responsibilities
                      </h4>
                      <ul className="space-y-2.5">
                        {entry.responsibilities.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-300"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="lg:col-span-5">
                      <h4 className="mb-3 font-mono text-xs uppercase tracking-widest text-zinc-400">
                        Highlights & Outcomes
                      </h4>
                      <ul className="space-y-2.5">
                        {entry.achievements.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-sm leading-relaxed text-zinc-300"
                          >
                            <Award
                              className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 flex flex-wrap gap-1.5">
                        {entry.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </GlowCard>
              </Reveal>
            );
          })}
        </div>

        {/* Certifications & Hackathon Achievements */}
        <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className={certificationsData.length > 1 ? 'lg:col-span-8' : 'lg:col-span-6'}>
            <Reveal>
              <h3 className="mb-5 flex items-center gap-2.5 font-display text-xl font-bold text-white">
                <ShieldCheck className="h-5 w-5 text-violet-400" aria-hidden="true" />
                <span>Certifications</span>
              </h3>
            </Reveal>

            <StaggerGrid
              className={
                certificationsData.length > 1
                  ? 'grid grid-cols-1 gap-4 sm:grid-cols-2'
                  : 'grid grid-cols-1 gap-4'
              }
            >
              {certificationsData.map((cert) => (
                <StaggerItem key={cert.id}>
                  <GlowCard accent="violet" className="h-full p-6">
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <span className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                          {cert.category}
                        </span>
                        <h4 className="mt-2 font-display text-lg font-bold text-white">
                          {cert.title}
                        </h4>
                      </div>
                      <p className="mt-3 text-sm text-zinc-400">
                        Issued by {cert.issuer}
                      </p>
                    </div>
                  </GlowCard>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>

          <div className={certificationsData.length > 1 ? 'lg:col-span-4' : 'lg:col-span-6'}>
            <Reveal>
              <h3 className="mb-5 flex items-center gap-2.5 font-display text-xl font-bold text-white">
                <Trophy className="h-5 w-5 text-sky-400" aria-hidden="true" />
                <span>Achievements</span>
              </h3>
            </Reveal>

            <StaggerGrid className="space-y-4">
              {achievementsData.map((achievement) => (
                <StaggerItem key={achievement.id}>
                  <GlowCard accent="blue" className="p-6">
                    <Badge variant="subtle">{achievement.tag}</Badge>
                    <h4 className="mt-4 font-display text-lg font-bold text-white">
                      {achievement.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {achievement.description}
                    </p>
                  </GlowCard>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </div>
    </section>
  );
}
