import { useEffect, useRef, useState } from 'react';
import { animate, useMotionValueEvent } from 'framer-motion';
import { useStop } from '@/flight/state';

/**
 * One drawing that changes shape through `count` steps. Scrolling says which
 * step; the drawing then goes there by itself, through every step between, so
 * a quick scroll skips nothing, and the last step gets the most room. `f` is 0 before the first, `count` at the end.
 */
export const useFlow = (count: number, from: number) => {
    const { progress } = useStop();
    const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [step, setStep] = useState(0);
    const [pick, setPick] = useState<{ from?: number; to: number; at: number } | null>(null);
    const [f, setF] = useState(0);
    const now = useRef(0);
    const read = (v: number) => (v < from ? 0 : Math.min(count, Math.floor(((v - from) / (0.84 - from)) * count) + 1));
    useMotionValueEvent(progress, 'change', (v) => {
        setStep(read(v));
        if (pick && Math.abs(v - pick.at) > 0.07) setPick(null);
    });
    const to = still && !pick ? count : pick ? pick.to : step;
    useEffect(() => {
        const start = pick?.from ?? now.current;
        const far = Math.abs(to - start);
        const go = (v: number) => { now.current = v; setF(v); };
        const a = animate(start, to, { duration: still ? 0 : to < start ? Math.min(0.7, far * 0.5) : Math.min(3.2, far * 1.4), ease: 'linear', onUpdate: go });
        return () => a.stop();
    }, [to, pick, still]);
    return {
        f,
        scene: Math.max(0, Math.ceil(f - 0.001) - 1),
        /** Go to a step, or play from one point to another. */
        play: (end: number, start?: number) => setPick({ from: start, to: end, at: progress.get() }),
    };
};
