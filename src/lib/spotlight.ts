import type { PointerEvent } from 'react';

/**
 * Pointer handler for a `.spotlight` layer. Writes the cursor position into
 * CSS variables on the host, so the glow follows without a React render.
 */
export const trackSpotlight = (e: PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
};
