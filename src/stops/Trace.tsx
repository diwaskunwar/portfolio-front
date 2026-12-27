import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useStop } from '@/flight/state';
import { Frame } from './parts';

/* Hermes at work on a pharmaceutical file: what goes in, who does what, what
   comes out. The shape of it only, with nothing from inside. */
interface Part { id: string; name: string; says: string; x: number; y: number }
const IN: Part[] = ['Scanned pages', 'Lab tables', 'Product data', 'Specifications'].map((name, i) => ({ id: `in${i}`, name, says: 'Raw product data, in whatever state it arrives.', x: 0, y: 14 + i * 24 }));
const MAIN: Part = { id: 'main', name: 'Hermes', says: 'The main agent plans the job, then hands each part to a sub-agent.', x: 38, y: 50 };
const SUBS: Part[] = ([
    ['Read', 'OCR turns scans into text a machine can use.'],
    ['Extract', 'Tables and values are pulled out, each with where it came from.'],
    ['Calculate', 'Real tools do the sums. The model never guesses a number.'],
    ['Check', 'Every figure is worked backwards to its source, so nothing is made up.'],
    ['Write', 'The document is written only from what passed the check.'],
] as const).map(([name, says], i) => ({ id: `s${i}`, name, says, x: 65, y: 10 + i * 20 }));
const OUT: Part[] = [
    { id: 'o0', name: 'Quality data', says: 'Traced back: extracted from the lab tables, then checked.', x: 100, y: 20 },
    { id: 'o1', name: 'Figures', says: 'Traced back: worked out by a tool, from the specification.', x: 100, y: 50 },
    { id: 'o2', name: 'Full dossier', says: 'Raw data in, a file fit for a regulator out. Every line can say where it came from.', x: 100, y: 80 },
];
const ALL = [...IN, MAIN, ...SUBS, ...OUT];
const LINKS: [string, string][] = [
    ...IN.map((p): [string, string] => [p.id, 'main']),
    ...SUBS.map((p): [string, string] => ['main', p.id]),
    ['s1', 'o0'], ['s3', 'o0'], ['s2', 'o1'], ['s3', 'o1'], ['s3', 'o2'], ['s4', 'o2'],
];
/* What stands behind each part of the result. */
const BEHIND: Record<string, string[]> = {
    o0: ['in0', 'in1', 'main', 's0', 's1', 's3'],
    o1: ['in2', 'in3', 'main', 's2', 's3'],
    o2: ['in0', 'in1', 'in2', 'in3', 'main', 's0', 's1', 's2', 's3', 's4'],
};
const ROUND = ['in0', 'main', 's0', 's1', 's2', 's3', 's4', 'o0', 'o1', 'o2'];

const Trace = () => {
    const { active } = useStop();
    const reduce = useReducedMotion();
    const [turn, setTurn] = useState(0);
    const [held, setHeld] = useState<string | null>(null);
    useEffect(() => {
        if (!active || held || reduce) return;
        const t = window.setInterval(() => setTurn((n) => (n + 1) % ROUND.length), 1900);
        return () => window.clearInterval(t);
    }, [active, held, reduce]);

    const now = held ?? ROUND[turn];
    const lit = useMemo(() => {
        if (now.startsWith('in')) return new Set([...IN.map((p) => p.id), 'main']);
        if (BEHIND[now]) return new Set([now, ...BEHIND[now]]);
        if (now === 'main') return new Set(['main', ...SUBS.map((s) => s.id)]);
        return new Set([now, 'main', ...LINKS.filter(([a]) => a === now).map(([, b]) => b)]);
    }, [now]);
    const place = (id: string) => ALL.find((p) => p.id === id)!;

    return (
        <Frame className="pt-[8vh]">
            <p className="mx-auto max-w-[26ch] text-balance text-[clamp(1.5rem,min(3.6vw,6vh),3.3rem)] font-medium leading-[1.04] tracking-[-0.04em]">Raw product data in.<br />A file fit for a regulator out.</p>
            <div className="relative mx-auto mt-6 h-[40svh] min-h-[15.5rem] max-w-5xl md:mt-8" onPointerLeave={() => setHeld(null)}>
                <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
                    {LINKS.map(([a, b]) => {
                        const p = place(a);
                        const q = place(b);
                        const x1 = p.x === 0 ? 10 : p.x;
                        const x2 = q.x === 100 ? 90 : q.x;
                        const d = `M${x1} ${p.y} C${(x1 + x2) / 2} ${p.y} ${(x1 + x2) / 2} ${q.y} ${x2} ${q.y}`;
                        const on = lit.has(a) && lit.has(b);
                        return (
                            <g key={a + b} fill="none" stroke="currentColor">
                                <path d={d} vectorEffect="non-scaling-stroke" strokeWidth="1.25" className={`transition-opacity duration-500 ${on ? 'opacity-60' : 'opacity-[0.14]'}`} />
                                {on && <path d={d} pathLength={100} vectorEffect="non-scaling-stroke" strokeWidth="2.5" className="signal" />}
                            </g>
                        );
                    })}
                </svg>
                {ALL.map((p) => {
                    const on = lit.has(p.id);
                    return (
                        <button key={p.id} type="button" aria-pressed={held === p.id} onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(p.id)} onFocus={() => setHeld(p.id)} onBlur={() => setHeld(null)} onClick={() => setHeld(p.id)}
                            style={{ left: `${p.x}%`, top: `${p.y}%`, transform: `translate(${p.x === 0 ? 0 : p.x === 100 ? -100 : -50}%, -50%)` }}
                            className={`absolute max-w-[25%] md:max-w-[27%] rounded-md px-1.5 py-2 text-[0.78rem] font-medium leading-[1.05] transition-colors duration-500 md:px-4 md:py-3 md:text-lg ${p.id === 'main' ? 'md:px-7 md:py-6 md:text-3xl md:tracking-[-0.03em]' : ''} ${on ? 'bg-foreground text-background' : 'bg-[#1a1a1d] text-foreground/70'}`}>
                            {p.name}
                        </button>
                    );
                })}
            </div>
            <p className="mx-auto mt-6 min-h-[2.8em] max-w-[46ch] text-balance text-lg leading-snug md:text-xl">{place(now).says}</p>
        </Frame>
    );
};

export default Trace;
