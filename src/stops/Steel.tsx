import { useMemo, useState, type PointerEvent } from 'react';
import { Button, Frame, Say } from './parts';
import { useRun } from './useRun';

/* A pre-engineered steel building, in metres: along, across, up. */
const BAY = 7;
const SPAN = 24;
const EAVE = 7.5;
const RIDGE = 10.4;
type P3 = [number, number, number];
type P2 = [number, number];

/** Seen from a corner, from a little above the roof. */
const see = (along: number): ((p: P3) => P2) => {
    const eye: P3 = [-24, SPAN + 34, 19];
    const at: P3 = [along * 0.46, SPAN / 2, 3];
    const d = eye.map((v, i) => at[i] - v);
    const n = Math.hypot(...d);
    const f = d.map((v) => v / n);
    const flat = Math.hypot(f[0], f[1]);
    const r = [-f[1] / flat, f[0] / flat];
    const u = [-r[1] * f[2], r[0] * f[2], r[1] * f[0] - r[0] * f[1]];
    return (p) => {
        const q = p.map((v, i) => v - eye[i]);
        const z = q[0] * f[0] + q[1] * f[1] + q[2] * f[2];
        return [(q[0] * r[0] + q[1] * r[1]) / z, (-Math.sign(u[2]) * (q[0] * u[0] + q[1] * u[1] + q[2] * u[2])) / z];
    };
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => 1 - (1 - clamp(v)) ** 3;
/** Height of the roof over a point across. */
const roof = (s: number) => EAVE + (RIDGE - EAVE) * (1 - Math.abs(s - SPAN / 2) / (SPAN / 2));

const useBuilding = (bays: number) => useMemo(() => {
    const long = bays * BAY;
    const eye = see(long);
    const ends = [0, long].flatMap((l) => [[l, 0, 0], [l, SPAN, 0], [l, 0, EAVE], [l, SPAN, EAVE], [l, SPAN / 2, RIDGE]] as P3[]).map(eye);
    const xs = ends.map((p) => p[0]);
    const ys = ends.map((p) => p[1]);
    const k = 980 / (Math.max(...xs) - Math.min(...xs));
    const put = (p: P3): P2 => { const [x, y] = eye(p); return [10 + (x - Math.min(...xs)) * k, 14 + (y - Math.min(...ys)) * k]; };
    const path = (points: P3[], close = true) => `M${points.map((p) => put(p).map((v) => v.toFixed(1)).join(' ')).join('L')}${close ? 'Z' : ''}`;
    return { long, path, high: 30 + (Math.max(...ys) - Math.min(...ys)) * k };
}, [bays]);

/**
 * Hulas: a steel building goes up frame by frame as the reader scrolls, and
 * then it is switched on, one bay at a time.
 */
const Steel = () => {
    const [bays] = useState(() => (window.innerWidth >= 768 ? 8 : 5));
    const { long, path, high } = useBuilding(bays);
    const [p, again] = useRun(3.4);
    const [on, setOn] = useState<Set<number>>(() => new Set([1]));
    const full = on.size >= bays;
    /* Each frame and each bay has its own part of the scroll. */
    const up = p * 1.35 * (bays + 1.6) + 1;
    const frame = (i: number) => clamp(up - i);
    const bay = (i: number) => clamp(up - i - 1.6);
    const add = (i: number) => setOn((s) => (s.has(i) ? s : new Set(s).add(i)));
    const over = (e: PointerEvent) => {
        const i = document.elementFromPoint(e.clientX, e.clientY)?.getAttribute('data-bay');
        if (i) add(+i);
    };
    const press = () => {
        if (full) { setOn(new Set([1])); return; }
        const slow = p < 0.7;
        if (slow) again();
        for (let i = 0; i < bays; i++) window.setTimeout(() => add(i), slow ? 0 : i * 150);
    };

    /* One frame: columns that widen to the eave, rafters that thin to the ridge. */
    const portal = (l: number, q: number) => {
        const h = EAVE * ease(q * 2);
        const wide = 0.45 + 0.75 * ease(q * 2);
        const drop = 5 * (1 - ease(q * 2 - 1));
        const mid = SPAN / 2;
        return {
            columns: [
                path([[l, 0, 0], [l, 0, h], [l, wide, h], [l, 0.45, 0]]),
                path([[l, SPAN, 0], [l, SPAN, h], [l, SPAN - wide, h], [l, SPAN - 0.45, 0]]),
            ].join(''),
            rafter: q > 0.5 ? path([[l, 0, EAVE + drop], [l, mid, RIDGE + drop], [l, SPAN, EAVE + drop], [l, SPAN - 1.2, EAVE - 1.15 + drop], [l, mid, RIDGE - 0.6 + drop], [l, 1.2, EAVE - 1.15 + drop]]) : '',
            seen: clamp((q - 0.5) * 5),
        };
    };

    const parts = [];
    for (let i = bays; i >= 0; i--) {
        const a = i * BAY;
        const q = bay(i);
        if (i < bays && q > 0) {
            const b = a + BAY;
            const to = a + BAY * ease(q);
            const lit = on.has(i) && q === 1;
            const cross = [4, 8, 12, 16, 20].map((s) => path([[a, s, roof(s)], [to, s, roof(s)]], false));
            const side = [0, 2.5, 5, EAVE].map((z) => path([[a, SPAN, z], [to, SPAN, z]], false));
            const back = [2.5, 5, EAVE].map((z) => path([[a, 0, z], [to, 0, z]], false));
            const sheet = (s0: number, s1: number) => path([[a, s0, roof(s0)], [b, s0, roof(s0)], [b, s1, roof(s1)], [a, s1, roof(s1)]]);
            const ribs = [1, 2, 3, 4, 5, 6].map((r) => a + r).map((l) => path([[l, SPAN / 2, RIDGE], [l, SPAN, EAVE], [l, SPAN, 0]], false)).join('');
            const fade = { transition: 'opacity 420ms ease', opacity: lit ? 1 : 0 };
            parts.push(
                <g key={`b${i}`}>
                    <g style={fade}>
                        <path d={path([[a, 0, 0], [b, 0, 0], [b, SPAN, 0], [a, SPAN, 0]])} fill="#2c2c31" />
                        <path d={path([[a, 0, 0], [b, 0, 0], [b, 0, EAVE], [a, 0, EAVE]])} fill="#55555d" />
                    </g>
                    <path d={back.join('')} stroke="#4c4c54" strokeWidth={1.3} />
                    <g style={fade}><path d={sheet(0, SPAN / 2)} fill="#77777f" /></g>
                    <path d={cross.join('') + side.join('')} stroke="#85858e" strokeWidth={1.5} />
                    {(i === 0 || i === bays - 1) && q === 1 && <path d={path([[a, SPAN, 0], [b, SPAN, EAVE]], false) + path([[b, SPAN, 0], [a, SPAN, EAVE]], false) + path([[a, SPAN / 2, RIDGE], [b, SPAN, EAVE]], false) + path([[b, SPAN / 2, RIDGE], [a, SPAN, EAVE]], false)} stroke="#f07a35" strokeWidth={1.6} />}
                    <g style={fade}>
                        <path d={sheet(SPAN / 2, SPAN)} fill="#c3c3ca" />
                        <path d={path([[a, SPAN, 0], [b, SPAN, 0], [b, SPAN, EAVE], [a, SPAN, EAVE]])} fill="#f4f4f6" />
                        <path d={ribs} stroke="#0a0a0c" strokeOpacity={0.16} strokeWidth={1.2} />
                        <path d={path([[a + 0.9, SPAN, 4.7], [b - 0.9, SPAN, 4.7], [b - 0.9, SPAN, 6.2], [a + 0.9, SPAN, 6.2]])} fill="#0a0a0c" />
                    </g>
                    {q === 1 && <path data-bay={i} d={sheet(SPAN / 2, SPAN) + path([[a, SPAN, 0], [b, SPAN, 0], [b, SPAN, EAVE], [a, SPAN, EAVE]])} fill="transparent" stroke="none" />}
                </g>,
            );
        }
        const f = frame(i);
        if (f > 0) {
            const { columns, rafter, seen } = portal(a, f);
            /* Nearer steel is brighter. */
            const tone = `hsl(240 5% ${Math.round(92 - (i / bays) * 40)}%)`;
            parts.push(<g key={`f${i}`} fill={tone} pointerEvents="none"><path d={columns} />{rafter && <path d={rafter} opacity={seen} />}</g>);
        }
    }
    const feet = Array.from({ length: bays + 1 }, (_, i) => path([[i * BAY, 0, 0], [i * BAY, SPAN, 0]], false)).join('');

    return (
        <Frame>
            <svg onPointerMove={over} onPointerDown={over} viewBox={`0 0 1000 ${high.toFixed(0)}`} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mx-auto mt-[4vh] block max-h-[43svh] w-full max-w-5xl touch-pan-y overflow-visible">
                <path d={path([[0, 0, 0], [long, 0, 0], [long, SPAN, 0], [0, SPAN, 0]])} fill="#111114" stroke="#4c4c54" strokeWidth={1.3} />
                <path d={feet} stroke="#2b2b30" strokeWidth={1.2} />
                {parts}
            </svg>
            <Say className="mt-6 min-h-[6.2rem] sm:min-h-[3.5rem]">{full ? 'That is the plan.' : 'Finding where AI changes how a large company works, then building it: one team at a time, from first prototype to daily use.'}</Say>
            <div className="mt-5 flex justify-center"><Button onClick={press}>{full ? 'Start over' : 'Switch it on'}</Button></div>
        </Frame>
    );
};

export default Steel;
