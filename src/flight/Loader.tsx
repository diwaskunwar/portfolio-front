import { useEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';
import { door } from './state';

const part = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));

/**
 * A small count to a hundred while the type arrives, then in through the
 * middle zero to whoever is behind it. Any wish to move on ends it.
 */
const Loader = () => {
    const [gone, setGone] = useState(() => door.get() === 1);
    const back = useRef<HTMLDivElement>(null);
    const count = useRef<HTMLSpanElement>(null);
    const word = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        if (gone) return;
        let live = true;
        let opening = false;
        let run: { stop: () => void } | null = null;
        const show = (v: number) => {
            door.set(v);
            if (back.current) back.current.style.opacity = (1 - part(v, 0.4, 0.8)).toFixed(3);
            if (word.current) word.current.style.opacity = (1 - part(v, 0, 0.12)).toFixed(3);
            if (count.current) {
                count.current.style.transform = `scale(${Math.exp(Math.log(320) * v ** 1.5).toFixed(3)})`;
                count.current.style.opacity = (1 - part(v, 0.62, 0.9)).toFixed(3);
            }
        };
        const open = (seconds: number) => {
            if (opening || !live) return;
            opening = true;
            run?.stop();
            if (count.current) count.current.textContent = '100';
            run = animate(0, 1, { duration: seconds, ease: 'linear', onUpdate: show, onComplete: () => { show(1); setGone(true); } });
        };
        run = animate(0, 100, {
            duration: 1.5,
            ease: [0.5, 0, 0.2, 1],
            onUpdate: (v) => { if (count.current) count.current.textContent = `${Math.round(v)}`; },
            onComplete: () => {
                const slow = new Promise((done) => window.setTimeout(done, 1200));
                void Promise.race([document.fonts.ready, slow]).then(() => open(1.35));
            },
        });
        const skip = () => open(0.5);
        const wishes = ['wheel', 'touchmove', 'keydown', 'pointerdown', 'scroll'] as const;
        wishes.forEach((w) => window.addEventListener(w, skip, { passive: true }));
        return () => {
            live = false;
            run?.stop();
            wishes.forEach((w) => window.removeEventListener(w, skip));
        };
    }, [gone]);

    if (gone) return null;
    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
            <div ref={back} className="absolute inset-0 bg-background" />
            <div className="absolute inset-0 flex items-center justify-center text-[clamp(2.4rem,4vw,4rem)] font-semibold leading-none tracking-[-0.045em] tabular-nums"><span ref={count} className="-ml-[0.045em]">0</span></div>
            <span ref={word} className="absolute inset-x-0 top-1/2 mt-10 text-center text-base text-muted-foreground md:mt-12">loading</span>
        </div>
    );
};

export default Loader;
