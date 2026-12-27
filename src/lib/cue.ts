import type { CSSProperties } from 'react';

/** An item's place in the running order of its scene. */
export const cue = (i: number) => ({ '--i': i }) as CSSProperties;
