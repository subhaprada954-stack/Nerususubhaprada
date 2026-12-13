# Nerusu Subhaprada — Developer & Data Analytics Portfolio

A modern, responsive, production-ready personal portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Lucide React**, configured for seamless deployment on **Vercel**.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion (with `prefers-reduced-motion` support via `MotionConfig`)
- **Icons:** Lucide React
- **Deployment:** Vercel

---

## Project Structure

```text
├── app/
│   ├── api/contact/route.ts   # Serverless contact form endpoint (supports Resend)
│   ├── layout.tsx             # Root layout, Google Fonts, SEO & Open Graph metadata
│   ├── opengraph-image.tsx    # Dynamic Open Graph social share image
│   ├── page.tsx               # Main portfolio page assembling all sections
│   ├── robots.ts              # robots.txt generator
│   └── sitemap.ts             # sitemap.xml generator
├── components/
│   ├── ui/                    # Reusable UI & motion primitives (GlowCard, Badge, etc.)
│   ├── AboutSection.tsx
│   ├── ContactSection.tsx
│   ├── ExperienceSection.tsx
│   ├── Footer.tsx
│   ├── HeroSection.tsx
│   ├── Navbar.tsx
│   ├── ProjectsSection.tsx
│   ├── Providers.tsx
│   └── SkillsSection.tsx
├── data/
│   ├── experience.ts          # Experience, Education, Certifications & Achievements
│   ├── profile.ts             # Personal info, bio, stats, social links & resume path
│   ├── projects.ts            # Featured projects showcase
│   └── skills.ts              # Categorized technical skills
├── lib/
│   ├── motion.ts              # Shared Framer Motion variants & easing presets
│   ├── types.ts               # Centralized TypeScript interfaces
│   └── utils.ts               # Utility helpers & URL resolution
├── public/
│   ├── images/                # Local optimized SVG/image assets
│   └── Nerusu-Subhaprada-Resume.pdf
├── styles/
│   └── globals.css            # Tailwind base styles & glassmorphism utilities
├── .env.example               # Example environment variables
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables (Optional)

Copy `.env.example` to `.env.local` if you want to enable live email delivery via [Resend](https://resend.com) or set a custom canonical domain:

```bash
cp .env.example .env.local
```

Variables in `.env.example`:
- `NEXT_PUBLIC_SITE_URL` — Canonical site URL for metadata, Open Graph, `sitemap.xml`, and `robots.txt`
- `RESEND_API_KEY` — Optional API key from Resend to send contact form emails directly
- `CONTACT_RECIPIENT_EMAIL` — Destination inbox for contact messages
- `CONTACT_FROM_EMAIL` — Verified sender address for Resend

### 3. Run Development Server

```bash
npm run dev
```

Open `http://localhost:3000` in your browser during local development.

### 4. Type-Check, Lint & Build

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

---

## How to Customize Content

All portfolio content is stored in `data/` so you can update text, links, skills, and projects without touching React component logic:

### Update Personal Info, Bio & Social Links
Edit **`data/profile.ts`**:
- Update `name`, `role`, `animatedTaglines`, `heroIntro`, `email`, `phone`, and `about` paragraphs.
- Replace the placeholder URLs in `socials.github` and `socials.linkedin` with your real profile links.

### Update Technical Skills
Edit **`data/skills.ts`**:
- Add, remove, or reorder items inside `skillCategories` (`Programming Languages`, `Data Science, BI & AI`, `Frontend & Web Technologies`, `Databases & Data Management`, `Tools & Platforms`).

### Add or Edit Projects
Edit **`data/projects.ts`**:
- The 3 initial items are sample templates aligned with your stack (`isSamplePlaceholder: true`).
- Replace `title`, `summary`, `highlights`, `technologies`, `liveUrl`, `githubUrl`, and `image`, and remove `isSamplePlaceholder: true` (or set it to `false`) once you add your real project repositories.
- To add a new project, append a new object matching `ProjectItem` to `projectsData`.

### Update Experience, Education & Certifications
Edit **`data/experience.ts`**:
- Add exact start/end dates in `duration` for your training and B.Tech degree.
- Add new roles, certifications, or hackathon achievements directly to `timelineData`, `certificationsData`, or `achievementsData`.

### Update Profile Image & Resume PDF
- **Profile Image:** Place your portrait or visual inside `public/images/` (e.g., `public/images/profile.jpg`) and update `profileImage` in `data/profile.ts`.
- **Resume PDF:** Replace `public/Nerusu-Subhaprada-Resume.pdf` with your latest PDF file (or update `resumeUrl` and `resumeFileName` in `data/profile.ts` to match your filename).

---

## Deploying to Vercel

1. Push this repository to **GitHub**, **GitLab**, or **Bitbucket**.
2. Go to [vercel.com/new](https://vercel.com/new) and import your repository.
3. Vercel automatically detects Next.js (`npm run build`, `.next` output directory) — no custom server or Docker setup is needed.
4. *(Optional)* Add `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `CONTACT_RECIPIENT_EMAIL`, and `CONTACT_FROM_EMAIL` in **Project Settings → Environment Variables**.
5. Click **Deploy**.
