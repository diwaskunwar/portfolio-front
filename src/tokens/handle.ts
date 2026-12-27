import type { Engine } from './engine';

/** The running token field, for the sections that want to touch it. */
export const handle: { engine?: Engine } = {};

/** A ring of light through the current shape, in answer to a choice. */
export const burst = () => handle.engine?.burst();
