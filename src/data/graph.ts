import { ENTRIES } from './journey';
import { ALL } from './products';

/*
 * The career as a graph: employers, the products built inside them, and the
 * skills each one used. Every link is read off journey.ts and products.ts,
 * so the 3D model and the skills list cannot claim a connection the résumé
 * does not state.
 */
export type NodeKind = 'org' | 'product' | 'skill';

export interface GraphNode {
    id: string;
    label: string;
    kind: NodeKind;
    current?: boolean;
}

export interface Graph {
    nodes: GraphNode[];
    /** Pairs of indexes into `nodes`. */
    links: [number, number][];
}

export const SELF_TAUGHT = 'Self-taught';

const build = (): Graph => {
    const nodes: GraphNode[] = [];
    const links: [number, number][] = [];
    const at = new Map<string, number>();
    const seen = new Set<string>();

    const node = (label: string, kind: NodeKind, current?: boolean) => {
        const hit = at.get(label);
        if (hit !== undefined) return hit;
        nodes.push({ id: label, label, kind, current });
        at.set(label, nodes.length - 1);
        return nodes.length - 1;
    };
    const link = (a: number, b: number) => {
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        if (a === b || seen.has(key)) return;
        seen.add(key);
        links.push([a, b]);
    };

    for (const e of ENTRIES) {
        if (e.kind === 'study') continue;
        const org = node(e.kind === 'detour' ? SELF_TAUGHT : e.org, 'org', e.current);
        for (const s of e.skills ?? []) link(org, node(s, 'skill'));
    }
    for (const p of ALL) {
        const product = node(p.name, 'product');
        link(product, node(p.org, 'org'));
        for (const s of p.stack) link(product, node(s, 'skill'));
    }
    return { nodes, links };
};

export const GRAPH = build();

/** Where a skill was used: employers and products, by name. */
export const usedAt = (skill: string): string[] => {
    const i = GRAPH.nodes.findIndex((n) => n.id === skill);
    return GRAPH.links
        .filter(([a, b]) => a === i || b === i)
        .map(([a, b]) => GRAPH.nodes[a === i ? b : a])
        .sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'org' ? -1 : 1))
        .map((n) => n.label);
};

/* The same skills, sorted for reading. Anything in the graph and missing
   here is caught by the check below while developing. */
export const SKILL_GROUPS: { name: string; skills: string[] }[] = [
    {
        name: 'Agents and language models',
        skills: ['LLMs', 'Agentic AI', 'Multi-agent orchestration', 'LangGraph', 'LangChain', 'LlamaIndex', 'Hermes Agent'],
    },
    { name: 'Training and serving models', skills: ['PyTorch', 'Hugging Face', 'Finetuning', 'Quantization'] },
    { name: 'Search and data', skills: ['Agentic RAG', 'Qdrant', 'MongoDB', 'MySQL', 'Redis', 'MinIO', 'Pandas', 'Scrapy', 'Selenium'] },
    { name: 'Vision, speech and documents', skills: ['Computer vision', 'OpenCV', 'MediaPipe', 'ASR', 'TTS', 'OCR'] },
    { name: 'Backend and web', skills: ['Python', 'FastAPI', 'Microservices', 'Webhooks', 'JavaScript', 'React', 'PHP', 'Laravel'] },
    { name: 'Running it', skills: ['Docker', 'Kubernetes', 'Ray', 'Jenkins', 'CI/CD', 'Git'] },
];

if (import.meta.env.DEV) {
    const listed = new Set(SKILL_GROUPS.flatMap((g) => g.skills));
    const inGraph = new Set(GRAPH.nodes.filter((n) => n.kind === 'skill').map((n) => n.id));
    const missing = [...inGraph].filter((s) => !listed.has(s));
    const extra = [...listed].filter((s) => !inGraph.has(s));
    if (missing.length || extra.length) console.warn('Skill groups out of step with the graph', { missing, extra });
}
