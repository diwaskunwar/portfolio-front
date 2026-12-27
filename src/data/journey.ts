/* The career as data: read by the page and by the 3D model beside it. */

export interface Entry {
  /** `detour` is the self-taught stretch: no institution, no employer. */
  kind: 'study' | 'work' | 'detour';
  title: string;
  /**
   * The chapter's opening line, with a nod to Game of Thrones. Each one has
   * to be a plain, true sentence for someone who never saw the show.
   */
  joke: string;
  org: string;
  location?: string;
  period: string;
  /** Aside, such as a promotion track or an overlap with study. */
  note?: string;
  current?: boolean;
  badge?: string;
  domains?: string[];
  description: string[];
  skills?: string[];
}

/* One chronological thread. Study, the self-taught detour, and work are the
   same story: the path ran through JavaScript and PHP before it reached
   Python, and the first job started during the final year of the degree.
   Splitting any of that into separate sections broke the sequence. */
export const ENTRIES: Entry[] = [
  {
    kind: 'study',
    title: 'High School',
    joke: 'You know nothing. That was the whole appeal.',
    org: 'Caspian Valley College, Kumaripati',
    location: 'Lalitpur, Nepal',
    period: 'Completed',
    description: [
      'Management with Computer Science. The first time code was on the timetable, and the first time it was more interesting than the timetable.',
    ],
  },
  {
    kind: 'study',
    title: 'Bachelor in Computer Application',
    joke: 'Winter is coming. It came, and it stayed five years.',
    org: 'Kathmandu College of Technology, Tribhuvan University',
    location: 'Bhaktapur, Nepal',
    period: 'Sep 2019 to Jun 2024',
    note: 'Five years, not four. COVID took the extra one',
    description: [
      'A four-year degree that ran to five, because the world closed halfway through it.',
      'Campus shut, lectures moved to a laptop, and the syllabus slowed to a crawl. What that actually bought was time, and most of what stuck got learned in it rather than in class.',
    ],
  },
  {
    kind: 'detour',
    title: 'Learning it in the wrong order',
    joke: 'Chaos is a ladder. I climbed it in the wrong order.',
    org: 'Self-taught, between lockdowns',
    period: '2020 to 2023',
    note: 'The part nobody puts on a resume',
    description: [
      'Nobody starts at machine learning. The first thing that worked was JavaScript, then React, because a page that changes the instant you click it is the fastest reward programming gives a beginner.',
      'PHP and Laravel came next, on the backend, where the reward is quieter and the bugs live a lot longer. That is where the habit of caring how a system actually runs came from.',
      'Python and AI/ML sat in the background the whole time. Borrowed notebooks, small models, no plan, and no idea it would become the job. It was just the tab that never got closed.',
    ],
    skills: ['JavaScript', 'React', 'PHP', 'Laravel', 'MySQL', 'Python'],
  },
  {
    kind: 'work',
    title: 'Data Science Intern',
    joke: 'The night is dark and full of dataframes.',
    org: 'Inspiring Lab',
    location: 'Lalitpur, Nepal',
    period: 'Nov 2023 to Mar 2024',
    note: 'Final year of the degree. The side interest became the job',
    domains: ['Data pipelines', 'Visualization'],
    description: [
      'The background tab turned into the discipline, one year before graduating.',
      'Built automated ingestion and preprocessing pipelines to clean multi-source datasets, and the dashboards that made their output legible to people who were never going to read a notebook.',
    ],
    skills: ['Python', 'Pandas', 'Selenium', 'Scrapy', 'FastAPI', 'Git'],
  },
  {
    kind: 'work',
    title: 'Machine Learning Engineer',
    joke: 'Production, like the North, remembers.',
    org: 'Next AI',
    location: 'Kathmandu, Nepal',
    period: 'Jun 2024 to Mar 2026',
    note: 'Graduated and went full time. Trainee to L1 to L2',
    badge: 'Trainee → L1 → L2 · promoted twice in 21 months',
    domains: ['EdTech', 'Legal tech', 'Agentic AI', 'Computer vision'],
    description: [
      'Architected production Agentic RAG pipelines on Qdrant hybrid vector search, improving retrieval precision by roughly 35% while cutting query latency.',
      'Ran the full lifecycle for 5+ domain LLMs: instruction tuning, benchmark evaluation, quantization, and deployment, for roughly 30% accuracy over baseline.',
      'Built ML microservices across 3+ enterprise deployments, reducing integration overhead by roughly 40%.',
    ],
    skills: [
      'PyTorch', 'Hugging Face', 'Finetuning', 'Quantization', 'Agentic RAG',
      'Qdrant', 'FastAPI', 'MongoDB', 'MinIO', 'CI/CD',
    ],
  },
  {
    kind: 'work',
    title: 'Senior AI Engineer',
    joke: 'All services must die. Mine leave a trace.',
    org: 'CantorDust',
    location: 'Kathmandu, Nepal',
    period: 'Apr 2026 to Oct 2026',
    domains: ['Agentic AI', 'Open source AI', 'Pharmaceutical tech'],
    description: [
      'Architected Hermes, an adaptive multi-agent orchestration framework that plans, delegates across sub-agents, executes dynamic tool calls, and reverse-engineers its own decision paths for auditability.',
      'Engineered the pharmaceutical AI infrastructure behind Dolpo: multi-agent reasoning for regulatory dossier compilation, compliance validation, and source-grounded calculation.',
    ],
    skills: [
      'Python', 'Hermes Agent', 'LangGraph', 'Multi-agent orchestration',
      'FastAPI', 'Kubernetes', 'Docker',
    ],
  },
  {
    kind: 'work',
    title: 'AI Engineer',
    joke: 'A large company has many faces. Each one wants an AI.',
    org: 'Hulas Infra',
    location: 'Kathmandu, Nepal',
    period: 'Nov 2026 to now',
    current: true,
    domains: ['Enterprise AI', 'AI products', 'Innovation'],
    description: [
      'AI engineering across Hulas group infrastructure: finding where AI changes how a large corporate actually works, and building it.',
      'Designing and shipping AI solution products for teams across the group, from first prototype to daily use, with automation as the last mile rather than the headline.',
    ],
    skills: [
      'Python', 'LLMs', 'Agentic AI', 'FastAPI', 'Docker',
    ],
  },
];
