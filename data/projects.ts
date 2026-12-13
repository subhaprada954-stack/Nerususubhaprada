import { ProjectItem } from '@/lib/types';

/**
 * Editable Project Showcase Data
 * Note: Your uploaded resume had an empty PROJECT section, so these 3 projects
 * are realistic sample placeholders aligned with your Python, SQL, Power BI,
 * Data Analytics, and Generative AI skills. Replace titles, descriptions,
 * images, and URLs here as you publish your repositories.
 */
export const projectsData: ProjectItem[] = [
  {
    id: 'executive-sales-bi-suite',
    title: 'Executive Sales & Retention BI Suite',
    category: 'Business Intelligence & SQL',
    summary:
      'End-to-end analytical reporting system combining MySQL extraction queries, DAX calculated measures, and multi-page Power BI drill-down dashboards for revenue and customer retention tracking.',
    image: '/images/project-bi-dashboard.svg',
    technologies: ['Power BI', 'DAX', 'MySQL', 'MS Excel', 'Data Modeling'],
    liveUrl: 'https://github.com/subhaprada-nerusu',
    githubUrl: 'https://github.com/subhaprada-nerusu',
    featured: true,
    isSamplePlaceholder: true,
    highlights: [
      'Designed dynamic KPI cards, slicers, and regional drill-down views',
      'Built optimized SQL JOINs, subqueries, and aggregate views in MySQL',
      'Automated spreadsheet validation with Pivot Tables and XLOOKUP/INDEX-MATCH',
    ],
  },
  {
    id: 'automated-eda-preprocessing-engine',
    title: 'Automated EDA & Data Quality Pipeline',
    category: 'Data Analytics & Python',
    summary:
      'Reusable Python workflow using Pandas and NumPy to detect missing values, deduplicate records, handle statistical outliers, and generate visual Exploratory Data Analysis reports.',
    image: '/images/project-eda-pipeline.svg',
    technologies: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Jupyter'],
    liveUrl: 'https://github.com/subhaprada-nerusu',
    githubUrl: 'https://github.com/subhaprada-nerusu',
    featured: true,
    isSamplePlaceholder: true,
    highlights: [
      'Standardized inconsistent schema formats and missing-value imputation',
      'Computed correlation matrices and multi-dimensional group aggregations',
      'Exported publication-ready histograms, scatter plots, and trend charts',
    ],
  },
  {
    id: 'agentic-ai-insight-assistant',
    title: 'Generative & Agentic AI Insight Assistant',
    category: 'Generative AI & Web',
    summary:
      'Interactive analytics assistant concept pairing structured SQL/Pandas data workflows with Generative AI summarization to translate raw operational metrics into plain-language executive briefs.',
    image: '/images/project-ai-assistant.svg',
    technologies: ['Python', 'Generative AI', 'Agentic AI', 'JavaScript', 'HTML/CSS'],
    liveUrl: 'https://github.com/subhaprada-nerusu',
    githubUrl: 'https://github.com/subhaprada-nerusu',
    featured: true,
    isSamplePlaceholder: true,
    highlights: [
      'Structured prompt pipelines for summarizing anomaly and KPI shifts',
      'Clean responsive web interface built with semantic HTML, CSS & JS',
      'Designed around ethical, transparent, and verifiable data citations',
    ],
  },
];
