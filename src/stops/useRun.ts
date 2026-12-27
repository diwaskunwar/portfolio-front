import { useEffect, useRef, useState } from 'react';
import { animate, useMotionValueEvent } from 'framer-motion';
import { useStop } from '@/flight/state';

/**
 * How far along a stop's own story is. Scrolling carries it; choosing
 * something plays it again from `from`, until the reader scrolls on.
 */
export const useRun = (seconds: number, from = 0): [number, () => void] => {
    const { progress } = useStop();
    const [p, setP] = useState(() => progress.get());
    const playing = useRef<{ stop: () => void; at: number } | null>(null);
    useMotionValueEvent(progress, 'change', (v) => {
        if (playing.current && Math.abs(v - playing.current.at) < 0.09) return;
        playing.current?.stop();
        playing.current = null;
        setP(v);
    });
    useEffect(() => () => playing.current?.stop(), []);
    const again = () => {
        playing.current?.stop();
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const run = animate(from, 1, { duration: seconds, ease: 'linear', onUpdate: setP });
        playing.current = { stop: () => run.stop(), at: progress.get() };
    };
    return [p, again];
};
