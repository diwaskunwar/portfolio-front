import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useTransform } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { door, EASE, pilot, useStop } from '@/flight/state';

const FIELDS = [
    ['Edtech', 'learning a language by talking'],
    ['Medtech', 'documents for pharma'],
    ['Legal tech', 'answers from Nepali law'],
    ['Infrastructure', 'steel and buildings, at Hulas Infra'],
];
const clock = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit' }).format(new Date());

/**
 * Hello, in letters that put on weight under the cursor. Left alone, the
 * weight walks through the name by itself.
 */
const Hello = () => {
    const stop = useStop();
    const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [opened, setOpened] = useState(() => door.get() > 0.6);
    useMotionValueEvent(door, 'change', (v) => setOpened(v > 0.6));
    const active = stop.active && opened;
    /* Seen first from far off, through the zero of the loader. */
    const scale = useTransform(door, (v) => 0.3 + 0.7 * (1 - (1 - Math.max(0, (v - 0.3) / 0.7)) ** 3));
    const name = useRef<HTMLSpanElement>(null);
    const [time, setTime] = useState(clock);
    const [n, setN] = useState(0);
    const [held, setHeld] = useState(false);

    useEffect(() => {
        if (!active) return;
        const tick = window.setInterval(() => setTime(clock()), 5000);
        return () => window.clearInterval(tick);
    }, [active]);
    useEffect(() => {
        if (!active || still || held) return;
        const turn = window.setInterval(() => setN((v) => (v + 1) % FIELDS.length), 1800);
        return () => window.clearInterval(turn);
    }, [active, still, held]);

    useEffect(() => {
        if (!active || still || !name.current) return;
        const letters = [...name.current.children] as HTMLElement[];
        const weight = letters.map(() => 500);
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
            <motion.div style={{ scale }} className="w-full px-6 pb-[7vh] text-left md:px-[7vw]">
                <h1 aria-label={`Hi, I’m ${PROFILE.name}.`} className="text-[min(14vw,25vh)] leading-[0.95] tracking-[-0.055em] md:text-[min(13.4vw,27vh)]">
                    <span aria-hidden="true" className="block text-[0.46em] font-medium tracking-[-0.045em] text-muted-foreground">Hi, I’m</span>
                    <span ref={name} aria-hidden="true" className="block whitespace-nowrap font-medium">{[...`${PROFILE.name}.`].map((c, i) => <span key={i} className="inline-block whitespace-pre">{c}</span>)}</span>
                </h1>
                <motion.div {...rise(0)} className="mt-[2.5vh] flex flex-wrap items-baseline justify-between gap-x-10 gap-y-1.5">
                    <p className="text-[clamp(1.35rem,min(2.7vw,4.8vh),2.7rem)] font-medium leading-[1.12] tracking-[-0.035em]">AI Engineer, working in machine learning</p>
                    <p className="text-base text-muted-foreground md:text-xl">Kathmandu, <time className="tabular-nums text-foreground">{time}</time></p>
                </motion.div>
                <ul className="mt-[4.5vh] grid grid-cols-2 gap-x-5 gap-y-6 md:grid-cols-4 md:gap-x-8" onPointerLeave={() => setHeld(false)}>
                    {FIELDS.map(([field, what], i) => {
                        const on = still || i === n;
                        return (
                            <motion.li key={field} {...rise(0.12 + i * 0.08)}>
                                <button type="button" onPointerEnter={() => { setN(i); setHeld(true); }} onFocus={() => setN(i)} onClick={() => { setN(i); setHeld(true); }} className="relative block w-full pt-3 text-left md:pt-4">
                                    <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-foreground/25" />
                                    <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-0.5 origin-left bg-foreground transition-transform duration-700 ${on ? 'scale-x-100' : 'scale-x-0'}`} />
                                    <span className={`block text-[clamp(1.25rem,min(2.3vw,4.2vh),2.3rem)] font-medium leading-[1.1] tracking-[-0.035em] transition-opacity duration-500 ${on ? '' : 'opacity-50'}`}>{field}</span>
                                    <span className={`mt-1 block text-[0.95rem] leading-snug text-muted-foreground transition-opacity duration-500 md:text-lg ${on ? '' : 'opacity-60'}`}>{what}</span>
                                </button>
                            </motion.li>
                        );
                    })}
                </ul>
            </motion.div>
            <motion.button {...rise(0.6)} type="button" aria-label="Start" onClick={() => pilot.on()} className="absolute bottom-[4vh] left-1/2 -ml-6 flex h-12 w-12 items-center justify-center rounded-full border border-foreground/25 transition-colors duration-200 hover:border-foreground">
                <ArrowDown size={20} strokeWidth={1.5} />
            </motion.button>
        </>
    );
};

export default Hello;
