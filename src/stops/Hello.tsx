import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { animate } from 'framer-motion';
import { PROFILE } from '@/data/profile';
import { useStop } from '@/flight/state';
import Domains from './Domains';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const part = (v: number, [a, b]: number[]) => clamp((v - a) / (b - a));
/* The greeting alone, then up a little, then the line at the pace of the
   hand, then in through the full stop. */
const UP = [0.02, 0.2];
const LINE = [0.08, 0.54];
const IN = 0.64;
const clock = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit' }).format(new Date());

/**
 * The first screen. His name is said once: the greeting lifts, one line draws
 * what he works on, and the camera goes in through the full stop. The letters
 * put on weight under the cursor, or by themselves. `index.html` draws the
 * same greeting before any script has run.
 */
const Hello = () => {
    const { active, progress } = useStop();
    const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const name = useRef<HTMLSpanElement>(null);
    const all = useRef<HTMLDivElement>(null);
    const top = useRef<HTMLDivElement>(null);
    const fields = useRef<HTMLDivElement>(null);
    const stop = useRef<HTMLSpanElement>(null);
    const ring = useRef<SVGCircleElement>(null);
    const arrow = useRef<HTMLButtonElement>(null);

    const [time, setTime] = useState(clock);

    useEffect(() => {
        if (!active) return;
        const tick = window.setInterval(() => setTime(clock()), 5000);
        return () => window.clearInterval(tick);
    }, [active]);

    useLayoutEffect(() => {
        if (still) return;
        /* Where the full stop stands, and half its width. */
        let dot: { x: number; y: number; r: number } | null = null;
        const draw = () => {
            const el = top.current;
            const box = fields.current;
            const page = all.current;
            if (!el || !box || !page || !stop.current || !ring.current || !arrow.current) return;
            const w = page.offsetWidth;
            const h = page.offsetHeight;
            const p = progress.get();
            /* Together the two stand in the middle of the screen. */
            const gap = h * 0.09;
            const both = el.offsetHeight + gap + box.offsetHeight;
            const end = Math.max(h * 0.09, (h - both) / 2);
            const from = (h - el.offsetHeight) / 2;
            el.style.transform = `translateY(${mix(from, end, smooth(part(p, UP))).toFixed(2)}px)`;
            box.style.top = `${(end + el.offsetHeight + gap).toFixed(1)}px`;
            box.style.setProperty('--d', part(p, LINE).toFixed(4));
            box.style.visibility = p > LINE[0] ? '' : 'hidden';
            arrow.current.style.opacity = (1 - clamp(p * 14)).toFixed(3);
            arrow.current.style.visibility = p > 0.07 ? 'hidden' : '';

            const on = part(p, [IN, 1]);
            stop.current.style.visibility = on ? 'hidden' : '';
            ring.current.style.visibility = on ? '' : 'hidden';
            if (!on) { dot = null; page.style.transform = ''; page.style.opacity = ''; page.style.visibility = ''; return; }
            if (!dot) {
                page.style.transform = '';
                const a = stop.current.getBoundingClientRect();
                const b = page.getBoundingClientRect();
                dot = { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, r: a.width / 2 };
            }
            /* Sizes multiply, so an even pace is even in the logarithm. */
            const size = Math.exp(Math.log((Math.hypot(w, h) * 0.7) / dot.r) * on ** 1.15);
            const x = mix(dot.x, w / 2, smooth(on / 0.55));
            const y = mix(dot.y, h / 2, smooth(on / 0.55));
            const left = 1 - smooth((size - 2) / 8);
            page.style.transform = `translate(${(x - dot.x * size).toFixed(2)}px, ${(y - dot.y * size).toFixed(2)}px) scale(${Math.min(size, 12).toFixed(4)})`;
            page.style.opacity = left.toFixed(3);
            page.style.visibility = left ? '' : 'hidden';
            /* Solid from afar, open once it is near. */
            ring.current.setAttribute('cx', x.toFixed(1));
            ring.current.setAttribute('cy', y.toFixed(1));
            ring.current.setAttribute('r', (dot.r * size).toFixed(1));
            ring.current.style.fillOpacity = (1 - smooth((size - 2) / 9)).toFixed(3);
        };
        const again = () => { dot = null; draw(); };
        draw();
        void document.fonts.ready.then(again);
        const off = progress.on('change', draw);
        window.addEventListener('resize', again);
        return () => { off(); window.removeEventListener('resize', again); };
    }, [progress, still]);

    useEffect(() => {
        if (!active || still || !name.current) return;
        const letters = [...name.current.children].slice(0, -1) as HTMLElement[];
        const weight = letters.map(() => 500);
        const drawn = letters.map(() => 0);
        const mouse = { x: 0, y: 0, at: -1e9 };
        const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.at = performance.now(); } };
        let frame = 0;
        let last = 0;
        const draw = (t: number) => {
            frame = requestAnimationFrame(draw);
            const dt = Math.min(0.05, (t - (last || t)) / 1000);
            last = t;
            /* Held still once the camera is on its way in. */
            if (progress.get() > IN) return;
            const boxes = letters.map((l) => l.getBoundingClientRect());
            const left = boxes[0].left;
            const wide = boxes[boxes.length - 1].right - left;
            const led = t - mouse.at < 2500;
            const x = led ? mouse.x : left + wide * (0.5 - 0.62 * Math.cos(t / 1500));
            const reach = wide * 0.15;
            const lift = led ? Math.exp(-(((mouse.y - (boxes[0].top + boxes[0].height / 2)) / (boxes[0].height * 1.3)) ** 2)) : 0.85;
            boxes.forEach((b, i) => {
                const near = Math.exp(-(((b.left + b.width / 2 - x) / reach) ** 2)) * lift;
                weight[i] += (330 + near * 570 - weight[i]) * (1 - Math.exp(-dt * 9));
                /* Every change lays the name out again, so small ones wait. */
                if (Math.abs(weight[i] - drawn[i]) < 5) return;
                drawn[i] = weight[i];
                letters[i].style.fontVariationSettings = `"wght" ${weight[i].toFixed(0)}`;
            });
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        frame = requestAnimationFrame(draw);
        return () => { cancelAnimationFrame(frame); window.removeEventListener('pointermove', onMove); };
    }, [active, progress, still]);

    /* At a pace the four can be watched at, until the reader takes over. */
    const start = () => {
        const run = animate(window.scrollY, window.innerHeight * 1.25, { duration: 3, ease: [0.4, 0, 0.3, 1], onUpdate: (y) => window.scrollTo({ top: y, behavior: 'instant' }) });
        for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) window.addEventListener(e, () => run.stop(), { once: true, passive: true });
    };

    return (
        <>
            <div ref={all} className={still ? 'w-full' : 'absolute inset-0 origin-top-left'}>
                <div ref={top} className={`px-6 text-center ${still ? '' : 'absolute inset-x-0 top-0'}`}>
                    <h1 aria-label={`Hi, I’m ${PROFILE.name}.`} className="whitespace-nowrap text-[clamp(1.7rem,8.1vw,2.6rem)] font-medium leading-[1.05] tracking-[-0.045em] md:text-[clamp(2.8rem,min(4.9vw,8.4vh),4.8rem)]">
                        <span aria-hidden="true" className="name-letter inline-block whitespace-pre text-muted-foreground">Hi, I’m </span>
                        <span ref={name} aria-hidden="true">
                            {[...PROFILE.name].map((c, i) => <span key={i} className="name-letter inline-block whitespace-pre" style={{ animationDelay: `${250 + i * 60}ms` }}>{c}</span>)}
                            <span ref={stop} className="name-letter ml-[0.07em] inline-block h-[0.13em] w-[0.13em] rounded-full bg-current" style={{ animationDelay: '1000ms' }} />
                        </span>
                    </h1>
                    <p className="mt-3 text-base text-muted-foreground md:mt-4 md:text-xl"><span className="inline-block">AI Engineer at Hulas Infra.</span> <span className="inline-block">It’s <time className="tabular-nums text-foreground">{time}</time> in Kathmandu.</span></p>
                </div>
                <div ref={fields} className={`mx-auto max-w-[78rem] px-3 md:px-[4vw] ${still ? 'mt-12 w-full' : 'absolute inset-x-0'}`}>
                    <Domains />
                </div>
            </div>
            {!still && <>
                <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full"><circle ref={ring} fill="currentColor" stroke="currentColor" strokeWidth="2" style={{ visibility: 'hidden' }} /></svg>
                <button ref={arrow} type="button" aria-label="Start" onClick={start} className="absolute bottom-[6vh] left-1/2 -ml-6 flex h-12 w-12 items-center justify-center rounded-full border border-foreground/25 transition-colors duration-200 hover:border-foreground">
                    <ArrowDown size={20} strokeWidth={1.5} />
                </button>
            </>}
        </>
    );
};

export default Hello;
