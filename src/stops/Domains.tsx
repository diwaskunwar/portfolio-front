import { FIELDS } from '@/data/fields';

/*
 * One thin line crosses the page and becomes each field in turn: letters
 * being written, peaks being measured, a page of law, a steel frame. Every
 * piece starts and ends on the same floor, so the pieces join.
 */
const FLOOR = 95;
const PEAKS = [[78, 34, 7], [132, 76, 9], [178, 48, 8], [224, 20, 10]];
const trace = (from: number, to: number) => Array.from({ length: Math.round((to - from) / 2) + 1 }, (_, i) => { const x = from + i * 2; return `${i ? 'L' : 'M'}${x} ${(FLOOR - PEAKS.reduce((s, [at, tall, wide]) => s + tall * Math.exp(-(((x - at) / wide) ** 2) / 2), 0)).toFixed(1)}`; }).join('');

const DRAW = [
    {
        ink: '#38bdf8',
        line: 'M0 95H48C70 95 88 84 98 60C88 46 64 50 61 73C59 97 84 99 96 74L99 58C95 80 96 95 108 95C126 95 145 52 145 28C145 10 130 12 129 34L127 80C128 99 153 100 156 78C157 64 147 59 146 67C146 76 162 73 174 62C182 54 194 53 200 61C192 47 170 56 170 77C171 95 190 97 204 95H300',
        lit: 'M108 95C126 95 145 52 145 28C145 10 130 12 129 34L127 80C128 99 153 100 156 78',
        rest: ['M50 60H214', 'M50 27H214'],
    },
    { ink: '#f07a35', line: trace(0, 300), lit: trace(112, 152), rest: [] },
    {
        ink: '#a78bfa',
        line: 'M0 95H104V14H176L200 38V95H300',
        lit: 'M118 62H186',
        rest: ['M176 14V38H200', 'M118 34H160', 'M118 48H186', 'M118 76H168'],
    },
    {
        ink: '#a3e635',
        line: 'M0 95H52V48L150 16L248 48V95H300',
        lit: 'M52 48L150 16L248 48',
        rest: ['M52 48H248', 'M101 95V32', 'M199 95V32', 'M150 95V16', 'M52 48L101 32L101 48L150 16L199 48L199 32L248 48'],
    },
];

/** `--d` is how far the line has been drawn, 0 to 1, across all four. */
const Domains = () => (
    <ul className="grid grid-cols-2 gap-y-8 md:grid-cols-4">
            {FIELDS.map(({ name, what }, i) => {
                const { ink, line, lit, rest } = DRAW[i];
                const mine = `clamp(0, var(--d, 1) * 4 - ${i}, 1)`;
                const after = `clamp(0, (var(--d, 1) * 4 - ${i} - 0.75) * 4.2, 1)`;
                return (
                    <li key={name} className="text-center">
                        <svg viewBox="0 0 300 120" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round" className="block w-full overflow-visible">
                            <g stroke="currentColor" strokeWidth="1.3" style={{ opacity: `calc(${after} * 0.3)` }}>{rest.map((d) => <path key={d} d={d} />)}</g>
                            <path d={line} pathLength={1} stroke="currentColor" strokeWidth="2" strokeOpacity="0.85" strokeDasharray="1 1.01" style={{ strokeDashoffset: `calc(1 - ${mine})`, opacity: `calc(${mine} * 50)` }} />
                            {/* In from one side of the screen, out at the other. */}
                            {i === 0 && <path d="M-1500 95H0" stroke="currentColor" strokeWidth="2" strokeOpacity="0.85" className="hidden md:block" style={{ opacity: `calc(${mine} * 50)` }} />}
                            {i === 3 && <path d="M300 95H1800" pathLength={1} stroke="currentColor" strokeWidth="2" strokeOpacity="0.85" strokeDasharray="1 1.01" className="hidden md:block" style={{ strokeDashoffset: `calc(1 - ${after})`, opacity: `calc(${after} * 50)` }} />}
                            <path d={lit} stroke={ink} strokeWidth="2.6" style={{ opacity: after }} />
                            {/* Then something keeps running along it. */}
                            <path d={line} pathLength={1} stroke={ink} strokeWidth="2.8" strokeDasharray="0.13 2" className="line-pulse" style={{ opacity: after, animationDelay: `${i * 1.9}s` }} />
                        </svg>
                        <div className="px-3" style={{ opacity: after }}>
                            <h3 className="text-[1.1rem] font-medium tracking-[-0.025em] md:text-[1.35rem]">{name}</h3>
                            <p className="mx-auto mt-1 max-w-[24ch] text-balance text-[0.9rem] leading-snug text-muted-foreground md:text-base">{what}</p>
                        </div>
                    </li>
                );
            })}
    </ul>
);

export default Domains;
