import { AnimatePresence, motion } from 'framer-motion';
import { useWide } from '@/lib/useWide';
import type { Product } from '@/data/products';
import type { Entry } from '@/data/journey';
import Scene from './Scene';
import BeatScene from './BeatScene';
import { beatsOf } from './beats';
import Container from '@/components/common/Container';
import ProductCard from './ProductCard';
import { AgentTraceDemo, CitationDemo } from './Demos';
import { PinnedStage } from './Pinned';

const EASE = [0.16, 1, 0.3, 1] as const;

interface Stage {
    label: string;
    caption: string;
    /** Last demo step that still belongs to this stage. */
    until: number;
}

/** Pipeline readout beside a demo: where in the ML pipeline we are. */
const Pipeline: React.FC<{ title: string; stages: Stage[]; step: number }> = ({ title, stages, step }) => {
    const active = stages.findIndex((s) => step <= s.until);
    const current = active === -1 ? stages.length - 1 : active;
    return (
        <div>
            <p className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-ember">
                <span className="h-px w-8 bg-ember/70" />
                {title}
            </p>
            <ol className="relative space-y-1 border-l border-border pl-6">
                {stages.map((s, i) => {
                    const on = i === current;
                    const done = i < current;
                    return (
                        <li key={s.label} className={`relative py-2.5 ${on ? '' : 'hidden lg:block'}`}>
                            <span
                                className={`absolute -left-[29px] top-[18px] h-2 w-2 rounded-full transition-all duration-300 ${
                                    on ? 'scale-150 bg-ember shadow-[0_0_14px_hsl(var(--ember))]' : done ? 'bg-foreground/70' : 'bg-border'
                                }`}
                            />
                            <p
                                className={`text-2xl font-medium tracking-[-0.02em] transition-colors duration-300 md:text-3xl ${
                                    on ? 'text-foreground' : done ? 'text-foreground/45' : 'text-foreground/20'
                                }`}
                            >
                                <span className="mr-3 font-mono text-sm text-faint">{String(i + 1).padStart(2, '0')}</span>
                                {s.label}
                            </p>
                            <AnimatePresence initial={false}>
                                {on && (
                                    <motion.p
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.35, ease: EASE }}
                                        className="mt-1.5 max-w-sm overflow-hidden text-[15px] leading-relaxed text-muted-foreground"
                                    >
                                        {s.caption}
                                    </motion.p>
                                )}
                            </AnimatePresence>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
};

const RAG_STAGES: Stage[] = [
    { label: 'Query', caption: 'A question in plain language, in Nepali or English.', until: 1 },
    { label: 'Retrieve', caption: 'Hybrid search: dense vectors and keywords together, over the whole corpus.', until: 3 },
    { label: 'Rerank', caption: 'The best few sources float up. Everything else is dropped.', until: 5 },
    { label: 'Generate', caption: 'The model writes only from what was retrieved.', until: 6 },
    { label: 'Verify', caption: 'Every claim is tied to a source, or it does not ship.', until: 7 },
];

const AGENT_STAGES: Stage[] = [
    { label: 'Plan', caption: 'A planner breaks the job into steps and picks a sub-agent for each.', until: 1 },
    { label: 'Execute', caption: 'Sub-agents call tools: read documents, extract tables, recompute.', until: 3 },
    { label: 'Verify', caption: 'Every number is checked against the source it came from.', until: 5 },
    { label: 'Audit', caption: 'The whole decision path is traced and saved.', until: 6 },
    { label: 'Ship', caption: 'A section a regulator can follow, line by line.', until: 7 },
];

/** Act III: retrieval pipeline, driven by scroll. */
export const RagStage = () => (
    <PinnedStage steps={7} perStep={30}>
        {(step) => (
            <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-6 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <Pipeline title="Scene · Retrieval that cites" stages={RAG_STAGES} step={step} />
                </div>
                <div className="lg:col-span-7">
                    <CitationDemo step={step} />
                </div>
            </div>
        )}
    </PinnedStage>
);

/** Act IV: multi-agent orchestration, driven by scroll. */
export const AgentStage = () => (
    <PinnedStage steps={7} perStep={30}>
        {(step) => (
            <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-6 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <Pipeline title="Scene · Agents that leave a trace" stages={AGENT_STAGES} step={step} />
                </div>
                <div className="lg:col-span-7">
                    <AgentTraceDemo step={step} />
                </div>
            </div>
        )}
    </PinnedStage>
);

/**
 * Products as a reel. The stage pins, scroll moves the focus through the
 * list one product at a time, and the focused one plays full size.
 */
export const ProductReel: React.FC<{ products: Product[]; indexOf: (p: Product) => number }> = ({
    products,
    indexOf,
}) => (
    <PinnedStage steps={products.length - 1} perStep={45}>
        {(step) => {
            const i = Math.min(step, products.length - 1);
            const p = products[i];
            return (
                <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-6 lg:grid-cols-12">
                    <div className="lg:col-span-4">
                        <p className="mb-6 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.24em] text-ember">
                            <span className="flex items-center gap-3">
                                <span className="h-px w-8 bg-ember/70" />
                                Shipped from this act
                            </span>
                            <span className="tabular-nums text-foreground">
                                {String(i + 1).padStart(2, '0')} / {String(products.length).padStart(2, '0')}
                            </span>
                        </p>
                        <ol className="hidden space-y-1 lg:block">
                            {products.map((q, j) => (
                                <li
                                    key={q.name}
                                    className={`flex items-baseline gap-3 py-1 text-3xl font-medium tracking-[-0.03em] transition-all duration-300 md:text-4xl ${
                                        j === i ? 'translate-x-2 text-foreground' : 'text-foreground/20'
                                    }`}
                                >
                                    <span className={`font-mono text-xs ${j === i ? 'text-ember' : 'text-faint'}`}>{q.domain}</span>
                                    {q.name}
                                </li>
                            ))}
                        </ol>
                    </div>
                    <div className="relative lg:col-span-8">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={p.name}
                                initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
                                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                                exit={{ opacity: 0, y: -40, filter: 'blur(8px)' }}
                                transition={{ duration: 0.28, ease: EASE }}
                            >
                                <ProductCard product={p} index={indexOf(p)} featured still />
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            );
        }}
    </PinnedStage>
);

/**
 * Scenes played beat by beat. The stage pins; every stretch of scroll is one
 * beat (the epigraph alone, the slate, the command, each line of the story,
 * the wrap), and the last beat of a scene cuts to the next scene. A counter
 * and ticks say where we are. Phones get the scenes stacked.
 */
export const SceneReel: React.FC<{ entries: Entry[] }> = ({ entries }) => {
    const wide = useWide();
    /* Flatten every scene's beats into one timeline. Beats hold for
       different lengths: the epigraph and the slate get room to breathe,
       each story line long enough to read, the command and wrap shorter. */
    const HOLD = { epigraph: 3, slate: 2, command: 1, story: 2, wrap: 2 } as const;
    const timeline = entries.flatMap((entry, scene) =>
        beatsOf(entry).flatMap((b, beat) => Array.from({ length: HOLD[b.kind] }, () => ({ scene, beat }))),
    );

    if (!wide) {
        return (
            <Container className="w-full">
                {entries.map((e) => (
                    <Scene key={e.title} entry={e} />
                ))}
            </Container>
        );
    }
    return (
        <PinnedStage steps={timeline.length - 1} perStep={30}>
            {(step) => {
                const { scene, beat } = timeline[Math.min(step, timeline.length - 1)];
                const e = entries[scene];
                const total = beatsOf(e).length;
                return (
                    <div className="relative mx-auto w-full max-w-7xl px-6">
                        <div className="absolute -top-[6svh] left-6 right-6 flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.24em] text-faint">
                            <span className="flex items-center gap-4">
                                <span className="tabular-nums text-foreground">
                                    Scene {String(scene + 1).padStart(2, '0')} / {String(entries.length).padStart(2, '0')}
                                </span>
                                <span className="flex gap-1">
                                    {Array.from({ length: total }, (_, j) => (
                                        <span
                                            key={j}
                                            className={`h-[3px] w-5 rounded-full transition-colors duration-300 ${j <= beat ? 'bg-ember' : 'bg-foreground/15'}`}
                                        />
                                    ))}
                                </span>
                            </span>
                            <span className="hidden sm:inline">Take {beat + 1}</span>
                        </div>
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={e.title}
                                initial={{ opacity: 0, filter: 'blur(14px)' }}
                                animate={{ opacity: 1, filter: 'blur(0px)' }}
                                exit={{ opacity: 0, filter: 'blur(14px)' }}
                                transition={{ duration: 0.6, ease: EASE }}
                            >
                                <BeatScene entry={e} beat={beat} />
                            </motion.div>
                        </AnimatePresence>
                    </div>
                );
            }}
        </PinnedStage>
    );
};
