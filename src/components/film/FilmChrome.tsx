import { useEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

/**
 * Camera artefacts laid over the whole page: grain, scanlines, vignette.
 * Fixed, never hit-tested, below the nav. CSS lives in index.css under
 * FILM LAYER, and switches itself off for reduced motion.
 */
export const FilmLayer = () => (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
        <div className="film-overlay" />
        <div className="film-grain" />
    </div>
);

/**
 * Running timecode, HH:MM:SS:FF at 24 frames, counted from page load.
 * Written straight to the DOM node so it never re-renders React.
 */
export const Timecode = ({ className }: { className?: string }) => {
    const ref = useRef<HTMLSpanElement>(null);
    const reduce = useReducedMotion();

    useEffect(() => {
        const node = ref.current;
        if (!node || reduce) return;
        const start = performance.now();
        const pad = (n: number) => String(n).padStart(2, '0');
        const id = window.setInterval(() => {
            /* Nothing to draw once the bars have slid away, or where they are
               never shown (phones). The clock is derived from the start time,
               so it is still right when it comes back. */
            if (window.scrollY > 520 || node.offsetParent === null) return;
            const ms = performance.now() - start;
            const f = Math.floor((ms % 1000) / (1000 / 24));
            const s = Math.floor(ms / 1000);
            node.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`;
        }, 1000 / 24);
        return () => window.clearInterval(id);
    }, [reduce]);

    return (
        <span ref={ref} className={className}>
            00:00:00:00
        </span>
    );
};

/**
 * Opening-shot letterbox with the camera HUD printed on the bars (from sm
 * up; on phones the bars would only take screen space): REC and
 * timecode on top, the slate and location below. The bars hold the frame at
 * a wide aspect, then slide off over the first stretch of scroll, as if the
 * film has started.
 */
export const Letterbox = () => {
    const reduce = useReducedMotion();
    const { scrollY } = useScroll();
    const top = useTransform(scrollY, [0, 480], ['0%', '-100%']);
    const bottom = useTransform(scrollY, [0, 480], ['0%', '100%']);

    if (reduce) return null;

    return (
        <div
            aria-hidden="true"
            className="theme-dark pointer-events-none fixed inset-0 z-30 hidden font-mono sm:block text-[9px] uppercase tracking-[0.12em] text-foreground/75 sm:text-[11px] sm:tracking-[0.22em]"
        >
            <motion.div
                style={{ y: top }}
                className="absolute inset-x-0 top-0 flex h-[8vh] min-h-[44px] items-end justify-between bg-black px-6 pb-2.5 sm:px-10"
            >
                <span className="flex items-center gap-2">
                    <span className="rec-blink h-2 w-2 rounded-full bg-ember" />
                    <span className="text-ember">Rec</span>
                    <span className="ml-3 hidden text-faint sm:inline">4K · 24 fps · f/1.8</span>
                </span>
                <Timecode className="tabular-nums" />
            </motion.div>
            <motion.div
                style={{ y: bottom }}
                className="absolute inset-x-0 bottom-0 flex h-[8vh] min-h-[44px] items-start justify-between bg-black px-6 pt-2.5 sm:px-10"
            >
                <span>Scene 01 · Take 1 · Cold open</span>
                <span className="hidden sm:inline">Kathmandu · 27.7°N 85.3°E</span>
            </motion.div>
        </div>
    );
};

/** Viewfinder corner brackets. Place inside a `relative` frame. */
export const Brackets = ({ className = 'border-foreground/40' }: { className?: string }) => (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className={`absolute left-0 top-0 h-4 w-4 border-l border-t ${className}`} />
        <span className={`absolute right-0 top-0 h-4 w-4 border-r border-t ${className}`} />
        <span className={`absolute bottom-0 left-0 h-4 w-4 border-b border-l ${className}`} />
        <span className={`absolute bottom-0 right-0 h-4 w-4 border-b border-r ${className}`} />
    </div>
);
