import { useEffect, useRef, useState } from 'react';
import {
    motion,
    useInView,
    useReducedMotion,
    useScroll,
    useTransform,
} from 'framer-motion';
import { Brackets } from './FilmChrome';
import Scramble from './Scramble';

export interface ActCardProps {
    /** "Act I", "Now showing". */
    act: string;
    /** One word or two. Set huge and letter-spaced. */
    title: string;
    /** Screenplay slug line: INT. PLACE — YEAR. */
    slug: string;
    /** One sentence of narration. */
    logline: string;
    /**
     * Training-log readout in the corner. The career is a training run:
     * epochs count the acts, and the loss falls as the story goes on.
     */
    log: string;
    /** Scene colour, an HSL triple. Lights the card and the act behind it. */
    tint?: string;
    /** Pinned length. Shorter for the bonus cards after the film. */
    length?: 'full' | 'short';
}

/**
 * The title card that opens each act. It pins while the title pulls focus
 * (a soft copy fades as a sharp one resolves, the logline lands), then the act's
 * first scene slides up over it while the card blurs and dims behind: a blur
 * cut, with no empty frame between card and scene. The parent pulls the
 * scenes up with a negative margin to make the overlap (see Acts.tsx).
 *
 * Reduced motion gets the same card, unpinned and already in focus.
 */
const ActCard: React.FC<ActCardProps> = ({ act, title, slug, logline, log, tint = '20 92% 58%', length = 'full' }) => {
    const reduce = useReducedMotion();
    const ref = useRef<HTMLDivElement>(null);
    const labelRef = useRef<HTMLSpanElement>(null);
    const labelInView = useInView(labelRef, { once: true, amount: 1 });
    const [cutting, setCutting] = useState(false);

    useEffect(() => {
        if (!labelInView || reduce) return;
        setCutting(true);
        const t = window.setTimeout(() => setCutting(false), 600);
        return () => window.clearTimeout(t);
    }, [labelInView, reduce]);

    const { scrollYProgress: p } = useScroll({
        target: ref,
        /* From the moment the card enters, so it resolves on the way in. */
        offset: ['start 0.6', 'end end'],
    });
    /* In: 0 to 0.4. Hold: 0.4 to 0.6. Out under the next scene: 0.6 to 1. */
    /* Focus pull without animating a filter: a pre-blurred copy and a sharp
       copy are stacked, and only their opacity moves. A blur on a still layer
       is rasterised once; animating `filter` repaints the title every frame.
       The soft copy is there from the first frame, so it is never empty. */
    const softOpacity = useTransform(p, [0, 0.35, 0.6, 1], [0.9, 0, 0, 0.6]);
    const sharpOpacity = useTransform(p, [0, 0.12, 0.35, 0.6, 1], [0, 0.15, 1, 1, 0.2]);
    const scale = useTransform(p, [0, 1], [1.12, 0.9]);
    const loglineOpacity = useTransform(p, [0.25, 0.45], [0, 1]);
    const loglineY = useTransform(p, [0.25, 0.45], [24, 0]);
    const rule = useTransform(p, [0.1, 0.45], [0, 1]);
    const glow = useTransform(p, [0, 0.4, 1], [0, 1, 0.4]);

    const label = (
        <span
            ref={labelRef}
            data-text={act}
            className={`glitch font-mono text-xs uppercase tracking-[0.4em] sm:text-sm ${cutting ? 'is-cutting' : ''}`}
            style={{ color: `hsl(${tint})` }}
        >
            {act}
        </span>
    );

    const meta = (
        <div className="absolute inset-x-6 top-[9vh] flex justify-between gap-6 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground sm:inset-x-10 sm:text-xs">
            <Scramble text={slug} />
            <span className="hidden tabular-nums sm:inline">{log}</span>
        </div>
    );

    const backdrop = (
        <motion.div
            aria-hidden="true"
            style={{ opacity: reduce ? 1 : glow, background: `radial-gradient(ellipse 60% 45% at 50% 55%, hsl(${tint} / 0.16), transparent 70%)` }}
            className="pointer-events-none absolute inset-0"
        />
    );

    if (reduce) {
        return (
            <div className="relative flex min-h-[70svh] flex-col items-center justify-center px-6 py-24 text-center">
                {backdrop}
                <Brackets className="border-foreground/25" />
                {meta}
                {label}
                <h2 className="mt-6 text-[clamp(3rem,12vw,10rem)] font-medium uppercase leading-none tracking-[0.12em] text-foreground">
                    {title}
                </h2>
                <p className="mt-8 max-w-xl text-lg text-muted-foreground md:text-xl">{logline}</p>
            </div>
        );
    }

    return (
        <div ref={ref} className={`relative ${length === 'short' ? 'h-[125svh]' : 'h-[150svh]'}`}>
            <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-6 text-center">
                {backdrop}
                <Brackets className="border-foreground/25" />
                {meta}
                {label}
                <motion.div style={{ scale }} className="relative mt-6 will-change-transform">
                    <motion.span
                        aria-hidden="true"
                        style={{ opacity: softOpacity }}
                        className="absolute inset-0 select-none whitespace-nowrap text-center text-[clamp(2.75rem,12vw,10rem)] font-medium uppercase leading-none tracking-[0.12em] text-foreground [filter:blur(14px)] will-change-[opacity]"
                    >
                        {title}
                    </motion.span>
                    <motion.h2
                        style={{ opacity: sharpOpacity }}
                        className="whitespace-nowrap text-[clamp(2.75rem,12vw,10rem)] font-medium uppercase leading-none tracking-[0.12em] text-foreground will-change-[opacity]"
                    >
                        {title}
                    </motion.h2>
                </motion.div>
                <motion.span
                    aria-hidden="true"
                    style={{ scaleX: rule, backgroundColor: `hsl(${tint} / 0.8)` }}
                    className="mt-8 block h-px w-48 origin-center"
                />
                <motion.p
                    style={{ opacity: loglineOpacity, y: loglineY }}
                    className="mt-8 max-w-xl text-lg text-foreground/80 md:text-2xl"
                >
                    {logline}
                </motion.p>
            </div>
        </div>
    );
};

export default ActCard;

/**
 * The same title card, played inside a scene reel rather than pinned on its
 * own: the title resolves as the card comes on screen (soft copy fades as
 * the sharp one lands), then stage 1 brings in the rule and logline.
 * Time-based, so the reel's scroll only decides which stage is on, and the
 * card cuts straight to the first scene with no handoff between two pinned
 * sections.
 */
export const CardFrame: React.FC<Omit<ActCardProps, 'length'> & { stage: number }> = ({
    act,
    title,
    slug,
    logline,
    log,
    tint = '20 92% 58%',
    stage,
}) => {
    const reduce = useReducedMotion();
    /* Acts mount long before they are scrolled to. Tied to the viewport, the
       title resolves when the reader arrives, not while they are still on
       the cover. */
    const ref = useRef<HTMLDivElement>(null);
    const seen = useInView(ref, { once: true, amount: 0.55 });
    const t = (d: number, delay = 0) => ({ duration: reduce ? 0 : d, ease: [0.16, 1, 0.3, 1] as const, delay: reduce ? 0 : delay });
    return (
        <div ref={ref} className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ background: `radial-gradient(ellipse 60% 45% at 50% 55%, hsl(${tint} / 0.14), transparent 70%)` }}
            />
            <div className="absolute inset-x-6 top-0 flex justify-between gap-6 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground sm:inset-x-10 sm:text-xs">
                <Scramble text={slug} />
                <span className="hidden tabular-nums sm:inline">{log}</span>
            </div>
            <span className="font-mono text-xs uppercase tracking-[0.4em] sm:text-sm" style={{ color: `hsl(${tint})` }}>
                {act}
            </span>
            <motion.div
                initial={{ scale: 1.08 }}
                animate={{ scale: seen ? 1 : 1.08 }}
                transition={t(1.1)}
                className="relative mt-6 will-change-transform"
            >
                <motion.span
                    aria-hidden="true"
                    initial={{ opacity: reduce ? 0 : 0.9 }}
                    animate={{ opacity: seen || reduce ? 0 : 0.9 }}
                    transition={t(0.9, 0.05)}
                    className="absolute inset-0 select-none whitespace-nowrap text-[clamp(2.75rem,12vw,10rem)] font-medium uppercase leading-none tracking-[0.12em] text-foreground [filter:blur(14px)]"
                >
                    {title}
                </motion.span>
                <motion.h2
                    initial={{ opacity: reduce ? 1 : 0 }}
                    animate={{ opacity: seen || reduce ? 1 : 0 }}
                    transition={t(0.8, 0.15)}
                    className="whitespace-nowrap text-[clamp(2.75rem,12vw,10rem)] font-medium uppercase leading-none tracking-[0.12em] text-foreground"
                >
                    {title}
                </motion.h2>
            </motion.div>
            <motion.span
                aria-hidden="true"
                initial={false}
                animate={{ scaleX: stage >= 1 ? 1 : 0 }}
                transition={t(0.7)}
                style={{ backgroundColor: `hsl(${tint} / 0.8)` }}
                className="mt-8 block h-px w-48 origin-center"
            />
            <motion.p
                initial={false}
                animate={{ opacity: stage >= 1 ? 1 : 0, y: stage >= 1 ? 0 : 16 }}
                transition={t(0.7, 0.08)}
                className="mt-8 max-w-xl text-lg text-foreground/80 md:text-2xl"
            >
                {logline}
            </motion.p>
        </div>
    );
};
