import { useEffect, useRef, useState } from 'react';
import {
    AnimatePresence,
    motion,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useSpring,
} from 'framer-motion';
import { SkipForward } from 'lucide-react';
import { scrollToSection } from '@/lib/scrollToSection';
import { ACTS } from './actList';

/**
 * The scrubber. One timeline for the whole page: which act is playing, how
 * far through the film the reader is, and a way to skip to the end. Appears
 * once the letterbox has opened.
 */
const FilmProgress = () => {
    const reduce = useReducedMotion();
    const { scrollY, scrollYProgress } = useScroll();
    const bar = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
    const [visible, setVisible] = useState(false);
    const [act, setAct] = useState<string>('');
    const pctRef = useRef<HTMLSpanElement>(null);

    useMotionValueEvent(scrollYProgress, 'change', (v) => {
        if (pctRef.current) pctRef.current.textContent = `${String(Math.round(v * 100)).padStart(2, '0')}%`;
    });

    useMotionValueEvent(scrollY, 'change', (y) => setVisible(y > 480));

    useEffect(() => {
        const ratios = new Map<string, number>();
        const observer = new IntersectionObserver(
            (entries) => {
                for (const e of entries) ratios.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
                let best = '';
                let bestRatio = 0;
                for (const { id } of ACTS) {
                    const r = ratios.get(id) ?? 0;
                    if (r > bestRatio) {
                        best = id;
                        bestRatio = r;
                    }
                }
                const label = ACTS.find((a) => a.id === best)?.label;
                /* Past the credits nothing in ACTS is on screen any more. */
                setAct(label ?? (scrollYProgress.get() > 0.5 ? 'Bonus features' : ''));
            },
            { threshold: [0, 0.05, 0.1, 0.25, 0.5] },
        );
        /* Sections mount lazily, so look again until they are all there. */
        const found = new Set<string>();
        const watch = () => {
            for (const { id } of ACTS) {
                if (found.has(id)) continue;
                const el = document.getElementById(id);
                if (!el) continue;
                observer.observe(el);
                found.add(id);
            }
            if (found.size === ACTS.length) window.clearInterval(retry);
        };
        const retry = window.setInterval(watch, 1500);
        watch();
        return () => {
            window.clearInterval(retry);
            observer.disconnect();
        };
    }, [scrollYProgress]);

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    initial={reduce ? false : { y: 60, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 60, opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    /* Centred by its own margins: Framer owns `transform`, so a Tailwind
                       translate would be overwritten by the slide-in. */
                    className="theme-dark fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-[720px] items-center gap-4 rounded-full border border-foreground/15 bg-[hsl(240_6%_6%)] px-5 py-3 shadow-[0_10px_40px_-10px_rgb(0_0_0/0.5)]"
                >
                    <span className="rec-blink h-2 w-2 shrink-0 rounded-full bg-ember" aria-hidden="true" />
                    <span className="w-36 shrink-0 truncate font-mono text-[11px] uppercase tracking-[0.16em] text-foreground sm:w-48 sm:text-xs">
                        {act || 'Cold open'}
                    </span>
                    <div className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-foreground/10" aria-hidden="true">
                        <motion.div style={{ scaleX: bar }} className="absolute inset-0 origin-left rounded-full bg-ember" />
                    </div>
                    <span ref={pctRef} className="w-10 shrink-0 text-right font-mono text-[11px] tabular-nums text-muted-foreground sm:text-xs">
                        00%
                    </span>
                    <button
                        type="button"
                        onClick={() => scrollToSection('credits')}
                        className="flex shrink-0 items-center gap-1.5 rounded-full border border-foreground/15 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-foreground transition-colors hover:border-ember hover:text-ember"
                    >
                        <SkipForward size={13} />
                        <span className="hidden sm:inline">Skip to credits</span>
                    </button>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default FilmProgress;
