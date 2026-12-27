import { useMemo, useState } from 'react';
import { AREAS, mean, ramp, rsd, setPeaks, spread, usePeaks, validate } from './method';
import { Button } from './parts';
import { Board, type Check } from './Proof';
import { T, useScene } from './useScene';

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
const W = 760;
const H = 380;
const HOT = '#f07a35';
const INK = '#f4f4f6';
const hold = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const py = (v: number) => 20 + ((109 - hold(v, 91, 109)) / 18) * 310;
const px = (b: number, u: number) => 150 + b * 220 + (((u * 37) % 10) - 4.5) * 15;
/** The same scale lying down, for all thirty together. */
const hx = (v: number) => 40 + ((hold(v, 91, 109) - 91) / 18) * 680;
const FLOOR = 235;
const GLIDE = 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1), fill 200ms, opacity 400ms';

/** PV: is the process able to do it again, and again? */
const Pv = () => {
    const { p, scene, t, choose } = useScene(5, 0.32);
    const [wander, setWander] = useState(0);
    const peaks = usePeaks();
    const method = useMemo(() => validate(peaks), [peaks]);

    /* What is in each tablet, then what the method says is in it. */
    const batches = useMemo(() => {
        const width = 0.85 + (wander / 100) * 3.4;
        return UNITS.map((b, i) => b.map((z) => method.amount(12.04 * (100 + OFF[i] * (1 + wander / 45) + z * width) + 1.6)));
    }, [method, wander]);
    const all = batches.flat();
    const middle = mean(all);
    const s = spread(all);
    const outside = all.filter((v) => v < LOW || v > HIGH).length;
    /* Uniformity of dosage units, ten at a time: distance and spread in one. */
    const units = batches.map((b) => { const m = mean(b); return { far: Math.abs(hold(m, 98.5, 101.5) - m), wide: 2.4 * spread(b) }; });
    const worst = units.reduce((w, u, i) => (u.far + u.wide > units[w].far + units[w].wide ? i : w), 0);
    const av = units[worst].far + units[worst].wide;
    const room = Math.min(HIGH - middle, middle - LOW);
    const cpk = room / (3 * s);
    const assay = batches.every((b) => mean(b) >= LOW && mean(b) <= HIGH);
    const even = rsd(all) <= 2;
    const uniform = av <= 15 && outside === 0;
    const able = cpk >= 1.33;
    const steady = assay && even && uniform && able;
    const pv = method.valid && steady;
    const far = batches.reduce((w, b, i) => (Math.abs(mean(b) - 100) > Math.abs(mean(batches[w]) - 100) ? i : w), 0);

    /* Where each tablet stands once all thirty are piled by what is in them. */
    const piled = useMemo(() => {
        const tall = new Map<number, number>();
        return batches.map((b) => b.map((v) => { const bin = Math.round(hx(v) / 18); const n = tall.get(bin) ?? 0; tall.set(bin, n + 1); return [bin * 18, FLOOR - 11 - n * 18]; }));
    }, [batches]);

    const checks: Check[] = [
        { name: 'Assay', ask: 'Does a batch hold what the label says?', sum: [[batches[far].reduce((a, b) => a + b, 0).toFixed(0), 'ten tablets, added'], ['10', 'tablets'], [`${mean(batches[far]).toFixed(1)}%`, 'furthest batch, 95 to 105']], ops: ['÷', '='], good: assay, why: 'On average, people get the dose they were promised.', bad: 'The whole batch is off, so every dose is.' },
        { name: 'Variation', ask: 'All thirty together. How wide do they spread?', sum: [[s.toFixed(2), 'spread'], [middle.toFixed(1), 'average'], [`${rsd(all).toFixed(2)}%`, 'RSD, 2 at most']], ops: ['÷', '='], good: even, why: 'A narrow pile means today’s tablet is like yesterday’s.', bad: 'A wide pile means no two tablets are quite the same.' },
        { name: 'Uniformity', ask: 'Is any single tablet left behind?', sum: [[units[worst].far.toFixed(1), 'off centre'], [units[worst].wide.toFixed(1), '2.4 × spread'], outside ? [`${outside} out`, 'none allowed'] : [av.toFixed(1), 'AV, 15 at most']], ops: ['+', outside ? '' : '='], good: uniform, why: 'Nobody swallows an average. They swallow one tablet.', bad: 'The average still looks fine. Someone gets the orange one.' },
        { name: 'Capability', ask: 'How much room is left for a bad day?', sum: [[room.toFixed(1), 'room to the limit'], [(3 * s).toFixed(1), '3 × spread'], [cpk.toFixed(2), 'Cpk, needs 1.33']], ops: ['÷', '='], good: able, why: 'The next hundred batches should fit too, not only these three.', bad: 'The curve reaches the limit. Sooner or later a batch fails.' },
        { name: 'Dossier', ask: 'Two proofs hold up one file.', sum: [['AMV', method.valid ? 'valid' : 'not valid'], ['PV', !steady ? 'not validated' : method.valid ? 'validated' : 'cannot be shown'], [pv ? 'Stands' : 'Held back', 'dossier']], ops: ['+', '='], good: pv, why: 'Right measurement, steady process. Only then is it sent.', bad: !method.valid ? 'With a bad method, even good tablets prove nothing.' : 'A good method, and it shows the process is not ready.' },
    ];
    const say = scene >= 0 ? checks[scene].ask : p < 0.11 ? 'Then the process. Make it once.' : p < 0.21 ? 'Make it again.' : 'And again. Every tablet has to land inside the lines.';
    const lying = scene >= 1;
    const bell = Array.from({ length: 81 }, (_, i) => { const v = 91 + (i / 80) * 18; return `${i ? 'L' : 'M'}${hx(v).toFixed(1)} ${(FLOOR - 190 * ramp(t, 0.05, 0.4) * Math.exp(-((v - middle) ** 2) / (2 * s * s))).toFixed(1)}`; }).join('');
    const near = HIGH - middle < middle - LOW ? 1 : -1;
    const bar = 600 / 20;
    const lean = !method.valid && !steady ? 'translateY(70px)' : !method.valid ? 'rotate(-15deg)' : !steady ? 'rotate(15deg)' : 'none';
    const up = ramp(t, 0, 0.3);

    return (
        <Board say={say} checks={checks} scene={scene} t={t} choose={choose} drawing={
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="How each value of the process is worked out, drawn from thirty tablets. Sample data." className="w-full overflow-visible">
                {!lying && <>
                    <rect x="40" width="660" y={py(HIGH)} height={py(LOW) - py(HIGH)} fill="currentColor" opacity="0.06" />
                    {[HIGH, LOW].map((v) => <g key={v}><path d={`M40 ${py(v)}H700`} stroke="currentColor" strokeWidth="1.5" opacity="0.6" /><text x="708" y={py(v) + 6} className={T} opacity="0.7">{v}</text></g>)}
                    {batches.map((b, i) => {
                        const pull = scene === 0 ? ramp(t, 0.05 + i * 0.12, 0.3 + i * 0.12) : 0;
                        const m = py(mean(b));
                        return (
                            <g key={i}>
                                {scene === 0 && b.map((v, u) => <path key={u} d={`M${px(i, u)} ${py(v)}V${py(v) + (m - py(v)) * pull}`} stroke="#38bdf8" strokeWidth="2.5" />)}
                                <path d={`M${150 + i * 220 - 82 * pull} ${m}h${164 * pull}`} stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" opacity={pull ? 1 : 0} />
                                <text x={150 + i * 220} y={48} textAnchor="middle" className={T} opacity={ramp(pull, 0.7, 1)}>{mean(b).toFixed(1)}%</text>
                                <text x={150 + i * 220} y="366" textAnchor="middle" className={T} opacity={ramp(p, 0.05 + i * 0.1, 0.1 + i * 0.1) * 0.75}>Batch {i + 1}</text>
                            </g>
                        );
                    })}
                </>}
                {lying && scene < 4 && <>
                    <rect x={hx(LOW)} y="20" width={hx(HIGH) - hx(LOW)} height={FLOOR - 20} fill="currentColor" opacity="0.06" />
                    <path d={`M40 ${FLOOR}H720`} stroke="currentColor" opacity="0.45" />
                    {[LOW, 100, HIGH].map((v) => <g key={v}>{v !== 100 && <path d={`M${hx(v)} 20V${FLOOR}`} stroke="currentColor" strokeWidth={scene === 3 ? 4 : 1.5} opacity="0.7" />}<text x={hx(v)} y={FLOOR + 27} textAnchor="middle" className={T} opacity="0.7">{v}%</text></g>)}
                </>}
                {scene === 1 && <g opacity={ramp(t, 0.35, 0.55)}>
                    <path d={`M${hx(middle)} ${FLOOR + 58}H${hx(middle - s * ramp(t, 0.4, 0.7))}M${hx(middle)} ${FLOOR + 58}H${hx(middle + s * ramp(t, 0.4, 0.7))}`} stroke={even ? '#38bdf8' : HOT} strokeWidth="12" />
                    <path d={`M${hx(middle)} ${FLOOR + 44}V${FLOOR + 72}`} stroke={INK} strokeWidth="3" />
                    <text x={hx(middle)} y={FLOOR + 104} textAnchor="middle" className={T} opacity="0.75">spread, either side of the average</text>
                </g>}
                {scene === 2 && <g>
                    <rect x="80" y="292" width="600" height="26" rx="4" fill="currentColor" opacity="0.1" />
                    <rect x="80" y="292" width={Math.min(600, units[worst].far * bar) * ramp(t, 0.2, 0.45)} height="26" fill={HOT} />
                    <rect x={80 + Math.min(600, units[worst].far * bar)} y="292" width={hold(units[worst].wide * bar, 0, 600 - Math.min(600, units[worst].far * bar)) * ramp(t, 0.4, 0.65)} height="26" className="fill-sky-400" />
                    <path d={`M${80 + 15 * bar} 280V330`} stroke={INK} strokeWidth="3" />
                    <text x={80 + 15 * bar} y="356" textAnchor="middle" className={T}>limit 15</text>
                    <text x="80" y="356" className={T} opacity="0.75">batch {worst + 1}</text>
                </g>}
                {scene === 3 && <g>
                    <path d={bell} fill="currentColor" fillOpacity="0.08" stroke={able ? INK : HOT} strokeWidth="2.6" />
                    {[{ to: near > 0 ? HIGH : LOW, y: 290, ink: INK, say: 'room', a: 0.4 }, { to: middle + near * 3 * s, y: 330, ink: able ? '#38bdf8' : HOT, say: '3 × spread', a: 0.58 }].map(({ to, y, ink, say: word, a }) => {
                        const on = ramp(t, a, a + 0.18);
                        return <g key={word} opacity={on}><path d={`M${hx(middle)} ${y}H${hx(middle) + (hx(to) - hx(middle)) * on}`} stroke={ink} strokeWidth="12" /><text x={hx(middle) - near * 12} y={y + 7} textAnchor={near > 0 ? 'end' : 'start'} className={T}>{word}</text></g>;
                    })}
                </g>}
                {scene < 4 && batches.map((b, i) => b.map((v, u) => {
                    const come = 0.01 + i * 0.1 + u * 0.004;
                    const fall = ramp(p, come, come + 0.05);
                    const out = v < LOW || v > HIGH;
                    const [x, y] = lying ? piled[i][u] : [px(i, u), -60 + (py(v) + 60) * fall];
                    const dim = scene === 3 ? 0.3 : scene === 2 && i !== worst && !out ? 0.22 : 1;
                    return <circle key={`${i}-${u}`} r="8.5" fill={out ? HOT : INK} stroke="#0a0a0c" strokeWidth="2" opacity={fall * dim} style={{ transform: `translate(${x}px, ${y}px)`, transition: scene >= 0 ? GLIDE : undefined }} />;
                }))}
                {scene === 4 && <g>
                    <path d="M90 330H670" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
                    {([['AMV', 'the measurement', 250, method.valid], ['PV', 'the process', 510, steady]] as const).map(([name, what, x, ok]) => (
                        <g key={name}>
                            <rect x={x - 60} y="160" width="120" height="170" rx="3" fill={ok ? INK : HOT} style={{ transformOrigin: `${x}px 330px`, transform: `scaleY(${up * (ok ? 1 : 0.588)})`, transition: t >= 1 ? 'transform 600ms cubic-bezier(0.34, 1.3, 0.64, 1), fill 300ms' : undefined }} />
                            <text x={x} y="305" textAnchor="middle" className="text-[34px] font-medium" fill="#0a0a0c" opacity={up}>{name}</text>
                            <text x={x} y="362" textAnchor="middle" className={T} opacity="0.75">{what}</text>
                        </g>
                    ))}
                    <g opacity={ramp(t, 0.25, 0.4)} style={{ transform: `translateY(${(1 - ramp(t, 0.25, 0.5)) * -90}px)` }}>
                        <g style={{ transformOrigin: method.valid ? '250px 160px' : '510px 160px', transform: t > 0.5 ? lean : 'none', transition: 'transform 700ms cubic-bezier(0.34, 1.3, 0.64, 1)' }}>
                            <rect x="150" y="88" width="460" height="70" rx="4" fill="#0a0a0c" stroke={pv ? INK : HOT} strokeWidth="2.5" />
                            <text x="380" y="134" textAnchor="middle" className="fill-current text-[34px] font-medium">Dossier</text>
                        </g>
                    </g>
                </g>}
            </svg>
        }>
            {method.valid ? (
                <label className="flex min-h-12 items-center gap-3 text-base md:gap-4">Steady<input type="range" min={0} max={100} value={wander} onChange={(e) => setWander(+e.target.value)} aria-label="How much the process wanders" className="slim w-36 md:w-72" />Wandering</label>
            ) : <Button onClick={() => setPeaks(AREAS)}>Put the method right</Button>}
            <span className="hidden text-sm text-muted-foreground sm:inline">Sample data, typical limits</span>
        </Board>
    );
};

export default Pv;
