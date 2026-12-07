import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { markBooted } from '@/lib/bootState';

/* Plays once per browser session, and never for reduced motion. */
const SESSION_KEY = 'film-leader-played';

const TRAIN_MS = 2600;
const COLLAPSE_MS = 380;
const POINTS = 1400;

const pad = (n: number, w = 3) => String(Math.round(n)).padStart(w, '0');

/**
 * The opening: a training run. A scatter of data points (the dataset) is
 * pulled into one tight, glowing embedding cluster as the epoch counter runs
 * to 100 and the loss falls. At the end the cluster collapses to a point,
 * flashes, and the curtain lifts on the cold open. About three seconds; any
 * key or click skips it.
 */
const FilmLeader = () => {
    const [active, setActive] = useState(() => {
        if (typeof window === 'undefined') return false;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
        try {
            return sessionStorage.getItem(SESSION_KEY) !== '1';
        } catch {
            return true;
        }
    });
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const epochRef = useRef<HTMLSpanElement>(null);
    const lossRef = useRef<HTMLSpanElement>(null);
    const tpsRef = useRef<HTMLSpanElement>(null);
    const barRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!active) {
            markBooted();
            return;
        }
        const finish = () => {
            try {
                sessionStorage.setItem(SESSION_KEY, '1');
            } catch {
                /* private mode: replays next visit */
            }
            markBooted();
            setActive(false);
        };

        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (canvas && ctx) {
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        const ember = getComputedStyle(document.documentElement).getPropertyValue('--ember').trim() || '20 92% 58%';
        const cx = w / 2;
        const cy = h / 2;
        const R = Math.min(w, h) * 0.17;

        /* Each point: a random start anywhere on screen, and a home inside
           the cluster (a soft gaussian ball). */
        const pts = Array.from({ length: POINTS }, () => {
            const a = Math.random() * Math.PI * 2;
            const r = Math.abs((Math.random() + Math.random() + Math.random() - 1.5) / 1.5) * R;
            return {
                sx: Math.random() * w,
                sy: Math.random() * h,
                hx: cx + Math.cos(a) * r,
                hy: cy + Math.sin(a) * r * 0.85,
                orbit: (Math.random() - 0.5) * 0.9,
                size: Math.random() < 0.04 ? 2.6 : Math.random() * 1.4 + 0.5,
                ember: Math.random() < 0.12,
                delay: Math.random() * 0.35,
            };
        });

        const start = performance.now();
        let frame = 0;
        let done = false;
        const ease = (t: number) => 1 - Math.pow(1 - t, 3);

        const tick = (now: number) => {
            const elapsed = now - start;
            const t = Math.min(1, elapsed / TRAIN_MS);
            const c = Math.min(1, Math.max(0, (elapsed - TRAIN_MS) / COLLAPSE_MS));

            if (epochRef.current) epochRef.current.textContent = pad(ease(t) * 100);
            if (lossRef.current) lossRef.current.textContent = (2.41 - ease(t) * 2.1).toFixed(2);
            if (tpsRef.current) tpsRef.current.textContent = String(1200 + Math.floor(Math.random() * 180));
            if (barRef.current) barRef.current.style.transform = `scaleX(${ease(t)})`;

            if (ctx) {
                ctx.clearRect(0, 0, w, h);
                for (const p of pts) {
                    const local = ease(Math.min(1, Math.max(0, t - p.delay * (1 - t))));
                    /* Swirl in: the angle around the centre turns as points converge. */
                    const swirl = (1 - local) * p.orbit * 2.4;
                    let x = p.sx + (p.hx - p.sx) * local;
                    let y = p.sy + (p.hy - p.sy) * local;
                    const dx = x - cx;
                    const dy = y - cy;
                    x = cx + dx * Math.cos(swirl) - dy * Math.sin(swirl);
                    y = cy + dx * Math.sin(swirl) + dy * Math.cos(swirl);
                    /* Collapse to the singularity. */
                    const k = 1 - ease(c);
                    x = cx + (x - cx) * k;
                    y = cy + (y - cy) * k;
                    const alpha = 0.25 + local * 0.65;
                    ctx.fillStyle = p.ember ? `hsl(${ember} / ${alpha})` : `hsl(240 6% 96% / ${alpha * 0.8})`;
                    ctx.fillRect(x, y, p.size, p.size);
                }
                /* Core glow grows as the cluster tightens. */
                const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, R * (1.2 - c)));
                g.addColorStop(0, `hsl(${ember} / ${0.18 * t + 0.5 * c})`);
                g.addColorStop(1, 'transparent');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, w, h);
            }

            if (c >= 1 && !done) {
                done = true;
                finish();
                return;
            }
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);

        const skip = (e: Event) => {
            if (e instanceof KeyboardEvent && e.key === 'Tab') return;
            if (!done) {
                done = true;
                finish();
            }
        };
        window.addEventListener('keydown', skip);
        window.addEventListener('pointerdown', skip);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('keydown', skip);
            window.removeEventListener('pointerdown', skip);
            document.body.style.overflow = prev;
        };
    }, [active]);

    return (
        <AnimatePresence>
            {active && (
                <motion.div
                    key="leader"
                    aria-hidden="true"
                    /* Curtain: the frame lifts away on the cold open. */
                    exit={{ y: '-100%', transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1], delay: 0.08 } }}
                    className="fixed inset-0 z-[200] bg-black font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground sm:text-[11px]"
                >
                    <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

                    <div className="absolute left-6 top-6 sm:left-10 sm:top-8">
                        <span className="text-foreground">Diwas Kunwar</span> / AI · ML engineer
                    </div>
                    <div className="absolute right-6 top-6 text-right sm:right-10 sm:top-8">
                        00 — Training · epoch <span ref={epochRef} className="tabular-nums text-ember">000</span> / 100
                        <div className="ml-auto mt-3 h-px w-40 bg-foreground/15">
                            <div ref={barRef} className="h-full origin-left scale-x-0 bg-ember" />
                        </div>
                    </div>
                    <div className="absolute bottom-6 left-6 sm:bottom-8 sm:left-10">
                        Tokens/s <span ref={tpsRef} className="tabular-nums text-foreground">1200</span> · loss{' '}
                        <span ref={lossRef} className="tabular-nums text-foreground">2.41</span>
                    </div>
                    <div className="absolute bottom-6 right-6 sm:bottom-8 sm:right-10">Kathmandu · 27.7°N</div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default FilmLeader;
