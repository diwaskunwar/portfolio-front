import { useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { PROFILE } from '@/data/profile';
import { EASE, useStop } from '@/flight/state';
import Domains from './Domains';

const smooth = (v: number) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };
/* The name alone, then up a little, then the line at the pace of the hand. */
const UP = [0.1, 0.36];
const LINE = [0.28, 0.86];
const part = (v: number, [a, b]: number[]) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const clock = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit' }).format(new Date());

/**
 * Hello, in letters that put on weight under the cursor. Left alone, the
 * weight walks through the name by itself.
 */
const Hello = () => {
    const { active, progress } = useStop();
    const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const name = useRef<HTMLSpanElement>(null);
    const top = useRef<HTMLDivElement>(null);
    const fields = useRef<HTMLDivElement>(null);
    const [time, setTime] = useState(clock);

    useEffect(() => {
        if (!active) return;
        const tick = window.setInterval(() => setTime(clock()), 5000);
        return () => window.clearInterval(tick);
    }, [active]);

    useEffect(() => {
        if (still) return;
        const draw = () => {
            const el = top.current;
            const box = fields.current;
            const room = el?.offsetParent as HTMLElement | null;
            if (!el || !box || !room) return;
            const h = room.offsetHeight;
            const p = progress.get();
            /* Together the two stand in the middle of the screen. */
            const gap = h * 0.09;
            const both = el.offsetHeight + gap + box.offsetHeight;
            const end = Math.max(h * 0.09, (h - both) / 2);
            const from = (h - el.offsetHeight) / 2;
            el.style.transform = `translateY(${(from + (end - from) * smooth(part(p, UP))).toFixed(2)}px)`;
            box.style.top = `${(end + el.offsetHeight + gap).toFixed(1)}px`;
            box.style.setProperty('--d', part(p, LINE).toFixed(4));
            box.style.visibility = p > LINE[0] ? '' : 'hidden';
        };
        draw();
        void document.fonts.ready.then(draw);
        const off = progress.on('change', draw);
        window.addEventListener('resize', draw);
        return () => { off(); window.removeEventListener('resize', draw); };
    }, [progress, still]);

    useEffect(() => {
        if (!active || still || !name.current) return;
        const letters = [...name.current.children] as HTMLElement[];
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
    }, [active, still]);

    const rise = (delay: number) => ({ initial: false, animate: active ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }, transition: { duration: 0.8, ease: EASE, delay: active ? delay : 0 } });

    return (
        <>
            <div ref={top} className={`px-6 text-center ${still ? 'w-full' : 'absolute inset-x-0 top-0'}`}>
                <h2 aria-label={`Hi, I’m ${PROFILE.name}.`} className="whitespace-nowrap text-[clamp(1.7rem,8.1vw,2.6rem)] leading-[1.05] tracking-[-0.045em] md:text-[clamp(2.8rem,min(4.9vw,8.4vh),4.8rem)]">
                    <m.span aria-hidden="true" {...rise(0)} className="inline-block whitespace-pre font-medium text-muted-foreground">Hi, I’m </m.span>
                    <span ref={name} aria-hidden="true" className="font-medium">{[...`${PROFILE.name}.`].map((c, i) => <span key={i} className="inline-block whitespace-pre">{c}</span>)}</span>
                </h2>
                <m.p {...rise(0.2)} className="mt-3 text-base text-muted-foreground md:mt-4 md:text-xl">AI Engineer in Kathmandu, where it is <time className="tabular-nums text-foreground">{time}</time></m.p>
            </div>
            <div ref={fields} className={`mx-auto max-w-[78rem] px-3 md:px-[4vw] ${still ? 'mt-12 w-full' : 'absolute inset-x-0'}`}>
                <Domains />
            </div>
        </>
    );
};

export default Hello;
