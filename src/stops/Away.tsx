import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, m, useMotionValueEvent } from 'framer-motion';
import { INTERESTS } from '@/data/interests';
import { EASE, useStop } from '@/flight/state';
import { Frame } from './parts';

const W = 1000;
const H = 250;
const line = (n: number, f: (t: number) => [number, number]) => `M${Array.from({ length: n + 1 }, (_, i) => f(i / n).map((v) => v.toFixed(1)).join(' ')).join('L')}`;

/** Runs `draw` on every frame while the reader is here. */
const useFrames = (draw: (seconds: number, dt: number) => void) => {
    const { active } = useStop();
    const now = useRef(draw);
    now.current = draw;
    useEffect(() => {
        now.current(0, 0);
        if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        let f = 0;
        let first = 0;
        let last = 0;
        const go = (t: number) => {
            f = requestAnimationFrame(go);
            first ||= t;
            now.current((t - first) / 1000, Math.min(0.05, (t - (last || t)) / 1000));
            last = t;
        };
        f = requestAnimationFrame(go);
        return () => cancelAnimationFrame(f);
    }, [active]);
};

/** Twenty two agents who all want the same thing, and nobody in charge. */
const Football = () => {
    const dots = useRef<(SVGCircleElement | null)[]>([]);
    const ball = useRef<SVGCircleElement>(null);
    const men = useRef(Array.from({ length: 22 }, (_, i) => {
        const side = i < 11 ? 0 : 1;
        const k = i % 11;
        const home = k === 0 ? [40, H / 2] : [150 + Math.floor((k - 1) / 4) * 200 + (k > 8 ? 30 : 0), k > 8 ? (k - 8) * 84 : 34 + ((k - 1) % 4) * 60];
        const x = side ? W - home[0] : home[0];
        return { hx: x, hy: home[1], x, y: home[1] };
    }));
    useFrames((t, dt) => {
        const bx = W / 2 + Math.sin(t * 0.72) * 330 + Math.sin(t * 1.9) * 70;
        const by = H / 2 + Math.sin(t * 1.13 + 1) * 84;
        ball.current?.setAttribute('cx', bx.toFixed(1));
        ball.current?.setAttribute('cy', by.toFixed(1));
        men.current.forEach((p, i) => {
            const far = Math.hypot(bx - p.hx, by - p.hy);
            const pull = i % 11 === 0 ? 0.03 : Math.max(0.1, 0.62 - far / 620);
            const e = 1 - Math.exp(-dt * 2.4);
            p.x += (p.hx + (bx - p.hx) * pull - p.x) * e;
            p.y += (p.hy + (by - p.hy) * pull - p.y) * e;
            dots.current[i]?.setAttribute('cx', p.x.toFixed(1));
            dots.current[i]?.setAttribute('cy', p.y.toFixed(1));
        });
    });
    return (
        <>
            <path d={`M2 2H${W - 2}V${H - 2}H2ZM${W / 2} 2V${H - 2}M2 62H112V${H - 62}H2M${W - 2} 62H${W - 112}V${H - 62}H${W - 2}`} strokeOpacity={0.28} />
            <circle cx={W / 2} cy={H / 2} r={44} strokeOpacity={0.28} />
            {men.current.map((p, i) => <circle key={i} ref={(el) => { dots.current[i] = el; }} cx={p.x} cy={p.y} r={9} strokeWidth={2.5} fill={i < 11 ? 'currentColor' : '#0a0a0c'} />)}
            <circle ref={ball} r={6.5} fill="#f07a35" stroke="none" />
        </>
    );
};

const PEAKS: [number, number][] = [[0, 232], [90, 190], [150, 206], [260, 112], [318, 146], [400, 66], [452, 104], [560, 14], [640, 92], [700, 70], [806, 164], [880, 140], [1000, 226]];

/** The best place so far is right there. He keeps walking. */
const Travelling = () => {
    const path = useRef<SVGPathElement>(null);
    const walked = useRef<SVGPathElement>(null);
    const me = useRef<SVGCircleElement>(null);
    useFrames((t) => {
        const el = path.current;
        if (!el) return;
        const g = ((t * 0.1 + 0.34) % 1);
        const p = el.getPointAtLength(el.getTotalLength() * g);
        me.current?.setAttribute('cx', p.x.toFixed(1));
        me.current?.setAttribute('cy', p.y.toFixed(1));
        walked.current?.setAttribute('stroke-dashoffset', (1 - g).toFixed(4));
    });
    const d = `M${PEAKS.map((p) => p.join(' ')).join('L')}`;
    return (
        <>
            <path ref={path} d={d} strokeOpacity={0.3} />
            <path ref={walked} d={d} pathLength={1} strokeDasharray="1 1" strokeWidth={3} />
            <circle ref={me} r={8} fill="#f07a35" stroke="none" />
        </>
    );
};

/** Nothing left to learn after the first hour, and he stays for all three. */
const Movies = () => {
    const seen = useRef<SVGPathElement>(null);
    const head = useRef<SVGPathElement>(null);
    const loss = (t: number) => 26 + 150 * (1 - Math.exp(-t * 8)) + Math.sin(t * 61) * 5 * Math.exp(-t * 2) + Math.sin(t * 23) * 3;
    const d = line(200, (t) => [t * W, loss(t)]);
    useFrames((t) => {
        const g = (t * 0.13 + 0.3) % 1;
        seen.current?.setAttribute('stroke-dashoffset', (1 - g).toFixed(4));
        head.current?.setAttribute('d', `M${(g * W).toFixed(1)} 8V206`);
    });
    return (
        <>
            <path d={`M0 206H${W}`} strokeOpacity={0.28} />
            <path d={d} strokeOpacity={0.28} />
            <path d={d} strokeWidth={3} pathLength={1} strokeDasharray="1 1" ref={seen} />
            <path ref={head} stroke="#f07a35" />
            {['0 h', '1 h', '2 h', '3 h'].map((h, i) => <text key={h} x={(i / 3) * W} y={242} textAnchor={i === 0 ? 'start' : i === 3 ? 'end' : 'middle'} className="fill-current text-[30px] font-medium md:text-[20px]" fillOpacity={0.7} stroke="none">{h}</text>)}
        </>
    );
};

const noise = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
const TRACKS = Array.from({ length: 40 }, (_, i): [number, number] => [12 + (i / 39) * (W - 24), 170 - (i / 39) * 90 + noise(i + 3) * 72]);

/** Forty tracks, and a curve that has learned every one of them by heart. */
const Music = () => {
    const curve = useRef<SVGPathElement>(null);
    useFrames((t) => curve.current?.setAttribute('stroke-dashoffset', Math.max(0, 1 - t / 2.6 - (t === 0 ? 1 : 0)).toFixed(4)));
    const d = TRACKS.reduce((s, [x, y], i) => {
        if (!i) return `M${x} ${y}`;
        const [a, b] = TRACKS[i - 1];
        const c = (a + x) / 2;
        return `${s}C${c.toFixed(1)} ${b.toFixed(1)} ${c.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }, '');
    return (
        <>
            <path d="M12 170L988 80" strokeDasharray="8 10" strokeOpacity={0.4} />
            <path ref={curve} d={d} pathLength={1} strokeDasharray="1 1" stroke="#f07a35" strokeWidth={2.5} />
            {TRACKS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="currentColor" stroke="none" />)}
        </>
    );
};

const LIKELY = [0.6, 1.5, 0.9, 2.1, 1.2, 3, 1.8, 0.4, 2.4, 1.1, 1.6, 0.7];

/** The next word, as the cup cools: anything at first, then always the same. */
const Tea = () => {
    const bars = useRef<(SVGRectElement | null)[]>([]);
    const label = useRef<SVGTextElement>(null);
    useFrames((t) => {
        const heat = Math.max(0.05, 3 * Math.exp(-((t % 9) + 0.4) * 0.62));
        const w = LIKELY.map((v) => Math.exp((v - 3) / heat));
        const all = w.reduce((a, b) => a + b, 0);
        w.forEach((v, i) => {
            const h = 4 + (v / all) * 196;
            bars.current[i]?.setAttribute('y', (206 - h).toFixed(1));
            bars.current[i]?.setAttribute('height', h.toFixed(1));
        });
        if (label.current) label.current.textContent = `temperature ${heat.toFixed(1)}`;
    });
    return (
        <>
            <path d={`M0 206H${W}`} strokeOpacity={0.28} />
            {LIKELY.map((v, i) => <rect key={i} ref={(el) => { bars.current[i] = el; }} x={8 + i * 83} width={71} y={190} height={16} fill={v === 3 ? '#f07a35' : 'currentColor'} stroke="none" />)}
            <text ref={label} x={W / 2} y={244} textAnchor="middle" className="fill-current text-[30px] font-medium tabular-nums md:text-[20px]" fillOpacity={0.7} stroke="none" />
        </>
    );
};

const night = (t: number) => 0.5 - 0.5 * Math.cos(t * Math.PI * 2 * 4) * (1 - 0.35 * t) - 0.16 * Math.sin(t * Math.PI);

/** A night's sleep, then the same night kept in fewer and fewer levels. */
const Sleep = () => {
    const steps = useRef<SVGPathElement>(null);
    const label = useRef<SVGTextElement>(null);
    const y = (v: number) => 16 + v * 180;
    useFrames((t) => {
        const hours = 8 - Math.min(4, Math.floor((t % 7) / 1.1));
        const parts = hours * 6 - 14;
        const levels = hours - 2;
        let d = '';
        for (let i = 0; i < parts; i++) {
            const v = y(Math.round(night((i + 0.5) / parts) * levels) / levels).toFixed(1);
            d += `${i ? 'L' : 'M'}${((i / parts) * W).toFixed(1)} ${v}H${(((i + 1) / parts) * W).toFixed(1)}`;
        }
        steps.current?.setAttribute('d', d);
        if (label.current) label.current.textContent = `${hours} hours`;
    });
    return (
        <>
            <path d={line(240, (t) => [t * W, y(night(t))])} strokeOpacity={0.35} />
            <path ref={steps} stroke="#f07a35" strokeWidth={3} />
            <text ref={label} x={W / 2} y={244} textAnchor="middle" className="fill-current text-[30px] font-medium tabular-nums md:text-[20px]" fillOpacity={0.7} stroke="none" />
        </>
    );
};

const DRAWN: ReactNode[] = [<Football />, <Travelling />, <Movies />, <Music />, <Tea />, <Sleep />];
const Drawing = ({ i }: { i: number }) => <svg viewBox={`-10 -6 ${W + 20} ${H + 12}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" className="mx-auto block w-full max-w-4xl overflow-visible">{DRAWN[i]}</svg>;

/** What he does when nothing is training, and what it looks like to an engineer. */
const Away = () => {
    const { progress } = useStop();
    const steps = INTERESTS.length + 1;
    const [i, setI] = useState(0);
    useMotionValueEvent(progress, 'change', (p) => setI(Math.min(steps - 1, Math.floor(p * steps))));
    const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const opening = (
        <>
            <p className="font-mono text-[0.95rem] text-muted-foreground md:text-xl"><span className="text-ember">$</span> sudo systemctl stop training.service</p>
            <h2 className="mt-6 text-[clamp(3.2rem,min(11vw,19vh),10rem)] font-medium leading-[0.92] tracking-[-0.06em]">Off the clock</h2>
            <p className="mx-auto mt-7 max-w-[34ch] text-balance text-[clamp(1.25rem,2.3vw,2rem)] font-medium leading-tight tracking-[-0.025em]">A training run takes hours, and nobody improves it by watching the loss curve.</p>
        </>
    );
    const one = (k: number) => (
        <>
            <h3 className="text-[clamp(2.8rem,min(8.5vw,14vh),7.6rem)] font-medium leading-[0.94] tracking-[-0.055em]">{INTERESTS[k].name}</h3>
            <div className="mt-6 md:mt-8"><Drawing i={k} /></div>
            <p className="mx-auto mt-6 max-w-[40ch] text-balance text-lg leading-snug text-muted-foreground md:mt-8 md:text-xl">{INTERESTS[k].detail}</p>
            <p className="mx-auto mt-2 max-w-[36ch] text-balance text-[clamp(1.25rem,2.3vw,2rem)] font-medium leading-tight tracking-[-0.025em]">{INTERESTS[k].aside}</p>
        </>
    );
    if (still) return <Frame>{opening}{INTERESTS.map((x, k) => <div key={x.name} className="mt-20">{one(k)}</div>)}</Frame>;
    return (
        <Frame className="relative h-[100svh]">
            <AnimatePresence initial={false}>
                <m.div key={i} initial={{ opacity: 0, y: 46 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -46 }} transition={{ duration: 0.5, ease: EASE }} className="absolute inset-x-6 inset-y-0 flex flex-col justify-center pb-[7vh]">
                    {i === 0 ? opening : one(i - 1)}
                </m.div>
            </AnimatePresence>
        </Frame>
    );
};

export default Away;
