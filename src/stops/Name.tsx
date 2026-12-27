import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { pilot, useStop } from '@/flight/state';

const WORD = PROFILE.name.toLowerCase().replace(' ', '.');
const DOT = WORD.indexOf('.');
const smooth = (v: number) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };
/* Scrolled this far, the name fills the screen. After it, the way in. */
const FULL = 0.44;

/**
 * His name, small and alone. Its letters light up, scrolling brings it to
 * the full width of the screen, and then on through the gap over its dot.
 */
const Name = () => {
    const { progress } = useStop();
    const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const word = useRef<HTMLSpanElement>(null);
    const arrow = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (still) return;
        let full = 1;
        let gap = 0;
        const draw = () => {
            const el = word.current;
            if (!el) return;
            const p = progress.get();
            const on = Math.max(0, (p - FULL) / (1 - FULL));
            /* Sizes multiply, so an even pace is even in the logarithm. */
            const size = Math.exp(Math.log(full) * smooth(p / FULL) + Math.log(260 / full) * on ** 1.25);
            el.style.transform = `translateX(${(-gap * size * smooth(on / 0.35)).toFixed(2)}px) scale(${size.toFixed(4)})`;
            if (arrow.current) {
                arrow.current.style.opacity = Math.max(0, 1 - p * 9).toFixed(3);
                arrow.current.style.visibility = p > 0.11 ? 'hidden' : 'visible';
            }
        };
        const measure = () => {
            const el = word.current;
            const dot = el?.children[DOT] as HTMLElement | undefined;
            if (!el || !dot) return;
            full = Math.max(1, (window.innerWidth * 0.93) / el.offsetWidth);
            gap = dot.offsetLeft + dot.offsetWidth / 2 - el.offsetWidth / 2;
            draw();
        };
        measure();
        void document.fonts.ready.then(measure);
        const off = progress.on('change', draw);
        window.addEventListener('resize', measure);
        return () => { off(); window.removeEventListener('resize', measure); };
    }, [progress, still]);

    return (
        <>
            <h1 aria-label={PROFILE.name} className="text-[clamp(1.9rem,3.5vw,3.6rem)] font-semibold leading-none tracking-[-0.045em]">
                <span ref={word} aria-hidden="true" className="relative inline-block whitespace-nowrap">
                    {[...WORD].map((c, i) => <span key={i} className="name-letter inline-block" style={{ animationDelay: `${250 + i * 75}ms` }}>{c}</span>)}
                </span>
            </h1>
            <button ref={arrow} type="button" aria-label="Start" onClick={() => pilot.on()} className="absolute bottom-[6vh] left-1/2 -ml-6 flex h-12 w-12 items-center justify-center rounded-full border border-foreground/25 transition-colors duration-200 hover:border-foreground">
                <ArrowDown size={20} strokeWidth={1.5} />
            </button>
        </>
    );
};

export default Name;
