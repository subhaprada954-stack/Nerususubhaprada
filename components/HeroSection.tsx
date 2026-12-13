'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Download,
  Github,
  Linkedin,
  Mail,
  Sparkles,
} from 'lucide-react';
import { profileData } from '@/data/profile';
import { EASE_PREMIUM } from '@/lib/motion';

export function HeroSection() {
  const [taglineIndex, setTaglineIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTaglineIndex(
        (prev) => (prev + 1) % profileData.animatedTaglines.length
      );
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  const currentTagline = profileData.animatedTaglines[taglineIndex];

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden pt-24 pb-16 sm:pt-28 lg:pt-24"
    >
      {/* Ambient Background Layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-60"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.22, 0.34, 0.22],
        }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -left-32 top-16 h-[420px] w-[420px] rounded-full bg-violet-600/25 blur-[130px]"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.18, 0.28, 0.18],
        }}
        transition={{
          duration: 11,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 1.5,
        }}
        className="pointer-events-none absolute -right-24 bottom-12 h-[440px] w-[440px] rounded-full bg-blue-600/20 blur-[140px]"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Column */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              {profileData.availabilityBadge}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: EASE_PREMIUM }}
            className="mt-6 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]"
          >
            Hi, I&apos;m{' '}
            <span className="text-gradient block sm:inline">
              {profileData.name}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: EASE_PREMIUM }}
            className="mt-4 font-display text-xl font-semibold text-zinc-200 sm:text-2xl"
          >
            {profileData.role}
          </motion.p>

          {/* Animated Building Statement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22, ease: EASE_PREMIUM }}
            className="mt-3 flex flex-wrap items-center gap-2 text-base text-zinc-400 sm:text-lg"
          >
            <span className="inline-flex items-center gap-1.5 text-zinc-400">
              <Sparkles className="h-4 w-4 text-violet-400" aria-hidden="true" />
              Building
            </span>
            <div className="flex min-h-[1.75rem] items-center">
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentTagline}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: EASE_PREMIUM }}
                  className="inline-block font-mono text-sm font-semibold text-sky-300 sm:text-base"
                >
                  {currentTagline}
                </motion.span>
              </AnimatePresence>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28, ease: EASE_PREMIUM }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg"
          >
            {profileData.heroIntro}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35, ease: EASE_PREMIUM }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              href="#projects"
              className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition-shadow hover:shadow-violet-500/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <span>View My Work</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </motion.a>

            <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              href={profileData.resumeUrl}
              download={profileData.resumeFileName}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-zinc-100 backdrop-blur-md transition-colors hover:border-violet-400/50 hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <Download className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <span>Download Resume</span>
            </motion.a>
          </motion.div>

          {/* Social Links */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.42, ease: EASE_PREMIUM }}
            className="mt-9 flex items-center gap-4"
          >
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-500">
              Connect
            </span>
            <span className="h-px w-8 bg-white/15" aria-hidden="true" />
            <div className="flex items-center gap-2.5">
              <a
                href={profileData.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-300 transition-all hover:-translate-y-0.5 hover:border-violet-400/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={profileData.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-300 transition-all hover:-translate-y-0.5 hover:border-sky-400/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={profileData.socials.email}
                aria-label="Send email"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-300 transition-all hover:-translate-y-0.5 hover:border-violet-400/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Visual Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.2, ease: EASE_PREMIUM }}
          className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none"
        >
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.01] p-2 shadow-2xl shadow-violet-950/30 backdrop-blur-xl">
            <div className="relative aspect-square w-full overflow-hidden rounded-[20px] bg-[#0b0b0f]">
              <Image
                src={profileData.profileImage}
                alt={`${profileData.name} — Data Analytics, Generative AI, and Engineering visual`}
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 480px"
                className="object-cover"
              />
            </div>

            {/* Bottom Caption Strip */}
            <div className="mt-2 flex items-center justify-between rounded-2xl border border-white/[0.06] bg-[#0d0d12]/90 px-4 py-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  Core Focus
                </p>
                <p className="text-sm font-medium text-white">
                  Data Science • Gen AI • BI
                </p>
              </div>
              <span className="rounded-full border border-violet-500/30 bg-violet-500/15 px-3 py-1 font-mono text-xs text-violet-300">
                B.Tech CSE
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
