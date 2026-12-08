import { useRef, useState, type RefObject } from 'react';
import {
    motion,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useTransform,
    type MotionValue,
} from 'framer-motion';
import { useWide } from '@/lib/useWide';

/**
 * Opacity for a pinned stage, so one stage dissolves into the next instead of
 * being pushed off by it. The frame fades up as it rises into place, holds
 * while it is pinned, and fades out over the half screen after it lets go.
 *
 * `screens` is the height of the scroll track in viewport heights. Opacity
 * only: nothing moves, so there is nothing to lag behind the scroll.
 */
const useDissolve = (track: RefObject<HTMLElement>, screens: number) => {
    const { scrollYProgress } = useScroll({ target: track, offset: ['start end', 'end start'] });
    const total = screens + 1;
    return useTransform(
        scrollYProgress,
        [0, 0.45 / total, 1 / total, screens / total, (screens + 0.5) / total, 1],
        [0, 0, 1, 1, 0, 0],
    );
};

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
    const wide = useWide();
    const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
    const [step, setStep] = useState(0);
    /* A phone screen is a shorter read per step, and a thumb has further to
       travel: the same scene in three quarters of the scroll. */
    const stretch = steps * (wide ? perStep : perStep * 0.75);
    const opacity = useDissolve(ref, 1 + stretch / 100);

    useMotionValueEvent(scrollYProgress, 'change', (p) => {
        /* Hold the final step for the last stretch so it can be read. */
        const next = Math.min(steps, Math.floor((p / 0.85) * (steps + 1)));
        setStep((s) => (s === next ? s : next));
    });

    if (reduce) return <div className={className}>{children(steps, scrollYProgress)}</div>;

    return (
        <div id={id} ref={ref} style={{ height: `${100 + stretch}svh` }} className="relative">
            <motion.div style={{ opacity }} className={`sticky top-0 flex h-[100svh] items-center ${className ?? ''}`}>
                {children(step, scrollYProgress)}
            </motion.div>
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
    const wide = useWide();
    const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
    const sentence = MANIFESTO.map((w) => w.text).join(' ');
    const screens = wide ? 2.3 : 1.9;
    const opacity = useDissolve(ref, screens);

    return (
        <section id="manifesto" aria-label="What I do">
            <div ref={ref} className={reduce ? 'py-32' : 'relative'} style={reduce ? undefined : { height: `${screens * 100}svh` }}>
                <motion.div
                    style={reduce ? undefined : { opacity }}
                    className={reduce ? '' : 'sticky top-0 flex h-[100svh] items-center'}
                >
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
                </motion.div>
            </div>
        </section>
    );
};
