import { getLenis } from './smoothScroll';

/**
 * Scroll so a PinnedStage shows step `step` of `steps`, landing mid-way
 * through that step's stretch so it is fully settled when the scroll stops.
 * The inverse of the step maths in PinnedStage.
 */
export const seekStage = (id: string, step: number, steps: number) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    const p = ((step + 0.5) / (steps + 1)) * 0.85;
    const y = top + travel * p;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
};
