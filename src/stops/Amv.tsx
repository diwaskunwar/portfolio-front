import { useState } from 'react';
import { along, HOT, INK, Marker, mix, Reader, SKY, WORD, type Step } from './Reader';
import { useFlow } from './useFlow';
import { ramp } from './useScene';

/* Made-up areas, the same with two digits swapped, and one solution read
   again and again through a day. */
const TRUE = [21, 43, 62, 85, 104];
const SWAPPED = [12, 34, 26, 58, 140];
const LATER = [85, 84, 85, 84, 84];
const HOURS = ['fresh', '6 h', '12 h', '18 h', '24 h'];
const BASE = 262;
const px = (i: number) => 92 + i * 144;
const py = (v: number) => BASE - v * 1.5;
const bell = (d: number) => Math.exp(-((d / 18.6) ** 2) / 2);
/** How closely five values follow a line, from 0 to 1. */
const follows = (v: number[]) => {
    const m = v.reduce((a, b) => a + b, 0) / 5;
    const up = v.reduce((a, b, i) => a + (i - 2) * (b - m), 0);
    return up / Math.sqrt(10 * v.reduce((a, b) => a + (b - m) ** 2, 0));
};
const peak = (x: number, tall: number) => {
    let d = `M${x - 62} ${BASE}`;
    for (let k = -20; k <= 20; k++) d += `L${(x + k * 3.1).toFixed(1)} ${(BASE - tall * bell(k * 3.1)).toFixed(1)}`;
    return `${d}Z`;
};

/** AMV: is the measuring right? One trace, followed from peak to proof. */
const Amv = () => {
    const { f, scene, play } = useFlow(5, 0.05);
    const [bad, setBad] = useState(3);
    const mended = ramp(f, 3.55, 3.75);
    const day = ramp(f, 4, 4.3);
    const values = TRUE.map((v, i) => mix(i === bad ? mix(SWAPPED[i], v, mended) : v, LATER[i], day));
    const drawn = 20 + 720 * Math.min(1, f / 0.92);
    const height = (x: number) => values.reduce((sum, v, i) => sum + v * 1.5 * bell(x - px(i)), 0);
    let trace = `M20 ${BASE}`;
    for (let x = 24; x <= drawn; x += 4) trace += `L${x} ${(BASE - height(x) - Math.sin(x * 1.7) * 0.8).toFixed(1)}`;

    const ruled = ramp(f, 2.05, 2.5);
    const flat = (i: number) => py(mix(63 + 20.8 * (i - 2), 84.4, day));
    const caught = f >= 2.62 && mended < 0.5;
    const pages = ramp(f, 2.95, 3.12) * (1 - ramp(f, 3.95, 4.1));
    const down = ramp(f, 3.12, 3.35);
    const r = follows(TRUE.map((v, i) => (i === bad ? mix(SWAPPED[i], v, mended) : v)));
    const top = (i: number) => py(values[i]) - 64;
    const at = f < 0.95 ? { x: drawn, y: BASE - height(drawn) - 30 } : along(f, [
        [0.95, 740, BASE - 30], [1.12, px(0), top(0)], [1.3, px(1), top(1)], [1.48, px(2), top(2)], [1.66, px(3), top(3)], [1.84, px(4), top(4)],
        [2.1, px(0), top(0)], [2.5, px(4), top(4)], [2.65, px(bad), top(bad)], [3.1, px(bad), top(bad)], [3.35, px(bad), 300], [3.55, px(bad), 300], [3.75, px(bad), top(bad)],
        [4.1, px(0), top(0)], [4.8, px(4), top(4)],
    ]);
    const say = f < 1 ? 'Every sample leaves a peak.'
        : f < 2 ? 'AI measures the area under each one.'
        : f < 2.62 ? 'In order, they should make a line.'
        : f < 3.1 ? 'One does not fit.'
        : f < 3.55 ? 'So AI traces it back to its page.'
        : f < 4.02 ? 'Two digits had swapped. Now they agree.'
        : f < 4.8 ? 'Same solution, hours later. Still the same?' : 'It holds. This measuring can be trusted.';
    const steps: Step[] = [
        { name: 'Chromatogram', value: '5 peaks' },
        { name: 'Peak areas', value: `${TRUE[0]} to ${TRUE[4]}` },
        { name: 'Linearity', value: mended > 0.5 ? 'all fit' : '1 off', bad: mended <= 0.5 },
        { name: 'Correlation', value: r.toFixed(4), bad: mended <= 0.5, at: 0.1 },
        { name: 'Solution stability', value: '24 h' },
    ];
    if (bad === 0) steps[1].value = `${mended > 0.5 ? TRUE[0] : SWAPPED[0]} to ${TRUE[4]}`;
    if (bad === 4) steps[1].value = `${TRUE[0]} to ${mended > 0.5 ? TRUE[4] : SWAPPED[4]}`;
    const spoil = (i: number) => { setBad(i); play(4, 2); };

    return (
        <Reader say={say} name="AMV: is the measuring right?" hint="Touch a peak to spoil it. Sample data." steps={steps} f={f} scene={scene} go={(i) => play(i + 1, i)} drawing={
            <svg viewBox="0 0 760 396" role="group" aria-label="A chromatogram whose peak areas become a line, a correlation and a day of stability. The AI finds the peak that does not fit and traces it to its page. Sample data." className="w-full overflow-visible">
                <path d={`M20 ${BASE}H740`} stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
                <path d={trace} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" opacity="0.85" />
                <path d={`M${px(0) - 40} ${flat(-0.28)}L${mix(px(0) - 40, px(4) + 40, ruled)} ${mix(flat(-0.28), flat(4.28), ruled)}`} stroke={mended > 0.5 ? SKY : 'currentColor'} strokeWidth="2.6" opacity={ruled ? 0.9 : 0} />
                {values.map((v, i) => {
                    const off = i === bad;
                    const tone = off && caught ? HOT : off && mended > 0.5 && day < 0.5 ? SKY : INK;
                    const area = ramp(f, 1.02 + i * 0.18, 1.16 + i * 0.18);
                    const lit = off && down > 0.8;
                    return (
                        <g key={i} role="button" tabIndex={0} aria-label={`Spoil peak ${i + 1}`} onClick={() => spoil(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); spoil(i); } }} className="cursor-pointer outline-none focus-visible:[&>rect]:stroke-foreground">
                            <rect x={px(i) - 66} y="10" width="132" height="380" rx="6" fill="transparent" />
                            <path d={peak(px(i), v * 1.5)} fill={tone} fillOpacity={0.22 * area} stroke={tone} strokeWidth="2" strokeOpacity={off && tone !== INK ? 1 : 0} />
                            <circle cx={px(i)} cy={py(v)} r="8" fill={tone} stroke="#0a0a0c" strokeWidth="2.5" opacity={ramp(f, 2, 2.12)} />
                            <text x={px(i)} y={py(v) - 17} textAnchor="middle" className={WORD} style={{ fill: tone }} opacity={area}>{Math.round(v)}</text>
                            {/* The page it was read from. */}
                            <g opacity={pages * (off ? 1 : 0.5)}>
                                <path d={`M${px(i) - 44} 300H${px(i) + 28}L${px(i) + 44} 316V388H${px(i) - 44}Z`} fill={lit ? INK : '#121214'} stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
                                <text x={px(i)} y="364" textAnchor="middle" className={WORD} style={{ fill: lit ? '#0a0a0c' : undefined }}>{TRUE[i]}</text>
                            </g>
                            <text x={px(i)} y="304" textAnchor="middle" className={WORD} opacity={ramp(f, 4.1 + i * 0.12, 4.22 + i * 0.12) * 0.8}>{HOURS[i]}</text>
                        </g>
                    );
                })}
                <path d={`M${px(bad)} ${py(values[bad])}V${mix(py(values[bad]), 300, down)}`} stroke={mended > 0.5 ? SKY : HOT} strokeWidth="3" opacity={down ? 1 - day : 0} />
                <Marker x={at.x} y={at.y} found={caught} shown={ramp(f, 0.02, 0.1)} />
            </svg>
        } />
    );
};

export default Amv;
