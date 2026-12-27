import { useEffect, useState } from 'react';
import { animate, useMotionValueEvent } from 'framer-motion';
import { useStop } from '@/flight/state';

/** 0 to 1 between two points of a run, soft at both ends. */
export const ramp = (p: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };

/**
 * Scrolling walks through `count` drawings once `from` is passed; choosing
 * one shows it until the reader scrolls on. `t` is how far the drawing on
 * show has been worked out.
 */
export const useScene = (count: number, from: number) => {
    const { progress } = useStop();
    const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [p, setP] = useState(() => progress.get());
    const [pick, setPick] = useState<{ i: number; at: number } | null>(null);
    const [run, setRun] = useState({ scene: -1, t: 0 });
    useMotionValueEvent(progress, 'change', (v) => {
        setP(v);
        if (pick && Math.abs(v - pick.at) > 0.07) setPick(null);
    });
    const scene = pick ? pick.i : p < from ? -1 : Math.min(count - 1, Math.floor(((p - from) / (1 - from)) * count));
    useEffect(() => {
        if (scene < 0 || still) return;
        const a = animate(0, 1, { duration: 2, ease: 'linear', onUpdate: (t) => setRun({ scene, t }) });
        return () => a.stop();
    }, [scene, still]);
    const t = still ? 1 : run.scene === scene ? run.t : 0;
    return { p: pick ? 1 : p, scene, t, choose: (i: number) => setPick({ i, at: progress.get() }) };
};
