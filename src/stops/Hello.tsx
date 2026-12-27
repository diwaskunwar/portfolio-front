import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PROFILE } from '@/data/profile';
import { EASE, useStop } from '@/flight/state';

const FIELDS = ['education', 'law', 'pharma', 'business'];
const clock = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit' }).format(new Date());

/**
 * Hello, in letters that put on weight under the cursor. Left alone, the
 * weight walks through the name by itself.
 */
const Hello = () => {
    const { active } = useStop();
    const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const name = useRef<HTMLSpanElement>(null);
    const [time, setTime] = useState(clock);
    const [n, setN] = useState(0);

    useEffect(() => {
        if (!active) return;
        const tick = window.setInterval(() => setTime(clock()), 5000);
        const turn = still ? 0 : window.setInterval(() => setN((v) => (v + 1) % FIELDS.length), 1700);
        return () => { window.clearInterval(tick); window.clearInterval(turn); };
    }, [active, still]);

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
        <div className="w-full px-6 text-left md:px-[7vw]">
            <h2 aria-label={`Hi, I’m ${PROFILE.name}.`} className="text-[min(14vw,25vh)] leading-[0.95] tracking-[-0.055em] md:text-[min(13.4vw,27vh)]">
                <motion.span aria-hidden="true" {...rise(0)} className="block text-[0.46em] font-medium tracking-[-0.045em] text-muted-foreground">Hi, I’m</motion.span>
                <span ref={name} aria-hidden="true" className="block whitespace-nowrap font-medium">{[...`${PROFILE.name}.`].map((c, i) => <span key={i} className="inline-block whitespace-pre">{c}</span>)}</span>
            </h2>
            <motion.span aria-hidden="true" initial={false} animate={{ scaleX: active ? 1 : 0 }} transition={{ duration: 1.1, ease: EASE, delay: active ? 0.15 : 0 }} className="mt-[4.5vh] block h-px origin-left bg-foreground/40" />
            <div className="mt-[3vh] grid gap-7 md:grid-cols-2 md:gap-12">
                <motion.p {...rise(0.3)} className="text-[clamp(1.5rem,min(2.7vw,4.8vh),2.7rem)] font-medium leading-[1.12] tracking-[-0.035em]">
                    AI Engineer at Hulas Infra
                    <span className="mt-1.5 block text-base font-normal tracking-normal text-muted-foreground md:text-xl">Kathmandu, Nepal, where it is <time className="tabular-nums text-foreground">{time}</time></span>
                </motion.p>
                <motion.p {...rise(0.45)} className="text-[clamp(1.5rem,min(2.7vw,4.8vh),2.7rem)] font-medium leading-[1.12] tracking-[-0.035em]">
                    <span className="sr-only">Six AI products in use today, in education, law, pharma and business software.</span>
                    <span aria-hidden="true">
                        Six AI products in use today, in{' '}
                        {still ? 'education, law, pharma and business' : (
                            <span className="relative block h-[1.2em] overflow-hidden">
                                <AnimatePresence initial={false}>
                                    <motion.span key={n} initial={{ y: '105%' }} animate={{ y: 0 }} exit={{ y: '-105%' }} transition={{ duration: 0.6, ease: EASE }} className="absolute left-0 top-0 whitespace-nowrap">{FIELDS[n]}</motion.span>
                                </AnimatePresence>
                            </span>
                        )}
                    </span>
                </motion.p>
            </div>
        </div>
    );
};

export default Hello;
