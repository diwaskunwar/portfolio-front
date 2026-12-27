import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { pilot, useStop } from '@/flight/state';
import { Button, Frame, Say } from './parts';

const Acts = ({ children }: { children: ReactNode }) => <div className="mt-9 flex flex-wrap items-center justify-center gap-3">{children}</div>;

/** School: a program that never ends, until it is told to. */
export const School = () => {
    const { active } = useStop();
    const reduce = useReducedMotion();
    const [rows, setRows] = useState(0);
    const [broken, setBroken] = useState(false);
    const running = active && !broken && !reduce;
    useEffect(() => {
        if (!running) return;
        const t = window.setInterval(() => setRows((r) => r + 1), 95);
        return () => window.clearInterval(t);
    }, [running]);
    return (
        <Frame>
            <div aria-hidden="true" className="h-[40svh] overflow-hidden font-mono text-[clamp(1.4rem,4.6vw,4rem)] font-medium leading-[1.18] tracking-[-0.03em]" style={{ maskImage: 'linear-gradient(transparent, #000 75%)' }}>
                <div className="flex h-full flex-col justify-end">
                    {Array.from({ length: 9 }, (_, i) => rows - 8 + i).map((r) => <p key={r} className="whitespace-nowrap">{broken && r === rows ? 'BREAK IN 20' : 'HELLO, WORLD'}</p>)}
                </div>
            </div>
            <Say className="mt-8">{broken ? 'You just did what I did for a whole term.' : 'The first program I ever wrote. It was more interesting than anything else on the timetable.'}</Say>
            <Acts>
                <Button onClick={() => { setBroken((b) => !b); setRows((r) => r + 1); }}>{broken ? 'RUN' : 'Press Break'}</Button>
            </Acts>
        </Frame>
    );
};

/** One year of the winter. */
export const Year = ({ year, children }: { year: string; children: string }) => (
    <Frame>
        <p className="text-[clamp(5.6rem,min(21vw,38vh),20rem)] font-medium leading-[0.86] tracking-[-0.07em]">{year}</p>
        <p className="mx-auto mt-6 max-w-[24ch] text-balance text-[clamp(1.35rem,2.6vw,2.3rem)] font-medium leading-tight tracking-[-0.025em]">{children}</p>
    </Frame>
);

/** One rung. */
export const Rung = ({ word, children }: { word: string; children: string }) => (
    <Frame>
        <p className="text-[clamp(3rem,min(11vw,19vh),10rem)] font-medium leading-[0.9] tracking-[-0.06em]">{word}</p>
        <Say className="mt-6">{children}</Say>
    </Frame>
);

/** The internship: it is dark, and the pointer is the torch. */
export const Torch = () => {
    const box = useRef<HTMLDivElement>(null);
    const { active } = useStop();
    const [lit, setLit] = useState(false);
    const mine = useRef(0);
    useEffect(() => {
        if (!active) return;
        let f = 0;
        const go = (t: number) => {
            f = requestAnimationFrame(go);
            if (t < mine.current || !box.current) return;
            box.current.style.setProperty('--x', `${50 + Math.sin(t / 1100) * 36}%`);
            box.current.style.setProperty('--y', `${50 + Math.sin(t / 700) * 26}%`);
        };
        f = requestAnimationFrame(go);
        return () => cancelAnimationFrame(f);
    }, [active]);
    const point = (e: PointerEvent) => {
        const el = box.current!;
        const b = el.getBoundingClientRect();
        mine.current = performance.now() + 2500;
        el.style.setProperty('--x', `${((e.clientX - b.left) / b.width) * 100}%`);
        el.style.setProperty('--y', `${((e.clientY - b.top) / b.height) * 100}%`);
    };
    const words = 'I built the pipelines that clean messy data, and the dashboards that people who never read a notebook could read.';
    const type = 'text-balance text-[clamp(1.8rem,5vw,4.6rem)] font-medium leading-[1.1] tracking-[-0.035em]';
    return (
        <Frame>
            <div ref={box} onPointerMove={point} onPointerDown={point} className="relative -mx-6 px-6 py-[7vh]">
                <p className={`${type} opacity-[0.07]`} aria-hidden="true">{words}</p>
                <p className={`${type} absolute inset-x-6 top-[7vh]`} style={lit ? undefined : ({ maskImage: 'radial-gradient(circle clamp(110px, 15vw, 230px) at var(--x, 50%) var(--y, 50%), #000 35%, transparent)' } as CSSProperties)}>{words}</p>
            </div>
            <Say>Python, Pandas, Scrapy, Selenium and FastAPI, in the final year of the degree.</Say>
            <Acts>
                <Button onClick={() => setLit((l) => !l)}>{lit ? 'Lights off' : 'Lights on'}</Button>
            </Acts>
        </Frame>
    );
};

/** One answer, and the question that goes back to what is behind it. */
export const Because = ({ children, last = false }: { children: string; last?: boolean }) => (
    <Frame>
        <p className="mx-auto max-w-[17ch] text-balance text-[clamp(2.3rem,6.4vw,6.2rem)] font-medium leading-[1.02] tracking-[-0.045em]">{children}</p>
        {last ? <Say className="mt-9">I built Hermes, agents that plan, split up the work, use tools, and can replay every decision. It is what keeps Dolpo’s numbers honest.</Say> : <Acts><Button onClick={() => pilot.on()}>Why?</Button></Acts>}
    </Frame>
);

/** Hulas: a big company in the dark, switched on one window at a time. */
export const Windows = () => {
    const [on, setOn] = useState<Set<number>>(() => new Set([57]));
    const wide = typeof window !== 'undefined' && window.innerWidth >= 768;
    const cols = wide ? 20 : 10;
    const all = cols * 7;
    const add = (i: number) => setOn((s) => (s.has(i) ? s : new Set(s).add(i)));
    const over = (e: PointerEvent) => {
        const el = document.elementFromPoint(e.clientX, e.clientY);
        const i = el instanceof HTMLElement ? el.dataset.w : undefined;
        if (i) add(+i);
    };
    return (
        <Frame>
            <div onPointerMove={over} onPointerDown={over} aria-hidden="true" className="mx-auto mt-[6vh] grid w-full max-w-[min(56rem,92vh)] touch-pan-y gap-[5px] md:gap-2" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
                {Array.from({ length: all }, (_, i) => <span key={i} data-w={i} className={`aspect-[4/5] rounded-[2px] ${on.has(i) ? 'bg-foreground duration-75' : 'bg-foreground/[0.08] duration-1000'} transition-colors`} />)}
            </div>
            <Say className="mt-6">{on.size >= all ? 'That is the plan.' : 'Finding where AI changes how a large company works, then building it: one team at a time, from first prototype to daily use.'}</Say>
            <Acts>
                <Button onClick={() => { const i = Array.from({ length: all }, (_, k) => k); i.forEach((k) => window.setTimeout(() => (on.size >= all ? setOn(new Set([57])) : add(k)), on.size >= all ? 0 : ((k % cols) + Math.floor(k / cols)) * 38)); }}>{on.size >= all ? 'Start over' : 'Switch them on'}</Button>
            </Acts>
        </Frame>
    );
};

/** A step of the work: what was done, and what it came to. */
export const Step = ({ big, children, more }: { big: string; children: string; more?: [string, string] }) => (
    <Frame>
        <div className={more ? 'grid gap-x-10 gap-y-9 sm:grid-cols-2' : ''}>
            {[[big, children], ...(more ? [more] : [])].map(([a, b]) => (
                <div key={a}>
                    <p className={`font-medium leading-[0.9] tracking-[-0.06em] ${more ? 'text-[clamp(4.6rem,min(15vw,26vh),14rem)]' : 'text-[clamp(5rem,min(20vw,34vh),18rem)]'}`}>{a}</p>
                    <p className="mx-auto mt-6 max-w-[25ch] text-balance text-[clamp(1.25rem,2.3vw,2.1rem)] font-medium leading-[1.16] tracking-[-0.025em]">{b}</p>
                </div>
            ))}
        </div>
    </Frame>
);
