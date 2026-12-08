import Lenis from 'lenis';
import { isLite } from './device';

/**
 * Weighted, inertial scrolling for the film. Scroll-driven scenes read as
 * camera moves only when the scroll itself has mass; raw wheel steps make
 * every pinned scene judder. Off for reduced motion, and off on touch
 * devices: native momentum is already right there, and a script-driven
 * frame loop would only keep the main thread awake.
 */
let lenis: Lenis | null = null;

export const startSmoothScroll = () => {
    if (lenis || typeof window === 'undefined') return () => {};
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || isLite()) return () => {};

    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, autoRaf: false });
    let frame = 0;
    const raf = (time: number) => {
        lenis?.raf(time);
        frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
        cancelAnimationFrame(frame);
        lenis?.destroy();
        lenis = null;
    };
};

export const getLenis = () => lenis;
