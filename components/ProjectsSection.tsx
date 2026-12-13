'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, FolderGit2, Github } from 'lucide-react';
import { projectsData } from '@/data/projects';
import { Badge } from '@/components/ui/Badge';
import { StaggerGrid, StaggerItem } from '@/components/ui/MotionPrimitives';
import { SectionHeader } from '@/components/ui/SectionHeader';

export function ProjectsSection() {
  return (
    <section id="projects" className="relative py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          index="03"
          eyebrow="Featured Projects"
          title="Selected work in"
          highlight="analytics & AI."
          description="Curated case studies illustrating end-to-end data cleaning, SQL modeling, Power BI storytelling, and generative AI integration."
        />

        <StaggerGrid className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {projectsData.map((project) => (
            <StaggerItem key={project.id} className="flex">
              <motion.article
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="group flex w-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0e0e13] transition-colors duration-300 hover:border-violet-500/40"
              >
                {/* Preview Image */}
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/[0.07] bg-[#09090d]">
                  <Image
                    src={project.image}
                    alt={`${project.title} preview`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e0e13] via-transparent to-transparent opacity-60"
                  />
                  <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                    <Badge variant="accent" className="backdrop-blur-md">
                      {project.category}
                    </Badge>
                    {project.isSamplePlaceholder ? (
                      <Badge variant="default" className="backdrop-blur-md">
                        Sample Template
                      </Badge>
                    ) : null}
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl font-bold text-white transition-colors group-hover:text-violet-300">
                        {project.title}
                      </h3>
                      <FolderGit2
                        className="mt-1 h-5 w-5 shrink-0 text-zinc-500 transition-colors group-hover:text-sky-400"
                        aria-hidden="true"
                      />
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                      {project.summary}
                    </p>

                    <ul className="mt-4 space-y-2">
                      {project.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs leading-relaxed text-zinc-300"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Tech & Links Footer */}
                  <div className="mt-6 border-t border-white/[0.07] pt-5">
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-violet-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${project.title} source code on GitHub`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-transparent px-4 py-2.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                      >
                        <Github className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Code</span>
                      </a>
                    </div>
                  </div>
                </div>
              </motion.article>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
