import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { AREAS, LEVELS, mean, ramp, setPeaks, spread, usePeaks, validate } from './method';
import { Button } from './parts';
import { Board, type Check } from './Proof';
import { T, useScene } from './useScene';

const W = 760;
const H = 380;
const BASE = 330;
const TOP = 2050;
const HOT = '#f07a35';
const INK = '#f4f4f6';
const px = (level: number) => 120 + ((level - 50) / 100) * 540;
const py = (area: number) => BASE - (area / TOP) * 300;
const hold = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** A real peak leans back a little on its far side. */
const peak = (x: number, tall: number, wide: number, base = BASE) => {
    let d = `M${(x - wide * 4).toFixed(1)} ${base}`;
    for (let k = -24; k <= 24; k++) {
        const u = k / 6;
        const s = u > 0 ? 1.18 : 0.92;
        d += `L${(x + u * wide).toFixed(1)} ${(base - tall * Math.exp(-(u * u) / (2 * s * s))).toFixed(1)}`;
    }
    return d;
};
/* The hiss of the detector: fixed, so that only its size changes. */
const HISS = Array.from({ length: 171 }, (_, i) => Math.sin(i * 2.3) * 0.5 + Math.sin(i * 5.1 + 1) * 0.35 + Math.sin(i * 0.9 + 2) * 0.3);

type Line = ReturnType<typeof validate>;

/** Six goes at one sample, then the same six under a lens. */
const Six = ({ line, t }: { line: Line; t: number }) => {
    const m = mean(line.six);
    const s = spread(line.six);
    const at = (v: number) => 380 + hold(((v - m) / m) * 100, -3, 3) * 95;
    const fall = ramp(t, 0.5, 0.75);
    const wide = ramp(t, 0.75, 0.9);
    return (
        <g>
            {line.six.map((v, i) => { const on = ramp(t, i * 0.07, 0.12 + i * 0.07); return <path key={i} d={peak(380, 165 * (v / m) * on, 30, 195)} fill="currentColor" fillOpacity="0.04" stroke="currentColor" strokeWidth="1.4" opacity={on ? 0.75 : 0} />; })}
            <path d="M200 195H560" stroke="currentColor" opacity="0.4" />
            <g opacity={fall}>
                <path d={`M372 200L${at(m * 0.98)} 262M388 200L${at(m * 1.02)} 262`} stroke="currentColor" strokeDasharray="3 6" opacity="0.4" />
                <rect x={at(m * 0.98)} y="262" width={at(m * 1.02) - at(m * 0.98)} height="56" fill="currentColor" opacity="0.08" />
                <path d="M95 318H665" stroke="currentColor" opacity="0.5" />
                {[-2, 0, 2].map((k) => <text key={k} x={380 + k * 95} y="346" textAnchor="middle" className={T} opacity="0.65">{k > 0 ? '+2%' : k < 0 ? '−2%' : 'average'}</text>)}
            </g>
            <rect x={380 - (s / m) * 9500 * wide} y="284" width={(s / m) * 19000 * wide} height="12" rx="6" className="fill-sky-400" opacity="0.6" />
            {line.six.map((v, i) => <circle key={i} cx={380 + (at(v) - 380) * fall} cy={30 + 260 * fall} r="8" fill={INK} stroke="#0a0a0c" strokeWidth="2" opacity={ramp(t, 0.42, 0.5)} />)}
        </g>
    );
};

/** Small peaks standing in the hiss. A poor line is a loud hiss. */
const Faint = ({ line, t }: { line: Line; t: number }) => {
    const x = (a: number) => 50 + (hold(a, 0, 62) / 62) * 680;
    const tall = 4.7;
    const noise = (line.lod / 3.3) * tall;
    const trace = HISS.map((h, i) => {
        const a = (i / 170) * 62;
        const signal = [2, 7, 20, 35, 50].reduce((sum, at) => sum + at * tall * Math.exp(-((a - at) ** 2) / 1.6), 0);
        return `${i ? 'L' : 'M'}${x(a).toFixed(1)} ${hold(BASE - (signal * ramp(t, 0, 0.35) + h * noise), 10, 372).toFixed(1)}`;
    }).join('');
    const marks = [{ at: line.lod, say: 'seen', y: 62 }, { at: line.loq, say: 'counted', y: 30 }];
    return (
        <g>
            <rect x="50" y="20" width={(x(line.loq) - 50) * ramp(t, 0.35, 0.6)} height={BASE - 20} fill={line.good.sharp ? 'currentColor' : HOT} opacity="0.09" />
            <path d={trace} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            {marks.map(({ at, say, y }, i) => { const on = ramp(t, 0.4 + i * 0.15, 0.55 + i * 0.15); const far = x(at) > 520; return <g key={say} opacity={on}><path d={`M${x(at)} ${y - 14}V${BASE}`} stroke={line.good.sharp ? INK : HOT} strokeWidth="2" /><text x={far ? x(at) - 10 : x(line.loq) + 10} y={y} textAnchor={far ? 'end' : 'start'} className={T}>{say} from {at.toFixed(1)}%</text></g>; })}
            <text x={x(50)} y="364" textAnchor="middle" className={T} opacity="0.65">we need 50%</text>
        </g>
    );
};

/** The same solution, measured again after a day on the bench. */
const Day = ({ line, t }: { line: Line; t: number }) => {
    const turn = ramp(t, 0.15, 0.6);
    const kept = line.fresh ? hold(line.later / line.fresh, 0, 1.2) : 0;
    const a = turn * Math.PI * 4;
    const again = ramp(t, 0.55, 0.75);
    return (
        <g>
            <path d="M60 310H700" stroke="currentColor" opacity="0.4" />
            <path d={peak(170, 235 * ramp(t, 0, 0.15), 24, 310)} fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.8" />
            <path d={peak(590, 235 * kept * again, 24, 310)} fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.8" />
            <path d={`M170 75H${170 + 490 * ramp(t, 0.6, 0.8)}`} stroke={line.good.stable ? INK : HOT} strokeWidth="1.6" strokeDasharray="4 7" opacity={ramp(t, 0.58, 0.65)} />
            <circle cx="380" cy="190" r="58" fill="#0a0a0c" stroke="currentColor" strokeWidth="2" />
            {Array.from({ length: 12 }, (_, i) => <path key={i} d="M380 139V146" stroke="currentColor" strokeWidth="2" opacity="0.5" transform={`rotate(${i * 30} 380 190)`} />)}
            <path d={`M380 190L${380 + Math.sin(a) * 34} ${190 - Math.cos(a) * 34}`} stroke={HOT} strokeWidth="4" strokeLinecap="round" />
            <path d={`M380 190L${380 + Math.sin(a * 12) * 46} ${190 - Math.cos(a * 12) * 46}`} stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
            <text x="170" y="344" textAnchor="middle" className={T} opacity="0.7">fresh</text>
            <text x="380" y="286" textAnchor="middle" className={T} opacity="0.7">{Math.round(turn * 24)} hours</text>
            <text x="590" y="344" textAnchor="middle" className={T} opacity="0.7">a day later</text>
        </g>
    );
};

/** AMV: is the measurement itself to be trusted? Drag a peak and see. */
const Amv = () => {
    const { p, scene, t, choose } = useScene(5, 0.34);
    const ys = usePeaks();
    const [held, setHeld] = useState(-1);
    const svg = useRef<SVGSVGElement>(null);

    const line = validate(ys);
    const { good, valid } = line;
    const touched = ys.some((y, i) => y !== AREAS[i]);
    const drawn = ramp(p, 0, 0.1);
    const apart = ramp(p, 0.12, 0.23);
    const ruled = ramp(p, 0.24, 0.32);
    const chart = scene < 2;

    const set = (i: number, y: number) => setPeaks(ys.map((v, k) => (k === i ? Math.round(hold(y, 80, 1980)) : v)));
    const move = (e: PointerEvent) => {
        if (held < 0 || !svg.current) return;
        const b = svg.current.getBoundingClientRect();
        set(held, ((BASE - ((e.clientY - b.top) / b.height) * H) / 300) * TOP);
    };
    const nudge = (i: number) => (e: KeyboardEvent) => {
        const by = { ArrowUp: 25, ArrowRight: 25, ArrowDown: -25, ArrowLeft: -25 }[e.key];
        if (!by) return;
        e.preventDefault();
        set(i, ys[i] + by);
    };

    const worst = line.recovery.reduce((w, r, i) => (Math.abs(r - 100) > Math.abs(line.recovery[w] - 100) ? i : w), 0);
    const checks: Check[] = [
        { name: 'Linearity', ask: 'Does twice as much read as twice as much?', sum: [['1', 'perfect'], [(1 - line.r2).toFixed(4), 'missed by the line'], [line.r2.toFixed(4), 'r², needs 0.999']], ops: ['−', '='], good: good.linear, why: 'So any peak can be turned into an amount.', bad: 'The squares are the misses. Now no peak means a sure amount.' },
        { name: 'Accuracy', ask: 'Put in a known amount. Does it find it?', sum: [[line.known[worst].found.toFixed(1), 'found'], [`${line.known[worst].put}`, 'put in'], [`${line.recovery[worst].toFixed(1)}%`, 'recovered, 98 to 102']], ops: ['÷', '='], good: good.accurate, why: 'A method that reads high would pass a weak tablet.', bad: 'It misses what was put in. A weak tablet could pass.' },
        { name: 'Precision', ask: 'Same sample, six times. Same answer?', sum: [[spread(line.six).toFixed(2), 'spread'], [mean(line.six).toFixed(1), 'average'], [`${line.precision.toFixed(2)}%`, 'RSD, 2 at most']], ops: ['÷', '='], good: good.precise, why: 'If it changes its mind, one reading proves nothing.', bad: 'It changes its mind, so one reading proves nothing.' },
        { name: 'Limits', ask: 'How little can it still count?', sum: [['10', 'times'], [line.left.toFixed(1), 'noise'], [Math.abs(line.m).toFixed(1), 'slope'], [`${line.loq.toFixed(1)}%`, 'LOQ, under 50']], ops: ['×', '÷', '='], good: good.sharp, why: 'What sinks in the noise is still in the tablet.', bad: 'The noise has swallowed the peaks it has to count.' },
        { name: 'Stability', ask: 'Will it read the same tomorrow?', sum: [[line.later.toFixed(1), 'after a day'], [line.fresh.toFixed(1), 'fresh'], [`${(line.fresh ? (line.later / line.fresh) * 100 : 0).toFixed(1)}%`, 'still there, 98 or more']], ops: ['÷', '='], good: good.stable, why: 'Samples wait their turn. They must not change while they do.', bad: 'It changed while it waited, so the reading is of something else.' },
    ];
    const say = scene >= 0 ? checks[scene].ask : p < 0.12 ? 'First, the measurement. One clean peak.' : p < 0.24 ? 'Five known strengths, five peaks.' : 'If the method is honest, their tops make a line.';
    const x0 = 78;
    const x1 = 702;
    const on = (x: number) => py(line.m * (50 + ((x - 120) / 540) * 100) + line.c);
    const misses = scene === 0 ? ramp(t, 0, 0.35) : 0;

    return (
        <Board say={say} checks={checks} scene={scene} t={t} choose={choose} drawing={
            <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="How each value of the method is worked out, drawn from five peaks. Sample data." className="w-full overflow-visible" onPointerMove={move} onPointerUp={() => setHeld(-1)} onPointerCancel={() => setHeld(-1)}>
                {chart && <>
                    <path d={`M40 ${BASE}H${40 + 680 * drawn}`} stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
                    {LEVELS.map((l, i) => {
                        const x = 380 + (px(l) - 380) * apart;
                        return (
                            <g key={l} opacity={scene === 1 ? 0.3 : 1}>
                                <path d={peak(x, BASE - py(ys[i] * drawn), 28 - apart * 10)} fill="currentColor" fillOpacity={0.05 + apart * 0.06} stroke="currentColor" strokeWidth={held === i ? 2.6 : 1.6} strokeOpacity={0.9 - (1 - apart) * i * 0.1} />
                                {scene !== 1 && <text x={x} y={BASE + 30} textAnchor="middle" className={T} opacity={apart * 0.65}>{l}%</text>}
                            </g>
                        );
                    })}
                    {/* Least squares, as squares. */}
                    {scene === 0 && LEVELS.map((l, i) => { const a = py(ys[i]); const b = on(px(l)); const side = Math.abs(a - b) * misses; return <rect key={l} x={l > 100 ? px(l) - side : px(l)} y={Math.min(a, b)} width={side} height={Math.abs(a - b)} fill={HOT} fillOpacity="0.35" stroke={HOT} strokeWidth="1.5" />; })}
                    <path d={`M${x0} ${on(x0)}L${x0 + (x1 - x0) * ruled} ${on(x0) + (on(x1) - on(x0)) * ruled}`} stroke={good.linear ? INK : HOT} strokeWidth="2.6" opacity={ruled > 0 ? 1 : 0} />
                    {/* A known sample: across from its peak to the line, then down to an amount. */}
                    {scene === 1 && line.known.map((k, i) => {
                        const from = 0.02 + i * 0.2;
                        const over = ramp(t, from, from + 0.16);
                        const down = ramp(t, from + 0.14, from + 0.28);
                        const x = hold(px(k.found), 40, 730);
                        const y = py(k.area);
                        const ok = Math.abs(line.recovery[i] - 100) <= 2;
                        return (
                            <g key={k.put}>
                                <path d={`M40 ${y}H${40 + (x - 40) * over}`} stroke={ok ? '#38bdf8' : HOT} strokeWidth="2.5" opacity={over ? 1 : 0} />
                                <path d={`M${x} ${y}V${y + (BASE - y) * down}`} stroke={ok ? '#38bdf8' : HOT} strokeWidth="2.5" opacity={down ? 1 : 0} />
                                <path d={`M${px(k.put)} ${BASE + 3}l-8 13h16z`} fill="none" stroke="currentColor" strokeWidth="1.8" />
                                <circle cx={x} cy={BASE} r="7" fill={ok ? '#38bdf8' : HOT} opacity={ramp(t, from + 0.24, from + 0.3)} />
                                <text x={px(k.put)} y={BASE + 43} textAnchor="middle" className={T} opacity="0.75">{k.put} in</text>
                            </g>
                        );
                    })}
                    {LEVELS.map((l, i) => {
                        const x = 380 + (px(l) - 380) * apart;
                        const off = Math.abs(ys[i] - (line.m * l + line.c)) > 45;
                        return (
                            <g key={l} role="slider" tabIndex={scene >= 0 ? 0 : -1} aria-label={`Peak at ${l}%`} aria-valuemin={80} aria-valuemax={1980} aria-valuenow={ys[i]} onKeyDown={nudge(i)} opacity={apart}
                                onPointerDown={(e) => { if (ruled < 0.9) return; e.currentTarget.setPointerCapture(e.pointerId); setHeld(i); }} className="cursor-ns-resize touch-none outline-none [&:focus-visible>circle:last-child]:stroke-[4]">
                                <circle cx={x} cy={py(ys[i] * drawn)} r="34" fill="transparent" />
                                <circle cx={x} cy={py(ys[i] * drawn)} r={held === i ? 12 : 8} fill={off ? HOT : INK} stroke="#0a0a0c" strokeWidth="2.5" />
                            </g>
                        );
                    })}
                    {scene === 0 && !touched && <text x="78" y="40" className={T} opacity={misses * 0.7}>drag a peak</text>}
                </>}
                {scene === 2 && <Six line={line} t={t} />}
                {scene === 3 && <Faint line={line} t={t} />}
                {scene === 4 && <Day line={line} t={t} />}
            </svg>
        }>
            <Button onClick={() => setPeaks(touched ? AREAS : AREAS.map((y, i) => (i === 3 ? y - 330 : y)))}>{touched ? 'Put it right' : 'Spoil a peak'}</Button>
            <span className="text-left text-sm leading-tight text-muted-foreground"><span className={`block text-base font-medium ${valid ? 'text-foreground' : 'text-ember'}`}>{valid ? 'Method valid' : 'Method not valid'}</span>Sample data, typical limits</span>
        </Board>
    );
};

export default Amv;
