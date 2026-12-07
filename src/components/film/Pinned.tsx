import { useRef, useState } from 'react';
import {
    motion,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useTransform,
    type MotionValue,
} from 'framer-motion';

/**
 * A stage that pins for a stretch of scroll and hands its children the
 * current step. Scroll becomes the playhead: the reader drives the scene
 * forward and back. Reduced motion renders the last step, unpinned.
 *
 * `perStep` is the scroll distance per step, in svh.
 */
export const PinnedStage: React.FC<{
    steps: number;
    perStep?: number;
    className?: string;
    /** Id on the scroll track, so a control can seek within the stage. */
    id?: string;
    children: (step: number, progress: MotionValue<number>) => React.ReactNode;
}> = ({ steps, perStep = 38, className, id, children }) => {
    const reduce = useReducedMotion();
    const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
    const [step, setStep] = useState(0);

    useMotionValueEvent(scrollYProgress, 'change', (p) => {
        /* Hold the final step for the last stretch so it can be read. */
        const next = Math.min(steps, Math.floor((p / 0.85) * (steps + 1)));
        setStep((s) => (s === next ? s : next));
    });

    if (reduce) return <div className={className}>{children(steps, scrollYProgress)}</div>;

    return (
        <div id={id} ref={ref} style={{ height: `calc(100svh + ${steps * perStep}svh)` }} className="relative">
            <div className={`sticky top-0 flex h-[100svh] items-center ${className ?? ''}`}>
                {children(step, scrollYProgress)}
            </div>
        </div>
    );
};

/* ----------------------------------------------------------------------- */

type Word = { text: string; pill?: 'data' | 'model' | 'product' | 'people' };

/* The thesis, as a training pipeline: data → models → products → people. */
const MANIFESTO: Word[] = [
    ...'I take messy'.split(' ').map((text) => ({ text })),
    { text: 'data,', pill: 'data' },
    ...'train it into'.split(' ').map((text) => ({ text })),
    { text: 'models,', pill: 'model' },
    ...'wrap them in'.split(' ').map((text) => ({ text })),
    { text: 'products,', pill: 'product' },
    ...'and keep them running for'.split(' ').map((text) => ({ text })),
    { text: 'people.', pill: 'people' },
];

const PILL: Record<NonNullable<Word['pill']>, string> = {
    data: 'bg-sky-400/90 text-black',
    model: 'bg-ember text-ember-foreground',
    product: 'bg-violet-400/90 text-black',
    people: 'bg-lime-300 text-black',
};

const ScrubWord: React.FC<{ word: Word; i: number; n: number; p: MotionValue<number> }> = ({ word, i, n, p }) => {
    const start = (i / n) * 0.8;
    const end = start + 0.8 / n;
    const opacity = useTransform(p, [start, end], [0.16, 1]);
    const fill = useTransform(p, [start, end], [0, 1]);
    const ink = useTransform(fill, (f) => (f > 0.6 ? 'hsl(240 6% 4%)' : 'hsl(var(--foreground))'));
    if (!word.pill) {
        return <motion.span style={{ opacity }}>{word.text} </motion.span>;
    }
    return (
        <>
            <motion.span style={{ opacity }} className="relative inline-block rounded-full px-[0.3em]">
                <motion.span
                    aria-hidden="true"
                    style={{ scaleX: fill }}
                    className={`absolute inset-0 -z-10 origin-left rounded-full ${PILL[word.pill]}`}
                />
                <motion.span style={{ color: ink }}>
                    {word.text}
                </motion.span>
            </motion.span>{' '}
        </>
    );
};

/**
 * The thesis, scrubbed. A pinned sentence that lights up word by word as the
 * reader scrolls, with the four stages of the work filling in as coloured
 * pills: data, models, products, people.
 */
export const Manifesto = () => {
    const reduce = useReducedMotion();
    const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
    const sentence = MANIFESTO.map((w) => w.text).join(' ');

    return (
        <section id="manifesto" aria-label="What I do">
            <div ref={ref} className={reduce ? 'py-32' : 'relative h-[230svh]'}>
                <div className={reduce ? '' : 'sticky top-0 flex h-[100svh] items-center'}>
                    <div className="mx-auto w-full max-w-6xl px-6">
                        <p className="mb-8 font-mono text-[11px] uppercase tracking-[0.3em] text-ember">
                            Logline
                        </p>
                        <p aria-label={sentence} className="isolate text-[clamp(2rem,5.4vw,5rem)] font-medium leading-[1.12] tracking-[-0.035em] text-foreground">
                            {reduce
                                ? sentence
                                : MANIFESTO.map((w, i) => (
                                      <ScrubWord key={i} word={w} i={i} n={MANIFESTO.length} p={scrollYProgress} />
                                  ))}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};
