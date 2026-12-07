import { AnimatePresence, motion } from 'framer-motion';
import { useWide } from '@/lib/useWide';
import type { Product } from '@/data/products';
import type { Entry } from '@/data/journey';
import Scene from './Scene';
import ActCard, { CardFrame, type ActCardProps } from './ActCard';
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
                                initial={{ opacity: 0, y: 40 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -40 }}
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
 * An act, played in one pinned stage: the title card first (title resolves,
 * then the logline), then every scene beat by beat (the epigraph alone, the
 * slate, the command, each line of the story, the wrap). Card and scenes
 * share the stage, so the card dissolves straight into the first epigraph:
 * both layers overlap for the length of the cut, with no jump between
 * sections. Phones get the scroll-driven card and the scenes stacked.
 */
type Shot = { kind: 'card'; stage: number } | { kind: 'scene'; scene: number; beat: number };

export const SceneReel: React.FC<{ entries: Entry[]; card?: Omit<ActCardProps, 'length'> }> = ({ entries, card }) => {
    const wide = useWide();
    /* Beats hold for different lengths: the card and epigraph get room to
       breathe, each story line long enough to read, the command shorter. */
    const HOLD = { epigraph: 3, slate: 2, command: 1, story: 2, wrap: 2 } as const;
    const timeline: Shot[] = [
        ...(card
            ? [
                  ...Array.from({ length: 2 }, () => ({ kind: 'card', stage: 0 }) as const),
                  ...Array.from({ length: 3 }, () => ({ kind: 'card', stage: 1 }) as const),
              ]
            : []),
        ...entries.flatMap((entry, scene) =>
            beatsOf(entry).flatMap((b, beat) =>
                Array.from({ length: HOLD[b.kind] }, () => ({ kind: 'scene', scene, beat }) as const),
            ),
        ),
    ];

    if (!wide) {
        return (
            <>
                {card && <ActCard {...card} />}
                <Container className="w-full">
                    {entries.map((e) => (
                        <Scene key={e.title} entry={e} />
                    ))}
                </Container>
            </>
        );
    }

    return (
        <PinnedStage steps={timeline.length - 1} perStep={30}>
            {(step) => {
                const shot = timeline[Math.min(step, timeline.length - 1)];
                const key = shot.kind === 'card' ? 'card' : entries[shot.scene].title;
                return (
                    <div className="relative mx-auto h-[86svh] w-full max-w-7xl px-6">
                        {shot.kind === 'scene' && (
                            <SceneCounter
                                scene={shot.scene}
                                scenes={entries.length}
                                beat={shot.beat}
                                beats={beatsOf(entries[shot.scene]).length}
                            />
                        )}
                        {/* Both layers overlap during the cut: a dissolve. */}
                        <AnimatePresence initial={false}>
                            <motion.div
                                key={key}
                                initial={{ opacity: 0, scale: 1.04 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.96 }}
                                transition={{ duration: 0.9, ease: EASE }}
                                className="absolute inset-0 flex items-center px-6 will-change-transform"
                            >
                                {shot.kind === 'card' && card ? (
                                    <CardFrame {...card} stage={shot.stage} />
                                ) : shot.kind === 'scene' ? (
                                    <BeatScene entry={entries[shot.scene]} beat={shot.beat} />
                                ) : null}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                );
            }}
        </PinnedStage>
    );
};

const SceneCounter: React.FC<{ scene: number; scenes: number; beat: number; beats: number }> = ({
    scene,
    scenes,
    beat,
    beats,
}) => (
    <div className="absolute left-6 right-6 top-0 z-10 flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.24em] text-faint">
        <span className="flex items-center gap-4">
            <span className="tabular-nums text-foreground">
                Scene {String(scene + 1).padStart(2, '0')} / {String(scenes).padStart(2, '0')}
            </span>
            <span className="flex gap-1">
                {Array.from({ length: beats }, (_, j) => (
                    <span
                        key={j}
                        className={`h-[3px] w-5 rounded-full transition-colors duration-300 ${j <= beat ? 'bg-ember' : 'bg-foreground/15'}`}
                    />
                ))}
            </span>
        </span>
        <span className="hidden sm:inline">Take {beat + 1}</span>
    </div>
);
