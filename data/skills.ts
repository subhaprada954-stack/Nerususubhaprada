import { SkillCategory } from '@/lib/types';

export const skillCategories: SkillCategory[] = [
  {
    id: 'programming-languages',
    title: 'Programming Languages',
    description: 'Core languages for analytical computing, querying, and interactive web scripting.',
    icon: 'code',
    accent: 'violet',
    skills: [
      { name: 'Python', context: 'Data processing, EDA & AI scripting' },
      { name: 'SQL', context: 'Analytical queries, joins & subqueries' },
      { name: 'JavaScript', context: 'Interactive web interfaces' },
    ],
  },
  {
    id: 'data-ai',
    title: 'Data Science, BI & AI',
    description: 'Libraries and intelligence stacks for visualization, ML, and generative workflows.',
    icon: 'brain',
    accent: 'blue',
    skills: [
      { name: 'Pandas & NumPy', context: 'Cleaning, merging & numerical ops' },
      { name: 'Power BI & DAX', context: 'Interactive dashboards & measures' },
      { name: 'Matplotlib & Seaborn', context: 'Statistical & exploratory charts' },
      { name: 'Tableau', context: 'Visual storytelling & BI reporting' },
      { name: 'Generative & Agentic AI', context: 'AI-powered solution design' },
      { name: 'Machine Learning', context: 'Applied modeling fundamentals' },
    ],
  },
  {
    id: 'frontend-web',
    title: 'Frontend & Web Technologies',
    description: 'Foundational web technologies and collaborative source control.',
    icon: 'layout',
    accent: 'violet',
    skills: [
      { name: 'HTML5', context: 'Semantic document structure' },
      { name: 'CSS3', context: 'Responsive layout & styling' },
      { name: 'JavaScript (ES6+)', context: 'Client-side interactivity' },
      { name: 'Git & GitHub', context: 'Version control & collaboration' },
    ],
  },
  {
    id: 'databases',
    title: 'Databases & Data Management',
    description: 'Structured relational querying, schema exploration, and data integrity.',
    icon: 'database',
    accent: 'blue',
    skills: [
      { name: 'MySQL', context: 'Relational database management' },
      { name: 'SQL Joins & Subqueries', context: 'SELECT, GROUP BY & aggregations' },
      { name: 'Data Preprocessing', context: 'Missing values, duplicates & outliers' },
      { name: 'Exploratory Data Analysis', context: 'Trends, patterns & correlations' },
    ],
  },
  {
    id: 'tools-platforms',
    title: 'Tools & Platforms',
    description: 'Everyday development, spreadsheet modeling, and presentation environments.',
    icon: 'wrench',
    accent: 'violet',
    skills: [
      { name: 'VS Code & Visual Studio', context: 'Primary development IDEs' },
      { name: 'Jupyter Notebook', context: 'Interactive EDA & prototyping' },
      { name: 'Microsoft Excel', context: 'Pivot Tables, XLOOKUP & INDEX-MATCH' },
      { name: 'PowerPoint & Word', context: 'Executive reporting & documentation' },
    ],
  },
];
