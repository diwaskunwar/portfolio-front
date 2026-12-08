import { ALL, type Product } from './products';

/*
 * Examples of the work, in lines anyone can read. Not a full list, and the
 * page must not present it as one: see ALSO below. Each example points at
 * the product that proves it and the act of the film that shows it. Every
 * figure here is already stated in journey.ts or products.ts; nothing is
 * claimed in this file that is not backed there.
 */
export interface Service {
    id: string;
    title: string;
    /** One sentence, no jargon. */
    line: string;
    points: string[];
    proof: { value: string; label: string };
    /** Name of the product in products.ts that shows this in production. */
    product: string;
    /** Section id of the act where this is played out, and its label. */
    scene: string;
    sceneLabel: string;
}

export const SERVICES: Service[] = [
    {
        id: 'agents',
        title: 'AI agents that do the work',
        line: 'Software that plans a job, picks the tools, and finishes it, with a record of every step.',
        points: [
            'Plans multi-step work and hands each step to the right sub-agent',
            'Calls real tools: reads documents, extracts tables, recomputes numbers',
            'Keeps a trace of every decision, so the result can be audited',
        ],
        proof: { value: '0', label: 'hallucinated figures in compliance reports' },
        product: 'Dolpo',
        scene: 'act-4',
        sceneLabel: 'Act IV · Scale',
    },
    {
        id: 'retrieval',
        title: 'Search that shows its sources',
        line: 'Assistants that answer from your own documents and say exactly where each answer came from.',
        points: [
            'Finds the right passages by meaning and by keyword together',
            'Writes the answer only from what was retrieved',
            'Ties every claim to a source, or leaves it out',
        ],
        proof: { value: '~35%', label: 'better retrieval precision' },
        product: 'LEX',
        scene: 'act-3',
        sceneLabel: 'Act III · Production',
    },
    {
        id: 'models',
        title: 'Models tuned for the job',
        line: "Language models trained on a company's own domain, then made small enough to serve.",
        points: [
            'Instruction tuning on domain data, measured against benchmarks',
            'Quantization, so the model is smaller and cheaper to run',
            'Speech, vision and text together when words are not enough',
        ],
        proof: { value: '5+', label: 'domain language models tuned and deployed' },
        product: 'Napp',
        scene: 'act-3',
        sceneLabel: 'Act III · Production',
    },
    {
        id: 'production',
        title: 'Systems that keep running',
        line: 'The engineering around the model: services, queues and deployments that hold up after launch.',
        points: [
            'APIs and microservices that plug into existing business systems',
            'Queues and workers for document processing at volume',
            'Runs on the edge, with no third-party API in the path',
        ],
        proof: { value: '3+', label: 'enterprise deployments' },
        product: 'AROMA',
        scene: 'act-3',
        sceneLabel: 'Act III · Production',
    },
];

/* The rest of the range, so the examples above do not read as the limit.
   Each is backed by a product or a role elsewhere in the data. */
export const ALSO = [
    'Computer vision',
    'Speech recognition and synthesis',
    'OCR and document digitization',
    'Web data pipelines',
    'Backend APIs and microservices',
    'Kubernetes, Docker and CI/CD',
    'Enterprise AI rollout',
] as const;

export const productOf = (service: Service): Product | undefined => ALL.find((p) => p.name === service.product);
