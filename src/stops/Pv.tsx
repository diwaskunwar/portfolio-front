import { useState } from 'react';
import { along, HOT, INK, Marker, mix, Reader, SKY, WORD, type Step } from './Reader';
import { useFlow } from './useFlow';
import { ramp } from './useScene';

/* Ten made-up results from each of three runs, as steps from the middle. */
const RUNS = [
    [-9, 5, 12, -6, 14, -3, 2, -12, 8, -5],
    [7, -13, 4, 11, -8, 6, -4, 10, -9, -3],
    [-5, 11, -12, 3, 7, -8, 13, -1, 4, -10],
];
/* What each run was made with, and what had changed for the odd one. */
const WITH = ['machine', 'material', 'room'];
const CHANGED = ['slower', 'new', 'warmer'];
const TOP = 60;
const LOW = 232;
const MID = (TOP + LOW) / 2;
const cx = (r: number) => 140 + r * 240;
const dx = (r: number, u: number) => cx(r) + (u - 4.5) * 20;

/** PV: does it work every time? From three traces to the cause of a drift. */
const Pv = () => {
    const { f, scene, play } = useFlow(5, 0.05);
    const [odd, setOdd] = useState(2);
    const mended = ramp(f, 4.6, 4.85);
    /* The odd run climbs, and stays inside the lines all the same. */
    const lift = (r: number, u: number) => (r === odd ? mix((u - 3) * -9, 0, mended) : 0);
    const spots = RUNS.map((run, r) => run.map((v, u) => v + lift(r, u)));
    const all = spots.flat();
    const middle = all.reduce((a, b) => a + b, 0) / 30;
    const spread = Math.sqrt(all.reduce((a, b) => a + (b - middle) ** 2, 0) / 29) / 10;

    const melt = ramp(f, 1.02, 1.3);
    const band = ramp(f, 2.05, 2.5);
    const fit = ramp(f, 3.05, 3.4);
    const caught = f >= 3.45 && mended < 0.5;
    const down = ramp(f, 4.05, 4.3);
    const line = 318 + odd * 32;
    const at = along(f, [
        [0.05, 30, 26], [0.9, 730, 26], [1.05, cx(0), 26], [1.4, cx(0), 26], [1.6, cx(1), 26], [1.85, cx(2), 26],
        [2.1, cx(0), 26], [2.8, cx(2), 26], [3.05, cx(0), 26], [3.3, cx(2), 26], [3.48, cx(odd), 26], [4.05, cx(odd), 26], [4.3, cx(odd) - 84, line - 8], [4.6, cx(odd) - 84, line - 8], [4.85, cx(odd), 26],
    ]);
    const say = f < 1 ? 'Made three times. Each run leaves its trace.'
        : f < 2 ? 'AI turns every peak into a result.'
        : f < 3 ? 'Then it asks how far apart they are.'
        : f < 3.45 ? 'All inside the lines. Is that enough?'
        : f < 4.02 ? 'No. One run is drifting.'
        : f < 4.6 ? 'So AI looks for what was different.' : 'Found early. AI shows where, people decide.';
    const steps: Step[] = [
        { name: 'Chromatogram', value: '3 runs' },
        { name: 'Assay', value: `${(100 - middle / 10).toFixed(1)}%` },
        { name: 'Variation', value: `± ${spread.toFixed(1)}`, bad: caught },
        { name: 'Trend', value: mended > 0.5 ? 'steady' : '1 drifts', bad: mended <= 0.5, at: 0.5 },
        { name: 'Cause', value: CHANGED[odd], at: 0.35 },
    ];
    const drift = (r: number) => { setOdd(r); play(5, 2); };

    return (
        <Reader say={say} name="PV: does it work every time?" hint="Touch a run to make it drift. Sample data." steps={steps} f={f} scene={scene} go={(i) => play(i + 1, i)} drawing={
            <svg viewBox="0 0 760 396" role="group" aria-label="Three traces become thirty results between two lines. The AI finds the run that drifts and traces it to what had changed. Sample data." className="w-full overflow-visible">
                <g opacity={melt}>
                    <rect x="10" y={TOP} width="740" height={LOW - TOP} fill="currentColor" opacity="0.06" />
                    <path d={`M10 ${TOP}H750M10 ${LOW}H750`} stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
                </g>
                {spots.map((run, r) => {
                    const off = r === odd;
                    const tone = off && caught ? HOT : off && mended >= 0.5 ? SKY : INK;
                    const dim = down > 0 && !off ? 0.4 : 1;
                    const drawn = ramp(f, 0.04 + r * 0.3, 0.32 + r * 0.3);
                    const high = Math.min(...run) - 9;
                    const low = Math.max(...run) + 9;
                    let trace = `M${cx(r) - 105} ${LOW}`;
                    for (let k = -100; k <= -105 + 210 * drawn; k += 5) trace += `L${cx(r) + k} ${(LOW - (LOW - MID) * (1 - melt) * (Math.exp(-((k / 17) ** 2) / 2) + 0.2 * Math.exp(-(((k + 62) / 9) ** 2) / 2)) - Math.sin(k) * 0.8).toFixed(1)}`;
                    return (
                        <g key={r} role="button" tabIndex={0} aria-label={`Make run ${r + 1} drift`} onClick={() => drift(r)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drift(r); } }} className="cursor-pointer outline-none focus-visible:[&>rect]:stroke-foreground">
                            <rect x={cx(r) - 116} y="10" width="232" height="380" rx="6" fill="transparent" />
                            <path d={trace} fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" opacity={drawn ? 0.9 * (1 - melt) : 0} />
                            <rect x={cx(r) - 105} y={mix(MID, MID + high, band)} width="210" height={(low - high) * band} rx="6" fill={tone} opacity={0.14 * dim} />
                            {run.map((v, u) => {
                                /* Every result starts at the top of its peak. */
                                const out = ramp(f, 1.05 + r * 0.2 + u * 0.02, 1.3 + r * 0.2 + u * 0.02);
                                return <circle key={u} cx={mix(cx(r), dx(r, u), out)} cy={mix(MID, MID + v, out)} r="8.5" fill={tone} stroke="#0a0a0c" strokeWidth="2" opacity={melt * dim} />;
                            })}
                            {fit > 0 && <path d={`M${dx(r, 0)} ${MID + lift(r, 0)}L${mix(dx(r, 0), dx(r, 9), fit)} ${mix(MID + lift(r, 0), MID + lift(r, 9), fit)}`} stroke={tone} strokeWidth="3" opacity={dim} />}
                            <text x={cx(r)} y="270" textAnchor="middle" className={WORD} opacity={drawn * dim * (off ? 1 : 0.8)}>Run {r + 1}</text>
                            <g opacity={ramp(f, 3.95, 4.1) * dim}>
                                {WITH.map((w, k) => {
                                    const it = off && k === odd && down > 0.85;
                                    return <text key={w} x={cx(r) - 40} y={318 + k * 32} className={WORD} style={{ fill: it ? (mended >= 0.5 ? SKY : HOT) : undefined }} opacity={it ? 1 : 0.6}>{it ? CHANGED[k] : w}</text>;
                                })}
                            </g>
                        </g>
                    );
                })}
                <Marker x={at.x} y={at.y} found={caught} shown={ramp(f, 0.02, 0.1)} />
            </svg>
        } />
    );
};

export default Pv;
