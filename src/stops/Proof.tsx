import type { ReactNode } from 'react';
import { ramp } from './method';

export interface Check { name: string; ask: string; sum: [string, string][]; ops: string[]; good: boolean; why: string; bad: string }

/** The sum in real numbers, term by term, and what hangs on it. */
export const Sum = ({ check, t }: { check: Check; t: number }) => {
    const last = check.sum.length - 1;
    return (
        <div>
            <p className="flex items-start justify-center gap-x-2.5 md:gap-x-5">
                {check.sum.map(([value, note], i) => {
                    const on = ramp(t, 0.25 + i * 0.16, 0.4 + i * 0.16);
                    return (
                        <span key={i} className="flex items-start gap-x-2.5 md:gap-x-5" style={{ opacity: on, transform: `translateY(${(1 - on) * 14}px)` }}>
                            {i > 0 && <span className="text-[1.3rem] leading-[1.1] text-muted-foreground md:text-[min(2.5rem,4.8vh)]">{check.ops[i - 1]}</span>}
                            <span>
                                <span className={`block whitespace-nowrap text-[1.45rem] font-medium leading-[1.1] tracking-[-0.04em] tabular-nums transition-colors duration-300 md:text-[min(2.6rem,5vh)] ${i === last && !check.good ? 'text-ember' : ''}`}>{value}</span>
                                <span className="mt-0.5 block max-w-[11ch] text-[0.82rem] leading-tight text-muted-foreground md:max-w-none md:text-base">{note}</span>
                            </span>
                        </span>
                    );
                })}
            </p>
            <p className="mx-auto mt-[1.4vh] flex min-h-[2.6em] max-w-[60ch] items-center justify-center text-balance text-base font-medium leading-snug md:min-h-[1.5em] md:text-xl" style={{ opacity: ramp(t, 0.8, 1) }}>{check.good ? check.why : check.bad}</p>
        </div>
    );
};

export const Tabs = ({ checks, scene, choose }: { checks: Check[]; scene: number; choose: (i: number) => void }) => (
    <div className="flex justify-center md:gap-3">
        {checks.map((c, i) => (
            <button key={c.name} type="button" aria-pressed={i === scene} onClick={() => choose(i)} className={`relative min-h-11 whitespace-nowrap px-[0.45rem] text-[0.86rem] font-medium transition-colors duration-300 md:px-4 md:text-lg ${c.good ? (i === scene ? '' : 'text-muted-foreground hover:text-foreground') : 'text-ember'}`}>
                {c.name}
                <span aria-hidden="true" className={`absolute inset-x-1.5 bottom-1 h-0.5 origin-left transition-transform duration-500 md:inset-x-4 ${c.good ? 'bg-foreground' : 'bg-ember'} ${i === scene ? 'scale-x-100' : 'scale-x-0'}`} />
            </button>
        ))}
    </div>
);

/** One drawing at a time, large, with its sum under it. */
export const Board = ({ say, drawing, checks, scene, t, choose, children }: { say: string; drawing: ReactNode; checks: Check[]; scene: number; t: number; choose: (i: number) => void; children: ReactNode }) => (
    <div className="mx-auto w-full max-w-6xl px-5 pt-[14vh] text-center md:pt-[max(11vh,98px)]">
        <p className="mx-auto flex min-h-[2.2em] max-w-[30ch] items-center justify-center text-balance text-[clamp(1.2rem,min(2.6vw,4.4vh),2.3rem)] font-medium leading-[1.08] tracking-[-0.035em] md:min-h-[1.2em] md:max-w-none">{say}</p>
        <div className="mx-auto mt-2 w-full md:mt-[1.4vh] md:max-w-[min(100%,88vh,calc((100vh-430px)*2))]">{drawing}</div>
        <div className={`transition-opacity duration-500 ${scene < 0 ? 'pointer-events-none opacity-0' : ''}`} style={{ visibility: scene < 0 ? 'hidden' : 'visible' }}>
            <div className="mt-[1vh]"><Sum check={checks[Math.max(0, scene)]} t={t} /></div>
            <div className="mt-[1vh]"><Tabs checks={checks} scene={scene} choose={choose} /></div>
            <div className="mt-[1vh] flex items-center justify-center gap-x-5">{children}</div>
        </div>
    </div>
);
