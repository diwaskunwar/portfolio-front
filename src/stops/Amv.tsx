import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useMotionValueEvent } from 'framer-motion';
import { useStop } from '@/flight/state';
import { AREAS, LEVELS, ramp, setPeaks, usePeaks, validate } from './method';
import { Button, Frame } from './parts';
import Rows, { type Row } from './Rows';

const W = 620;
const H = 400;
const BASE = 352;
const TOP = 2050;
const px = (level: number) => 92 + ((level - 50) / 100) * 436;
const py = (area: number) => BASE - (area / TOP) * 322;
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

/** AMV: is the measurement itself to be trusted? Drag a peak and see. */
const Amv = () => {
    const { progress } = useStop();
    const [p, setP] = useState(() => progress.get());
    const ys = usePeaks();
    const [held, setHeld] = useState(-1);
    const svg = useRef<SVGSVGElement>(null);
    useMotionValueEvent(progress, 'change', setP);

    const line = validate(ys);
    const { good, valid } = line;
    const touched = ys.some((y, i) => y !== AREAS[i]);

    const drawn = ramp(p, 0, 0.16);
    const apart = ramp(p, 0.2, 0.44);
    const ruled = ramp(p, 0.46, 0.6);
    const beside = ramp(p, 0.58, 0.7);

    const set = (i: number, y: number) => setPeaks(ys.map((v, k) => (k === i ? Math.round(Math.min(1980, Math.max(80, y))) : v)));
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

    const say = p < 0.2 ? 'First, the measurement. One clean peak, with nothing hiding under it.' : p < 0.45 ? 'Five known strengths, five peaks.' : p < 0.6 ? 'If the method is honest, their tops make a line.' : valid ? 'Everything else is read off that line. Drag a peak.' : 'One wrong peak, and the method cannot be trusted.';
    const rows: Row[] = [
        { name: 'Linearity', why: 'five strengths, one line', value: `r² ${line.r2.toFixed(4)}`, good: good.linear },
        { name: 'Accuracy', why: 'found, at 80, 100 and 120%', value: line.recovery.map((r) => r.toFixed(1)).join('  '), good: good.accurate },
        { name: 'Precision', why: 'six injections, RSD', value: `${line.precision.toFixed(2)}%`, good: good.precise },
        { name: 'Detection limit', why: 'the least it can see', value: `${line.lod.toFixed(1)}%`, good: good.sharp },
        { name: 'Quantitation limit', why: 'the least it can count', value: `${line.loq.toFixed(1)}%`, good: good.sharp },
        { name: 'Solution stability', why: 'change in 24 hours', value: `${line.drift.toFixed(1)}%`, good: good.stable },
        { name: 'AMV', why: 'analytical method validation', value: valid ? 'valid' : 'not valid', good: valid, big: true },
    ];

    return (
        <Frame className="max-w-6xl pt-[13vh] md:pt-[10vh]">
            <p aria-live="off" className="mx-auto flex min-h-[2.3em] max-w-[26ch] items-end justify-center text-balance text-[clamp(1.2rem,min(3.1vw,5vh),2.9rem)] font-medium leading-[1.06] tracking-[-0.035em]">{say}</p>
            <div className="mt-3 md:mt-[2vh] md:grid md:grid-cols-[1.12fr_1fr] md:items-center md:gap-12">
                <div className="mx-auto w-full max-w-[min(100%,calc(28svh*1.55))] md:max-w-[min(100%,calc(50vh*1.55))]" style={{ transform: `translateX(calc(var(--mid, 0) * ${(1 - beside) * 45}%))` }}>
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
                        <line x1={62} x2={62 + 496 * ruled} y1={py(line.m * (50 - 30 * 100 / 436) + line.c)} y2={py(line.m * (50 - 30 * 100 / 436) + line.c) + (py(line.m * (150 + 30 * 100 / 436) + line.c) - py(line.m * (50 - 30 * 100 / 436) + line.c)) * ruled} stroke={good.linear ? '#f4f4f6' : '#f07a35'} strokeWidth="2.6" opacity={ruled > 0 ? 1 : 0} />
                        {LEVELS.map((l, i) => {
                            const x = 310 + (px(l) - 310) * apart;
                            const off = Math.abs(ys[i] - (line.m * l + line.c)) > 45;
                            return (
                                <g key={l} role="slider" tabIndex={beside > 0.5 ? 0 : -1} aria-label={`Peak at ${l}%`} aria-valuemin={80} aria-valuemax={1980} aria-valuenow={ys[i]} onKeyDown={nudge(i)} opacity={apart}
                                    onPointerDown={(e) => { if (beside < 0.3) return; e.currentTarget.setPointerCapture(e.pointerId); setHeld(i); }} className="cursor-ns-resize touch-none outline-none [&:focus-visible>circle:last-child]:stroke-[4]">
                                    <circle cx={x} cy={py(ys[i] * drawn)} r="27" fill="transparent" />
                                    <circle cx={x} cy={py(ys[i] * drawn)} r={held === i ? 11 : 7.5} fill={off ? '#f07a35' : '#f4f4f6'} stroke="#0a0a0c" strokeWidth="2.5" />
                                </g>
                            );
                        })}
                        <text x="66" y="38" fill="currentColor" fontSize="21" fontWeight="500" opacity={ruled} style={{ fontVariantNumeric: 'tabular-nums' }}>y = {line.m.toFixed(2)}x {line.c < 0 ? '−' : '+'} {Math.abs(line.c).toFixed(1)}</text>
                    </svg>
                </div>
                <Rows rows={rows} p={p} from={0.58} />
            </div>
            <div style={{ opacity: beside, visibility: beside > 0.05 ? 'visible' : 'hidden' }} className="mt-[1.6vh] flex items-center justify-center gap-x-4 gap-y-1">
                <Button onClick={() => setPeaks(touched ? AREAS : AREAS.map((y, i) => (i === 3 ? y - 330 : y)))}>{touched ? 'Put it right' : 'Spoil a peak'}</Button>
                <span className="text-sm text-muted-foreground">Sample data, typical limits.</span>
            </div>
        </Frame>
    );
};

export default Amv;
