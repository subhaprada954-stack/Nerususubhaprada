export type SkillIconName =
  | 'code'
  | 'database'
  | 'brain'
  | 'layout'
  | 'wrench'
  | 'barChart';

export interface StatItem {
  label: string;
  value: string;
  detail?: string;
}

export interface SocialLinks {
  github: string;
  linkedin: string;
  email: string;
}

export interface ProfileData {
  name: string;
  initials: string;
  brandName: string;
  role: string;
  animatedTaglines: string[];
  availabilityBadge: string;
  heroIntro: string;
  location: string;
  email: string;
  phone: string;
  resumeUrl: string;
  resumeFileName: string;
  profileImage: string;
  socials: SocialLinks;
  about: {
    headline: string;
    introduction: string;
    journey: string;
    specialization: string;
    problemSolving: string;
  };
  stats: StatItem[];
  softSkills: string[];
}

export interface SkillEntry {
  name: string;
  context?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  icon: SkillIconName;
  accent: 'violet' | 'blue';
  skills: SkillEntry[];
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  image: string;
  technologies: string[];
  liveUrl: string;
  githubUrl: string;
  featured: boolean;
  isSamplePlaceholder?: boolean;
  highlights: string[];
}

export interface TimelineEntry {
  id: string;
  type: 'experience' | 'education';
  title: string;
  organization: string;
  duration: string;
  location?: string;
  credential?: string;
  summary: string;
  responsibilities: string[];
  achievements: string[];
  technologies: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  category: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  tag: string;
}
