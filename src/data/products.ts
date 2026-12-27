/* Shipped products as data.  */

export interface Product {
  name: string;
  domain: string;
  /** The company it was built inside. The point of the section. */
  org: string;
  summary: string;
  detail?: string;
  stack: string[];
  url?: string;
}

/* Products that reached real users, ordered by what they are proudest of.
   Distinct from the open source repositories further down the page. */
export const FLAGSHIP: Product = {
  name: 'Dolpo',
  domain: 'Documents',
  org: 'CantorDust',
  summary: 'An AI platform that helps people prepare long technical documents.',
  detail: 'Numbers are checked before they reach the page.',
  stack: ['Python', 'LLMs', 'FastAPI'],
  url: 'https://dolpo.ai/',
};

export const MAJOR: Product[] = [
  {
    name: 'LEX',
    domain: 'Legal',
    org: 'Next AI',
    summary:
      'Agentic legal retrieval answering strictly from Nepali precedents (Najir), Acts (Ain), Regulations (Niyamawali), and the Constitution (Sambidhan).',
    detail:
      'Auto-classification agents run multi-fact synthesis across legal corpora to return citation-verified answers.',
    stack: ['LangChain', 'Agentic RAG', 'Qdrant', 'LLMs'],
    url: 'https://lex.nextai.asia/',
  },
  {
    name: 'EKO',
    domain: 'Multi-domain',
    org: 'Next AI',
    summary:
      'A conversational framework routing autonomously across CRM, healthcare, and e-commerce tools through dynamic tool calling.',
    detail:
      'Persistent state memory and real-time calls to action carry multi-turn workflows through to completion.',
    stack: ['LlamaIndex', 'Qdrant', 'FastAPI', 'Microservices'],
    url: 'https://eko.nextai.asia/',
  },
];

export const SUPPORTING: Product[] = [
  {
    name: 'Napp',
    domain: 'Education',
    org: 'Next AI',
    summary:
      'A multi-modal platform for low-resource language learning, combining real-time speech recognition, synthesis, and vision with adaptive quiz generation.',
    stack: ['LLMs', 'ASR', 'TTS', 'Computer vision'],
  },
  {
    name: 'AROMA',
    domain: 'Documents',
    org: 'Next AI',
    summary:
      'High-throughput digitization ingesting unstructured document formats and emitting structured JSON through worker queues and webhooks.',
    stack: ['FastAPI', 'OCR', 'Redis', 'Webhooks'],
    url: 'https://aromav2.nextai.asia/',
  },
  {
    name: 'PP-Size Validation',
    domain: 'Computer vision',
    org: 'Next AI',
    summary:
      'Edge-ready inspection of passport photo compliance across facial geometry, alignment, background, and lighting, with no third-party APIs.',
    stack: ['MediaPipe', 'OpenCV', 'Python'],
  },
];

export const ALL: Product[] = [FLAGSHIP, ...MAJOR, ...SUPPORTING];
