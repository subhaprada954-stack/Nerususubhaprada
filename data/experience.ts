import { AchievementItem, CertificationItem, TimelineEntry } from '@/lib/types';

export const timelineData: TimelineEntry[] = [
  {
    id: 'mydream-data-analytics-ai',
    type: 'experience',
    title: 'Data Analytics with AI',
    organization: 'Mydream Cooperative Training',
    // Update with exact start and end dates (e.g., "2024 – 2025")
    duration: 'Hands-on Training & Analytics Program',
    location: 'Technical Training',
    summary:
      'Executed end-to-end data cleaning, statistical exploration, SQL querying, and executive dashboard development across Python, Excel, and Power BI workflows.',
    responsibilities: [
      'Performed data cleaning, preprocessing, and transformation using Python, Pandas, and NumPy—handling missing values, duplicate records, outliers, and inconsistent formats.',
      'Conducted Exploratory Data Analysis (EDA) using Pandas (filtering, grouping, merging, aggregation) and NumPy statistical computations to uncover trends and correlations.',
      'Created data visualizations in Matplotlib including bar charts, line graphs, histograms, scatter plots, and pie charts.',
      'Wrote SQL queries with SELECT, WHERE, GROUP BY, ORDER BY, JOIN, subqueries, and aggregate functions to extract and analyze relational datasets.',
      'Designed interactive Power BI dashboards with charts, KPI cards, slicers, filters, drill-down views, and custom DAX calculated columns and measures.',
      'Utilized Microsoft Excel for conditional formatting, Pivot Tables, Pivot Charts, and advanced formulas (VLOOKUP, XLOOKUP, IF, SUMIF, COUNTIF, INDEX-MATCH).',
    ],
    achievements: [
      'Delivered comprehensive analytical reports and interactive dashboards to support data-driven business decision-making.',
      'Improved dataset reliability and consistency across multi-source tabular workflows.',
    ],
    technologies: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'SQL', 'Power BI', 'DAX', 'MS Excel'],
  },
  {
    id: 'btech-cse-nirula',
    type: 'education',
    title: 'B.Tech in Computer Science and Engineering',
    organization: 'Nirula Institute of Technology and Science for Women',
    // Update with exact graduation year range (e.g., "2021 – 2025")
    duration: 'Undergraduate Engineering Degree',
    credential: 'CGPA: 8.98 / 10',
    summary:
      'Built a strong academic foundation in computer science fundamentals, databases, programming, web technologies, and applied data & AI systems.',
    responsibilities: [
      'Core coursework spanning programming languages, database management (MySQL), web technologies (HTML, CSS, JavaScript), and modern computing.',
      'Participated in technical hackathons and collaborative engineering initiatives.',
    ],
    achievements: [
      'Maintained strong academic standing with an 8.98 CGPA in Computer Science and Engineering.',
      'Participated in Smart India Hackathon (SIH), applying collaborative problem-solving to real-world challenges.',
    ],
    technologies: ['Computer Science', 'MySQL', 'Python', 'Web Technologies', 'Git & GitHub'],
  },
];

export const certificationsData: CertificationItem[] = [
  {
    id: 'nptel-python-silver',
    title: 'NPTEL Silver Certification on Python',
    issuer: 'NPTEL',
    category: 'Programming',
  },
];

export const achievementsData: AchievementItem[] = [
  {
    id: 'sih-participant',
    title: 'Smart India Hackathon (SIH)',
    description:
      'Participated in the Smart India Hackathon, collaborating under tight timelines to ideate and engineer technology-driven solutions.',
    tag: 'National Hackathon',
  },
];
