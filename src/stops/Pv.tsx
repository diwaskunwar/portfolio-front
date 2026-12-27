import { useMemo, useState } from 'react';
import { useMotionValueEvent } from 'framer-motion';
import { useStop } from '@/flight/state';
import { AREAS, mean, ramp, rsd, setPeaks, spread, usePeaks, validate } from './method';
import { Button, Frame } from './parts';
import Rows, { type Row } from './Rows';

/* Ten tablets from each of three batches, as steps from their batch's own
   middle, and how far each batch sits from the label. Sample data. */
const UNITS = [
    [-1.3, 0.4, 0.9, -0.6, 1.4, -0.2, 0.1, -1.0, 0.7, -0.4],
    [0.8, -1.5, 0.3, 1.2, -0.7, 0.5, -0.3, 1.0, -0.9, -0.4],
    [-0.5, 1.1, -1.2, 0.2, 0.6, -0.8, 1.5, -0.1, 0.4, -1.2],
];
const OFF = [-0.5, 0.6, 0.1];
const LOW = 95;
const HIGH = 105;
const W = 620;
const H = 400;
const py = (v: number) => 24 + ((109 - Math.min(109, Math.max(91, v))) / 18) * 328;
const px = (b: number, u: number) => 118 + b * 192 + (((u * 37) % 10) - 4.5) * 13;

/** PV: is the process able to do it again, and again? */
const Pv = () => {
    const { progress } = useStop();
    const [p, setP] = useState(() => progress.get());
    const [wander, setWander] = useState(0);
    useMotionValueEvent(progress, 'change', setP);
    const peaks = usePeaks();
    const method = useMemo(() => validate(peaks), [peaks]);

    /* What is in each tablet, then what the method says is in it. */
    const batches = useMemo(() => {
        const width = 0.85 + (wander / 100) * 3.4;
        return UNITS.map((b, i) => b.map((z) => method.amount(12.04 * (100 + OFF[i] * (1 + wander / 45) + z * width) + 1.6)));
    }, [method, wander]);
    const all = batches.flat();
    const outside = all.filter((v) => v < LOW || v > HIGH).length;
    /* Uniformity of dosage units, ten at a time: distance and spread in one. */
    const av = Math.max(...batches.map((b) => { const m = mean(b); return Math.abs(Math.min(101.5, Math.max(98.5, m)) - m) + 2.4 * spread(b); }));
    const cpk = Math.min(HIGH - mean(all), mean(all) - LOW) / (3 * spread(all));
    const even = rsd(all) <= 2;
    const uniform = av <= 15 && outside === 0;
    const able = cpk >= 1.33;
    const pv = method.valid && even && uniform && able;

    const beside = ramp(p, 0.5, 0.62);
    const say = p < 0.18 ? 'Then the process. Make it once.' : p < 0.34 ? 'Make it again.' : p < 0.5 ? 'And again. Every tablet has to land inside the lines.' : !method.valid ? 'The method was spoiled, so nothing it measured counts.' : pv ? 'Three batches in a row. Now let the process wander.' : 'It worked once is not the same as it works.';
    const rows: Row[] = [
        { name: 'Assay', why: 'the average of each batch', value: batches.map((b) => mean(b).toFixed(1)).join('  '), good: batches.every((b) => mean(b) >= LOW && mean(b) <= HIGH) },
        { name: 'Variation', why: 'all thirty tablets, RSD', value: `${rsd(all).toFixed(2)}%`, good: even },
        { name: 'Uniformity', why: 'no tablet left behind', value: outside ? `${outside} outside` : `AV ${av.toFixed(1)}`, good: uniform },
        { name: 'Capability', why: 'room to spare, Cpk', value: cpk.toFixed(2), good: able },
        { name: 'PV', why: 'process validation', value: pv ? 'validated' : 'not validated', good: pv, big: true },
        { name: 'AMV', why: 'the method it leans on', value: method.valid ? 'valid' : 'not valid', good: method.valid, big: true },
        { name: 'Dossier', why: 'needs both', value: pv ? 'stands' : 'held back', good: pv, big: true },
    ];

    return (
        <Frame className="max-w-6xl pt-[13vh] md:pt-[10vh]">
            <p className="mx-auto flex min-h-[2.3em] max-w-[26ch] items-end justify-center text-balance text-[clamp(1.2rem,min(3.1vw,5vh),2.9rem)] font-medium leading-[1.06] tracking-[-0.035em]">{say}</p>
            <div className="mt-3 md:mt-[2vh] md:grid md:grid-cols-[1.12fr_1fr] md:items-center md:gap-12">
                <div className="mx-auto w-full max-w-[min(100%,calc(28svh*1.55))] md:max-w-[min(100%,calc(50vh*1.55))]" style={{ transform: `translateX(calc(var(--mid, 0) * ${(1 - beside) * 45}%))` }}>
                    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Thirty tablets from three batches between a lower and an upper limit. Sample data." className="w-full overflow-visible">
                        <rect x="30" width="560" y={py(HIGH)} height={py(LOW) - py(HIGH)} fill="currentColor" opacity="0.06" />
                        {[HIGH, LOW].map((v) => <g key={v}><path d={`M30 ${py(v)}H590`} stroke="currentColor" strokeWidth="1.5" opacity="0.6" /><text x="596" y={py(v) + 6} fill="currentColor" fontSize="17" opacity="0.7">{v}%</text></g>)}
                        <path d={`M30 ${py(100)}H590`} stroke="currentColor" strokeWidth="1" strokeDasharray="3 7" opacity="0.4" />
                        {batches.map((b, i) => {
                            const come = 0.02 + i * 0.16;
                            const here = ramp(p, come + 0.08, come + 0.16);
                            return (
                                <g key={i}>
                                    {b.map((v, u) => {
                                        const t = ramp(p, come + u * 0.007, come + 0.07 + u * 0.007);
                                        const out = v < LOW || v > HIGH;
                                        return <circle key={u} cx={px(i, u)} cy={0} r="9" fill={out ? '#f07a35' : '#f4f4f6'} stroke="#0a0a0c" strokeWidth="2" opacity={t} style={{ transform: `translateY(${-60 + (py(v) + 60) * t}px)`, transition: t >= 1 ? 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1), fill 200ms' : undefined }} />;
                                    })}
                                    <path d={`M${px(i, 0) - 8} 0h150`} stroke="#f4f4f6" strokeWidth="2.5" opacity={here * 0.75} style={{ transform: `translateY(${py(mean(b))}px)`, transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)' }} />
                                    <text x={118 + i * 192} y="386" textAnchor="middle" fill="currentColor" fontSize="17" opacity={here * 0.75}>Batch {i + 1}</text>
                                </g>
                            );
                        })}
                    </svg>
                </div>
                <Rows rows={rows} p={p} from={0.5} />
            </div>
            <div style={{ opacity: beside, visibility: beside > 0.05 ? 'visible' : 'hidden' }} className="mt-[1.2vh] flex items-center justify-center gap-x-5">
                {method.valid ? (
                    <label className="flex items-center gap-4 text-base">Steady<input type="range" min={0} max={100} value={wander} onChange={(e) => setWander(+e.target.value)} aria-label="How much the process wanders" className="slim w-36 md:w-72" />Wandering</label>
                ) : <Button onClick={() => setPeaks(AREAS)}>Put the method right</Button>}
                <span className="hidden text-sm text-muted-foreground sm:inline">Sample data, typical limits.</span>
            </div>
        </Frame>
    );
};

export default Pv;
