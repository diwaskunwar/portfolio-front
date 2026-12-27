import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useMotionValueEvent } from 'framer-motion';
import { useStop } from '@/flight/state';
import { Button, Frame } from './parts';

/*
 * How the numbers in a pharmaceutical file hang together, worked out live.
 * Textbook method validation on made-up sample data with typical limits:
 * nothing here comes from any product or any employer.
 */
const LEVELS = [50, 75, 100, 125, 150];
const AREAS = [611, 892, 1216, 1494, 1815];
const KNOWN = { found: 1205, start: 1211, later: 1203 };
const BATCHES = [1198, 1213, 1204];

/** Least squares, and how well the line explains the points. */
const fit = (ys: number[]) => {
    const n = LEVELS.length;
    const mx = LEVELS.reduce((a, b) => a + b) / n;
    const my = ys.reduce((a, b) => a + b) / n;
    const sxy = LEVELS.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
    const sxx = LEVELS.reduce((s, x) => s + (x - mx) ** 2, 0);
    const syy = ys.reduce((s, y) => s + (y - my) ** 2, 0);
    const m = sxy / sxx;
    return { m, c: my - m * mx, r2: syy ? (sxy * sxy) / (sxx * syy) : 0 };
};

const W = 620;
const H = 400;
const BASE = 352;
const TOP = 2050;
const px = (level: number) => 92 + ((level - 50) / 100) * 436;
const py = (area: number) => BASE - (area / TOP) * 322;
const ramp = (p: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
const peak = (x: number, area: number, wide: number) => {
    let d = `M${(x - wide * 4).toFixed(1)} ${BASE}`;
    for (let k = -24; k <= 24; k++) {
        const u = k / 6;
        /* A real peak leans back a little on its far side. */
        const s = u > 0 ? 1.18 : 0.92;
        d += `L${(x + u * wide).toFixed(1)} ${(BASE - (BASE - py(area)) * Math.exp(-(u * u) / (2 * s * s))).toFixed(1)}`;
    }
    return d;
};

const Dossier = () => {
    const { progress } = useStop();
    const [p, setP] = useState(() => progress.get());
    const [ys, setYs] = useState(AREAS);
    const [held, setHeld] = useState(-1);
    const svg = useRef<SVGSVGElement>(null);
    useMotionValueEvent(progress, 'change', setP);

    const line = fit(ys);
    const amount = (area: number) => (line.m ? (area - line.c) / line.m : 0);
    const recovery = amount(KNOWN.found);
    const drift = Math.abs(((amount(KNOWN.later) - amount(KNOWN.start)) / amount(KNOWN.start)) * 100);
    const assays = BATCHES.map(amount);
    const linear = line.r2 >= 0.999;
    const accurate = recovery >= 98 && recovery <= 102;
    const stable = drift <= 2;
    const amv = linear && accurate && stable;
    const pv = amv && assays.every((a) => a >= 95 && a <= 105);
    const touched = ys.some((y, i) => y !== AREAS[i]);

    const drawn = ramp(p, 0, 0.16);
    const apart = ramp(p, 0.2, 0.44);
    const ruled = ramp(p, 0.46, 0.6);
    const rows = ramp(p, 0.6, 0.72);

    const set = (i: number, y: number) => setYs((all) => all.map((v, k) => (k === i ? Math.round(Math.min(1980, Math.max(80, y))) : v)));
    const move = (e: PointerEvent) => {
        if (held < 0 || !svg.current) return;
        const b = svg.current.getBoundingClientRect();
        set(held, ((BASE - ((e.clientY - b.top) / b.height) * H) / 322) * TOP);
    };
    const nudge = (i: number) => (e: KeyboardEvent) => {
        const by = { ArrowUp: 25, ArrowRight: 25, ArrowDown: -25, ArrowLeft: -25 }[e.key];
        if (!by) return;
        e.preventDefault();
        set(i, ys[i] + by);
    };

    const say = p < 0.2 ? 'It starts as a peak. More of the drug, more area under it.' : p < 0.45 ? 'Five known strengths, five peaks.' : p < 0.6 ? 'If the method is honest, their tops make a line.' : pv ? 'Every number after the line is read off it. Drag a peak.' : 'One wrong peak, and everything that leans on it falls.';
    const list: [string, string, boolean, string][] = [
        ['Linearity', `r² ${line.r2.toFixed(4)}`, linear, 'the peaks agree'],
        ['Accuracy', `${recovery.toFixed(1)}%`, accurate, 'found, of what was put in'],
        ['Solution stability', `${drift.toFixed(1)}%`, stable, 'lost in 24 hours'],
        ['AMV', amv ? 'valid' : 'not valid', amv, 'analytical method validation'],
        ['PV', assays.map((a) => a.toFixed(1)).join('  '), pv, 'process validation'],
        ['Dossier', pv ? 'stands' : 'held back', pv, 'all of it, or none of it'],
    ];

    return (
        <Frame className="max-w-6xl pt-[13vh] md:pt-[10vh]">
            <p aria-live="off" className="mx-auto flex min-h-[2.3em] max-w-[26ch] items-end justify-center text-balance text-[clamp(1.2rem,min(3.1vw,5vh),2.9rem)] font-medium leading-[1.06] tracking-[-0.035em]">{say}</p>
            <div className="mt-3 md:mt-[2vh] md:grid md:grid-cols-[1.12fr_1fr] md:items-center md:gap-12">
                <div className="mx-auto w-full max-w-[min(100%,calc(28svh*1.55))] md:max-w-[min(100%,calc(50vh*1.55))]" style={{ transform: `translateX(calc(var(--mid, 0) * ${(1 - rows) * 45}%))` }}>
                    <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Five peaks from a chromatogram, and the line through their tops. Sample data." className="w-full overflow-visible" onPointerMove={move} onPointerUp={() => setHeld(-1)} onPointerCancel={() => setHeld(-1)}>
                        <path d={`M20 ${BASE}H${20 + 580 * drawn}`} stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
                        {LEVELS.map((l, i) => {
                            const x = 310 + (px(l) - 310) * apart;
                            const y = ys[i] * drawn;
                            return (
                                <g key={l}>
                                    <path d={peak(x, y, 26 - apart * 10)} fill="currentColor" fillOpacity={0.05 + apart * 0.07} stroke="currentColor" strokeWidth={held === i ? 2.6 : 1.6} strokeOpacity={0.9 - (1 - apart) * i * 0.1} />
                                    <text x={x} y={BASE + 27} textAnchor="middle" fill="currentColor" fontSize="16" opacity={apart * 0.65}>{l}%</text>
                                </g>
                            );
                        })}
                        <line x1={62} x2={62 + 496 * ruled} y1={py(line.m * (50 - 30 * 100 / 436) + line.c)} y2={py(line.m * (50 - 30 * 100 / 436) + line.c) + (py(line.m * (150 + 30 * 100 / 436) + line.c) - py(line.m * (50 - 30 * 100 / 436) + line.c)) * ruled} stroke={linear ? '#f4f4f6' : '#f07a35'} strokeWidth="2.6" opacity={ruled > 0 ? 1 : 0} />
                        {LEVELS.map((l, i) => {
                            const x = 310 + (px(l) - 310) * apart;
                            const off = Math.abs(ys[i] - (line.m * l + line.c)) > 45;
                            return (
                                <g key={l} role="slider" tabIndex={rows > 0.5 ? 0 : -1} aria-label={`Peak at ${l}%`} aria-valuemin={80} aria-valuemax={1980} aria-valuenow={ys[i]} onKeyDown={nudge(i)} opacity={apart}
                                    onPointerDown={(e) => { if (rows < 0.3) return; e.currentTarget.setPointerCapture(e.pointerId); setHeld(i); }} className="cursor-ns-resize touch-none outline-none [&:focus-visible>circle:last-child]:stroke-[4]">
                                    <circle cx={x} cy={py(ys[i] * drawn)} r="27" fill="transparent" />
                                    <circle cx={x} cy={py(ys[i] * drawn)} r={held === i ? 11 : 7.5} fill={off ? '#f07a35' : '#f4f4f6'} stroke="#0a0a0c" strokeWidth="2.5" />
                                </g>
                            );
                        })}
                        <text x="66" y="38" fill="currentColor" fontSize="21" fontWeight="500" opacity={ruled} style={{ fontVariantNumeric: 'tabular-nums' }}>y = {line.m.toFixed(2)}x {line.c < 0 ? '−' : '+'} {Math.abs(line.c).toFixed(1)}</text>
                    </svg>
                </div>
                <ol className="mt-1 text-left md:mt-0">
                    {list.map(([name, value, good, why], i) => {
                        const on = ramp(p, 0.6 + i * 0.035, 0.68 + i * 0.035);
                        return (
                            <li key={name} style={{ opacity: on, transform: `translateX(${(1 - on) * 28}px)` }} className="relative flex items-baseline justify-between gap-4 border-t border-foreground/15 py-[0.6vh] last:border-b md:py-[1.2vh]">
                                <span aria-hidden="true" className={`absolute inset-x-0 -top-px h-px origin-left transition-[transform,background-color] duration-500 ${good ? 'bg-foreground' : 'bg-ember'}`} style={{ transform: `scaleX(${on})`, transitionDelay: `${i * 70}ms` }} />
                                <span className={`${i > 2 ? 'text-lg font-medium md:text-2xl' : 'text-base md:text-lg'} tracking-[-0.02em]`}>{name}<span className="ml-2 hidden text-base font-normal tracking-normal text-muted-foreground lg:inline">{why}</span></span>
                                <span className={`whitespace-pre font-medium tabular-nums tracking-[-0.02em] transition-colors duration-500 ${i > 2 ? 'text-lg md:text-2xl' : 'text-base md:text-lg'} ${good ? '' : 'text-ember'}`} style={{ transitionDelay: `${i * 70}ms` }}>{value}</span>
                            </li>
                        );
                    })}
                </ol>
            </div>
            <div style={{ opacity: rows, visibility: rows > 0.05 ? 'visible' : 'hidden' }} className="mt-[1.6vh] flex items-center justify-center gap-x-4 gap-y-1">
                <Button onClick={() => setYs(touched ? AREAS : AREAS.map((y, i) => (i === 3 ? y - 330 : y)))}>{touched ? 'Put it right' : 'Spoil one peak'}</Button>
                <span className="text-sm text-muted-foreground">Sample data, typical limits.</span>
            </div>
        </Frame>
    );
};

export default Dossier;
