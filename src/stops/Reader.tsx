import type { ReactNode } from 'react';

/*
 * Shared by the two graphs an AI reads: the measuring (AMV) and the making
 * (PV). The graphs, the numbers and the causes are all made up.
 */
export const HOT = '#f07a35';
export const SKY = '#38bdf8';
export const INK = '#f4f4f6';
export const WORD = 'fill-current text-[30px] font-medium tabular-nums md:text-[20px]';

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The AI, as a small marker that goes where it is looking. */
export const Marker = ({ x, y, found, shown }: { x: number; y: number; found: boolean; shown: number }) => (
    <g opacity={shown} style={{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` }}>
        <rect x="-31" y="-19" width="62" height="38" rx="19" fill={found ? HOT : INK} stroke="#0a0a0c" strokeWidth="3" style={{ transition: 'fill 250ms' }} />
        <text y="8" textAnchor="middle" fill="#0a0a0c" className="text-[23px] font-semibold">AI</text>
    </g>
);

/** Where the marker is: a list of moments, each with a place. */
export const along = (f: number, path: [number, number, number][]) => {
    const i = path.findIndex(([at]) => at > f);
    if (i === 0) return { x: path[0][1], y: path[0][2] };
    if (i < 0) return { x: path[path.length - 1][1], y: path[path.length - 1][2] };
    const [a, x0, y0] = path[i - 1];
    const [b, x1, y1] = path[i];
    const t = (f - a) / (b - a);
    const s = t * t * (3 - 2 * t);
    return { x: mix(x0, x1, s), y: mix(y0, y1, s) };
};

export interface Step { name: string; value: string; bad?: boolean; /** How far into its step the value shows. */ at?: number }

/** The steps in order, each with the value it left behind. */
const Timeline = ({ steps, f, scene, go }: { steps: Step[]; f: number; scene: number; go: (i: number) => void }) => (
    <div className="mx-auto mt-[2vh] max-w-4xl">
        <div className="relative grid grid-cols-5">
            <span aria-hidden="true" className="absolute left-[10%] right-[10%] top-[9px] h-px bg-foreground/25" />
            <span aria-hidden="true" className="absolute left-[10%] top-[8px] h-[3px] w-[80%] origin-left bg-foreground" style={{ transform: `scaleX(${Math.min(1, Math.max(0, (f - 1) / 4))})` }} />
            {steps.map(({ name, value, bad, at = 0.75 }, i) => {
                const done = f >= i + at;
                return (
                    <button key={name} type="button" aria-label={`${name}${done ? `: ${value}` : ''}`} aria-current={i === scene ? 'step' : undefined} onClick={() => go(i)} className="relative flex min-h-12 flex-col items-center">
                        <span className={`mt-[3px] h-[13px] w-[13px] rounded-full border-2 transition-colors duration-300 ${done ? (bad ? 'border-ember bg-ember' : 'border-foreground bg-foreground') : 'border-foreground/50 bg-background'}`} />
                        <span className={`mt-1.5 whitespace-nowrap text-[0.95rem] font-medium leading-tight tabular-nums transition-opacity duration-300 md:text-xl ${done ? '' : 'opacity-0'} ${bad ? 'text-ember' : ''}`}>{value}</span>
                        <span className={`hidden whitespace-nowrap text-base transition-colors duration-300 md:block ${i === scene ? 'text-foreground' : 'text-muted-foreground'}`}>{name}</span>
                    </button>
                );
            })}
        </div>
        <p aria-hidden="true" className="mt-1 text-base font-medium md:hidden">{steps[scene].name}</p>
    </div>
);

/** What is happening, the graph, and the values it leaves on the way. */
export const Reader = ({ say, name, hint, drawing, ...line }: { say: string; name: string; hint: string; drawing: ReactNode; steps: Step[]; f: number; scene: number; go: (i: number) => void }) => (
    <div className="mx-auto w-full max-w-6xl px-5 pt-[13vh] text-center md:pt-[max(9vh,66px)]">
        <p className="mx-auto flex min-h-[2.2em] max-w-[26ch] items-center justify-center text-balance text-[clamp(1.4rem,min(3vw,5vh),2.7rem)] font-medium leading-[1.08] tracking-[-0.035em] md:min-h-[1.2em] md:max-w-none">{say}</p>
        <div className="mx-auto mt-[2vh] w-full md:max-w-[min(100%,calc((100vh-350px)*1.9))]">{drawing}</div>
        <Timeline {...line} />
        <p className="mt-[1.6vh] text-base text-muted-foreground"><span className="font-medium text-foreground">{name}</span> <span className="block sm:inline">{hint}</span></p>
    </div>
);
