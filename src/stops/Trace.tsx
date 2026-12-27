import { ramp } from './method';
import { useScene } from './useScene';

/*
 * A number can be real, traced to its page, and still be the wrong number
 * for where it stands. The table and the report line are made up.
 */
const HOT = '#f07a35';
const SKY = '#38bdf8';
const INK = '#f4f4f6';
const COLS = [['r', 340], ['r²', 510], ['slope', 670]] as const;
const ROWS = [
    { name: 'Substance A', y: 112, cells: ['0.9997', '0.9994', '12.07'] },
    { name: 'Substance B', y: 166, cells: ['0.9985', '0.9970', '9.64'] },
];
const SLOT = { x: 510, y: 324 };
const BIG = 'fill-current text-[31px] md:text-[25px] font-medium tabular-nums';

interface Try { value: string; at: [number, number] | null; say: string; there: string; here: string; so: string }
const TRIES: Try[] = [
    { value: '0.9999', at: null, say: 'It looks perfect. Where did it come from?', there: 'No. It is on no page.', here: 'No.', so: 'Made up. A trace catches this one.' },
    { value: '0.9970', at: [1, 1], say: 'This one is real. So is it right?', there: 'Yes, in the table.', here: 'No. It is substance B’s.', so: 'A trace alone would have let it through.' },
    { value: '0.9997', at: [0, 0], say: 'Right substance this time.', there: 'Yes, in the right row.', here: 'No. That is r, not r².', so: 'One column off, and close enough to fool a reader.' },
    { value: '0.9994', at: [0, 1], say: 'Right source, and the right place.', there: 'Yes, in the table.', here: 'Yes. Substance A, r².', so: 'Only now does it stay.' },
];

/** Two questions for every value: was it there, and should it be here? */
const Trace = () => {
    const { p, scene, t, choose } = useScene(TRIES.length, 0.14);
    const it = TRIES[Math.max(0, scene)];
    const right = scene === TRIES.length - 1;
    const on = scene >= 0;
    const land = on ? ramp(t, 0, 0.14) : 0;
    const back = on ? ramp(t, 0.18, 0.42) : 0;
    const first = on ? ramp(t, 0.4, 0.5) : 0;
    const cross = on ? ramp(t, 0.55, 0.75) : 0;
    const second = on ? ramp(t, 0.75, 0.86) : 0;
    const from = it.at ? { x: COLS[it.at[1]][1] as number, y: ROWS[it.at[0]].y } : { x: 235, y: 222 };
    const thread = `M${SLOT.x} ${SLOT.y - 26}C${SLOT.x} 240 ${from.x} 268 ${from.x} ${from.y + (it.at ? 19 : 0)}`;
    const ink = right ? SKY : HOT;
    const answers = [{ ask: 'Was it there?', say: it.there, ok: !!it.at, o: first }, { ask: 'Should it be here?', say: it.here, ok: right, o: second }];

    return (
        <div className="mx-auto w-full max-w-6xl px-5 pt-[14vh] text-center md:pt-[max(11vh,98px)]">
            <p className="mx-auto flex min-h-[2.2em] max-w-[24ch] items-center justify-center text-balance text-[clamp(1.3rem,min(3vw,5vh),2.7rem)] font-medium leading-[1.08] tracking-[-0.035em] md:min-h-[1.2em] md:max-w-none">{on ? it.say : 'The report has a gap. Which number goes in?'}</p>
            <svg viewBox="0 0 760 380" role="img" aria-label={`A source table above, a report line below. ${on ? `${it.value}: was it there? ${it.there} Should it be here? ${it.here}` : ''}`} className="mx-auto mt-2 w-full overflow-visible md:mt-[1.4vh] md:max-w-[min(100%,88vh,calc((100vh-400px)*2))]" style={{ opacity: ramp(p, 0, 0.08) }}>
                <rect x="20" y="14" width="720" height="184" rx="6" fill="#121214" stroke="currentColor" strokeOpacity="0.3" />
                {/* Where the right one has to be: this row, this column. */}
                <rect x="34" y={ROWS[0].y - 24} width={692 * cross} height="48" rx="4" fill="currentColor" opacity="0.1" />
                <rect x={COLS[1][1] - 62} y="26" width="124" height={162 * cross} rx="4" fill="currentColor" opacity="0.1" />
                <text x="48" y="64" className={BIG} opacity="0.55">The source</text>
                {COLS.map(([name, x]) => <text key={name} x={x} y="64" textAnchor="middle" className={BIG} opacity="0.55">{name}</text>)}
                {ROWS.map((row, r) => (
                    <g key={row.name}>
                        <text x="48" y={row.y + 9} className={BIG}>{row.name}</text>
                        {row.cells.map((c, k) => <text key={c} x={COLS[k][1]} y={row.y + 9} textAnchor="middle" className={BIG}>{c}</text>)}
                        {it.at && it.at[0] === r && <rect x={from.x - 60} y={row.y - 21} width="120" height="42" rx="21" fill="none" stroke={ink} strokeWidth="3" opacity={first} />}
                    </g>
                ))}
                <rect x="20" y="282" width="720" height="84" rx="6" fill={INK} />
                <text x="48" y={SLOT.y + 9} className="text-[31px] font-medium md:text-[25px]" fill="#0a0a0c">Substance A has an r² of</text>
                <rect x={SLOT.x - 66} y={SLOT.y - 25} width="132" height="50" rx="25" fill={land > 0.9 && second > 0.5 ? ink : '#d9d9de'} stroke="#0a0a0c" strokeOpacity="0.35" strokeDasharray={land ? undefined : '5 6'} style={{ transition: 'fill 300ms' }} />
                <text x={SLOT.x} y={SLOT.y + 9 - (1 - land) * 34} textAnchor="middle" className="text-[31px] font-medium tabular-nums md:text-[25px]" fill="#0a0a0c" opacity={land}>{it.value}</text>
                <path key={scene} d={thread} pathLength={1} fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - back} opacity={back ? 1 : 0} />
                {!it.at && <text x={from.x - 16} y={from.y + 14} textAnchor="end" className={BIG} style={{ color: HOT }} opacity={first}>nothing there</text>}
            </svg>
            <div style={{ visibility: on ? undefined : 'hidden' }}>
                <dl className="mx-auto mt-[2vh] grid max-w-3xl gap-x-10 gap-y-2 text-left md:grid-cols-2">
                    {answers.map(({ ask, say, ok, o }) => (
                        <div key={ask} className="flex items-baseline justify-between gap-3 border-t border-foreground/25 pt-2 md:block">
                            <dt className="whitespace-nowrap text-[0.95rem] text-muted-foreground md:text-lg">{ask}</dt>
                            <dd className={`text-right text-[1.05rem] font-medium leading-tight tracking-[-0.02em] md:text-left md:text-[min(1.65rem,3.2vh)] ${ok ? '' : 'text-ember'}`} style={{ opacity: o }}>{say}</dd>
                        </div>
                    ))}
                </dl>
                <p className="mt-[1.8vh] min-h-[2.6em] text-balance text-base font-medium leading-snug md:min-h-[1.4em] md:text-xl" style={{ opacity: on ? ramp(t, 0.86, 1) : 0 }}>{it.so}</p>
                <div className="mt-[1vh] flex justify-center gap-1.5 md:gap-2.5">
                    {TRIES.map((v, i) => <button key={v.value} type="button" aria-pressed={i === scene} onClick={() => choose(i)} className={`min-h-11 rounded-full border px-3.5 font-medium tabular-nums transition-colors duration-200 md:px-6 md:text-lg ${i === scene ? 'border-foreground bg-foreground text-background' : 'border-foreground/25 hover:border-foreground'}`}>{v.value}</button>)}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">Sample data</p>
            </div>
        </div>
    );
};

export default Trace;
