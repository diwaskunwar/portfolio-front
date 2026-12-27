import { createContext, useContext } from 'react';
import { motionValue, type MotionValue } from 'framer-motion';

/** How the camera is moving on screen, for the air to answer. Per second. */
export const air = { x: 0, y: 0, z: 0, r: 0, snow: 0 };

export interface Stop {
    /** The camera is on this one. */
    active: boolean;
    /** 0 to 1 through the time the camera stays. */
    progress: MotionValue<number>;
}
export const StopContext = createContext<Stop>({ active: true, progress: motionValue(1) });
export const useStop = () => useContext(StopContext);

/** Travel by id, or one place on. Set by the running camera. */
export const pilot: { flyTo: (id: string) => void; on: () => void } = { flyTo: () => {}, on: () => {} };

export const EASE = [0.16, 1, 0.3, 1] as const;

/** The loader's way in: 0 while it counts, 1 once the page is open. */
export const door = motionValue(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0);
