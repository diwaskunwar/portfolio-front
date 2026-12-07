/* Shipped products as data. Read by the film's acts and ProductCard. */

export interface Product {
  name: string;
  domain: string;
  /** The company it was built inside. The point of the section. */
  org: string;
  summary: string;
  detail?: string;
  /** One factual line on what it actually handles in production. */
  scope: string;
  /** How it is actually run or reached. Legible to anyone with a shell. */
  command: string;
  stack: string[];
  url?: string;
  /** The headline number, read before any prose. Only what the copy below already states. */
  impact?: { value: string; label: string };
}

/* The three industries the work actually shipped into. */
export const DOMAINS = [
  {
    name: 'Education',
    work: 'Multi-modal language learning and multi-domain assistants, combining ASR, TTS, and vision with adaptive generation.',
  },
  {
    name: 'Legal',
    work: 'Agentic legal retrieval grounded strictly in Nepali precedents, Acts, Regulations, and the Constitution.',
  },
  {
    name: 'Pharmaceutical',
    work: 'Regulatory dossier automation with compliance validation and source-grounded calculation.',
  },
] as const;

/* Products that reached real users, ordered by what they are proudest of.
   Distinct from the open source repositories further down the page. */
export const FLAGSHIP: Product = {
  name: 'Dolpo',
  command: 'docker compose up -d --force-recreate dolpo-api',
  domain: 'Pharmaceutical',
  org: 'CantorDust',
  summary:
    'A multi-agent platform automating regulatory dossiers, with orchestrated sub-agents that plan multi-step execution paths and compile technical documentation.',
  detail:
    'Deterministic reverse-engineering verifies every numerical calculation against the original source specification, so compliance reports carry no hallucinated figures.',
  scope: 'Regulatory dossiers, end to end, under audit',
  stack: ['Python', 'Hermes Agent', 'LLMs', 'FastAPI'],
  url: 'https://dolpo.ai/',
  impact: { value: '0', label: 'hallucinated figures in compliance reports' },
};

export const MAJOR: Product[] = [
  {
    name: 'LEX',
    command: 'curl -s lex.nextai.asia/answer -d @najir.json',
    domain: 'Legal',
    org: 'Next AI',
    summary:
      'Agentic legal retrieval answering strictly from Nepali precedents (Najir), Acts (Ain), Regulations (Niyamawali), and the Constitution (Sambidhan).',
    detail:
      'Auto-classification agents run multi-fact synthesis across legal corpora to return citation-verified answers.',
    scope: 'National legal corpus, citation-verified answers',
    stack: ['LangChain', 'Agentic RAG', 'Qdrant', 'LLMs'],
    url: 'https://lex.nextai.asia/',
    impact: { value: '4', label: 'bodies of law, every answer cited' },
  },
  {
    name: 'EKO',
    command: 'kubectl scale deploy/eko-router --replicas 4',
    domain: 'Multi-domain',
    org: 'Next AI',
    summary:
      'A conversational framework routing autonomously across CRM, healthcare, and e-commerce tools through dynamic tool calling.',
    detail:
      'Persistent state memory and real-time calls to action carry multi-turn workflows through to completion.',
    scope: 'Real-time tool calling across live business systems',
    stack: ['LlamaIndex', 'Qdrant', 'FastAPI', 'Microservices'],
    url: 'https://eko.nextai.asia/',
    impact: { value: '3', label: 'business domains, one agent' },
  },
];

export const SUPPORTING: Product[] = [
  {
    name: 'Napp',
    command: 'python -m asr.serve --stream --lang ne --tts',
    domain: 'Education',
    org: 'Next AI',
    summary:
      'A multi-modal platform for low-resource language learning, combining real-time speech recognition, synthesis, and vision with adaptive quiz generation.',
    scope:
      'Speech, vision and text in one real-time loop, shipped as the AI layer of a larger platform',
    stack: ['LLMs', 'ASR', 'TTS', 'Computer vision'],
    impact: { value: '3', label: 'modalities in one real-time loop' },
  },
  {
    name: 'AROMA',
    command: 'celery -A aroma worker -Q ocr --concurrency 8',
    domain: 'Documents',
    org: 'Next AI',
    summary:
      'High-throughput digitization ingesting unstructured document formats and emitting structured JSON through worker queues and webhooks.',
    scope: 'Unstructured documents in, structured JSON out, at volume',
    stack: ['FastAPI', 'OCR', 'Redis', 'Webhooks'],
    url: 'https://aromav2.nextai.asia/',
  },
  {
    name: 'PP-Size Validation',
    command: 'python -m ppsize.validate --edge --no-remote',
    domain: 'Computer vision',
    org: 'Next AI',
    summary:
      'Edge-ready inspection of passport photo compliance across facial geometry, alignment, background, and lighting, with no third-party APIs.',
    scope:
      'Runs on the edge with no third-party API in the path, shipped inside a larger backend',
    stack: ['MediaPipe', 'OpenCV', 'Python'],
    impact: { value: '0', label: 'third-party APIs in the path' },
  },
];

export const ALL: Product[] = [FLAGSHIP, ...MAJOR, ...SUPPORTING];
