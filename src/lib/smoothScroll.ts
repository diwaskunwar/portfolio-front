import Lenis from 'lenis';

/**
 * Weighted, inertial scrolling for the film. Scroll-driven scenes read as
 * camera moves only when the scroll itself has mass; raw wheel steps make
 * every pinned scene judder. Off for reduced motion and for touch, where
 * native momentum is already right.
 */
let lenis: Lenis | null = null;

export const startSmoothScroll = () => {
    if (lenis || typeof window === 'undefined') return () => {};
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

    lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.85, smoothWheel: true, autoRaf: false });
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
