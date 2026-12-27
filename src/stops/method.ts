import { useSyncExternalStore } from 'react';

/*
 * Textbook validation of a measuring method and of a process, worked out
 * live on made-up sample data with typical limits. Nothing here comes from
 * any product or any employer.
 */
export const LEVELS = [50, 75, 100, 125, 150];
export const AREAS = [611, 892, 1216, 1494, 1815];

/* The peaks as they stand. Both places read them, so a method spoiled in
   the first cannot be leaned on in the second. */
let peaks = AREAS;
const heard = new Set<() => void>();
export const setPeaks = (next: number[]) => { peaks = next; heard.forEach((h) => h()); };
export const usePeaks = () => useSyncExternalStore((h) => { heard.add(h); return () => void heard.delete(h); }, () => peaks);

export const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
export const spread = (v: number[]) => { const m = mean(v); return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1)); };
export const rsd = (v: number[]) => Math.abs((spread(v) / mean(v)) * 100);

/** The line by least squares, and everything the method claims from it. */
export const validate = (ys: number[]) => {
    const mx = mean(LEVELS);
    const my = mean(ys);
    const sxy = LEVELS.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
    const sxx = LEVELS.reduce((s, x) => s + (x - mx) ** 2, 0);
    const syy = ys.reduce((s, y) => s + (y - my) ** 2, 0);
    const m = sxy / sxx;
    const c = my - m * mx;
    const r2 = syy ? (sxy * sxy) / (sxx * syy) : 0;
    const left = Math.sqrt(LEVELS.reduce((s, x, i) => s + (ys[i] - m * x - c) ** 2, 0) / (LEVELS.length - 2));
    const amount = (area: number) => (Math.abs(m) > 0.01 ? (area - c) / m : 0);

    const known = [[80, 962], [100, 1205], [120, 1452]].map(([put, area]) => ({ put, area, found: amount(area) }));
    const recovery = known.map((k) => (k.found / k.put) * 100);
    const six = [1201, 1212, 1205, 1216, 1197, 1207].map(amount);
    const precision = rsd(six);
    const fresh = amount(1211);
    const later = amount(1203);
    const drift = Math.abs(((later - fresh) / fresh) * 100);
    const lod = (3.3 * left) / Math.abs(m);
    const loq = (10 * left) / Math.abs(m);
    const good = {
        linear: r2 >= 0.999,
        accurate: recovery.every((r) => r >= 98 && r <= 102),
        precise: precision <= 2,
        sharp: loq <= LEVELS[0],
        stable: drift <= 2,
    };
    return { m, c, r2, left, amount, known, recovery, six, precision, fresh, later, drift, lod, loq, good, valid: Object.values(good).every(Boolean) };
};

export const ramp = (p: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
