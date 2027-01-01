import { lazy, type ComponentType } from 'react';

const waiting: (() => Promise<unknown>)[] = [];

/** A place whose code is not needed for the first screen. */
const late = (load: () => Promise<{ default: ComponentType }>) => {
    waiting.push(load);
    return lazy(load);
};

/** Fetch them all, so that none is waited for on the way. */
export const fetchLate = () => { waiting.splice(0).forEach((load) => void load().catch(() => {})); };

export const Away = late(() => import('@/stops/Away'));
export const Belts = late(() => import('@/stops/Belts'));
export const Chat = late(() => import('@/stops/Chat'));
export const End = late(() => import('@/stops/End'));
export const Papers = late(() => import('@/stops/Papers'));
export const Research = late(() => import('@/stops/Research'));
export const Search = late(() => import('@/stops/Search'));
export const Sorted = late(() => import('@/stops/Sorted'));
export const Trace = late(() => import('@/stops/Trace'));
export const Steel = late(() => import('@/stops/Steel'));
export const Taught = late(() => import('@/stops/Taught'));
export const Amv = late(() => import('@/stops/Amv'));
export const Pv = late(() => import('@/stops/Pv'));
