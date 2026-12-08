import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { markBooted } from '@/lib/bootState';
import { isLite } from '@/lib/device';

/* Plays on every visit, never for reduced motion. It does not end on its own:
   the reader presses Play when they are ready, and until then the particles
   are theirs to push around. */

const INTRO_MS = 450; // corners and frame arrive
const COLLAPSE_MS = 420; // cluster folds to a point
/* Phones get a shorter run and a lighter cloud: the reader is on a slower
   chip and a slower network, and came for the page, not the loader. */
const FULL = { train: 2200, points: 1400 } as const;
const LITE = { train: 1300, points: 520 } as const;
/* The playground after the title lands. Each point is on a spring to its
   resting place and is pushed away by the pointer. */
const REACH = 150; // px around the pointer that pushes
const PUSH = 2.4;
const SPRING = 0.018;
const DAMPING = 0.9;
const EASE = [0.16, 1, 0.3, 1] as const;

/* The run log, one line per stage of the career. Each lands at its share of
   the training time. */
const LOG = [
    { at: 0.06, text: 'dataset loaded · 6 platforms, 4 industries' },
    { at: 0.27, text: 'tokenized · BASIC → PHP → Python' },
    { at: 0.48, text: 'finetuned · 5+ domain LLMs at Next AI' },
    { at: 0.7, text: 'orchestrated · multi-agent systems at CantorDust' },
    { at: 0.9, text: 'deployed · AI Engineer @ Hulas Infra' },
] as const;

const NAME = 'DIWAS KUNWAR';
const pad = (n: number, w = 3) => String(Math.round(n)).padStart(w, '0');

/**
 * The opening, staged in layers. The frame arrives corner by corner; a
 * scatter of data points swirls into one glowing embedding cluster while the
 * epoch counter runs and the loss falls; the run log fills a line at a time;
 * the cluster folds to a point; the name rises out of it and the points burst
 * back out around it. Then it waits. The points drift, and scatter from the
 * pointer or a finger; Play lifts the curtain on the cold open. A click or a
 * key during the run jumps straight to that waiting state.
 */
const FilmLeader = () => {
    const [active, setActive] = useState(() => {
        if (typeof window === 'undefined') return false;
        return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });
    const [logs, setLogs] = useState(0);
    const [titled, setTitled] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const epochRef = useRef<HTMLSpanElement>(null);
    const lossRef = useRef<HTMLSpanElement>(null);
    const tpsRef = useRef<HTMLSpanElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const finishRef = useRef<() => void>(() => {});

    useEffect(() => {
        if (!active) {
            markBooted();
            return;
        }
        let finished = false;
        const finish = () => {
            if (finished) return;
            finished = true;
            markBooted();
            setActive(false);
        };
        finishRef.current = finish;

        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const lite = isLite();
        const { train: TRAIN_MS, points: POINTS } = lite ? LITE : FULL;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2);
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (canvas && ctx) {
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        const ember = '20 92% 58%';
        const cx = w / 2;
        const cy = h / 2;
        const R = Math.min(w, h) * 0.17;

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
                /* The playground: live position and velocity, where the point
                   comes to rest, and its own brightness and twinkle. */
                x: cx,
                y: cy,
                vx: 0,
                vy: 0,
                rx: 0,
                ry: 0,
                glow: 0.25 + Math.random() * 0.55,
                phase: Math.random() * Math.PI * 2,
            };
        });

        /* Resting places: spread over the whole frame, with an ellipse kept
           clear in the middle so nothing sits on the name or the button. */
        const clearX = Math.min(w * 0.44, 560);
        const clearY = Math.min(h * 0.3, 210);
        for (const p of pts) {
            let x = Math.random() * w;
            let y = Math.random() * h;
            const nx = (x - cx) / clearX;
            const ny = (y - cy) / clearY;
            const d = Math.hypot(nx, ny);
            if (d < 1) {
                const out = (1 + Math.random() * 0.35) / Math.max(d, 0.05);
                x = cx + (x - cx) * out;
                y = cy + (y - cy) * out;
            }
            p.rx = x;
            p.ry = y;
        }

        const pointer = { x: -9999, y: -9999 };
        const onMove = (e: PointerEvent) => {
            pointer.x = e.clientX;
            pointer.y = e.clientY;
        };
        const onLeave = () => {
            pointer.x = -9999;
            pointer.y = -9999;
        };

        let start = performance.now();
        let frame = 0;
        let shownLogs = 0;
        let playing = false;
        const ease = (t: number) => 1 - Math.pow(1 - t, 3);

        const tick = (now: number) => {
            const elapsed = now - start - INTRO_MS;
            const t = Math.min(1, Math.max(0, elapsed / TRAIN_MS));
            const c = Math.min(1, Math.max(0, (elapsed - TRAIN_MS) / COLLAPSE_MS));

            if (epochRef.current) epochRef.current.textContent = pad(ease(t) * 100);
            if (lossRef.current) lossRef.current.textContent = (2.41 - ease(t) * 2.1).toFixed(2);
            if (tpsRef.current && t > 0) tpsRef.current.textContent = String(1200 + Math.floor(Math.random() * 180));
            if (barRef.current) barRef.current.style.transform = `scaleX(${ease(t)})`;

            const due = LOG.filter((l) => t >= l.at).length;
            if (due !== shownLogs) {
                shownLogs = due;
                setLogs(due);
            }

            if (c >= 1 && !playing) {
                /* The fold is done: the name comes up, and every point leaves
                   the centre with a kick towards where it will rest. */
                playing = true;
                setTitled(true);
                for (const p of pts) {
                    const a = Math.atan2(p.ry - cy, p.rx - cx);
                    const kick = 6 + Math.random() * 10;
                    p.x = cx;
                    p.y = cy;
                    p.vx = Math.cos(a) * kick;
                    p.vy = Math.sin(a) * kick;
                }
            }

            if (ctx) {
                ctx.clearRect(0, 0, w, h);
                const fade = Math.min(1, Math.max(0, (now - start) / INTRO_MS));
                /* Two passes, one per colour, with alpha on the context: setting
                   a new fillStyle string for every point parses a colour 1400
                   times a frame. */
                for (const pass of [false, true]) {
                    ctx.fillStyle = pass ? `hsl(${ember})` : 'hsl(240 6% 96%)';
                    for (const p of pts) {
                        if (p.ember !== pass) continue;
                        if (playing) {
                            const dx = p.x - pointer.x;
                            const dy = p.y - pointer.y;
                            const d2 = dx * dx + dy * dy;
                            if (d2 < REACH * REACH && d2 > 0.01) {
                                const d = Math.sqrt(d2);
                                const f = (1 - d / REACH) * PUSH;
                                p.vx += (dx / d) * f;
                                p.vy += (dy / d) * f;
                            }
                            /* A slow drift around the resting place, so the
                               field is never still. */
                            const tx = p.rx + Math.cos(now * 0.0004 + p.phase) * 9;
                            const ty = p.ry + Math.sin(now * 0.0005 + p.phase) * 9;
                            p.vx = (p.vx + (tx - p.x) * SPRING) * DAMPING;
                            p.vy = (p.vy + (ty - p.y) * SPRING) * DAMPING;
                            p.x += p.vx;
                            p.y += p.vy;
                            const twinkle = 0.75 + 0.25 * Math.sin(now * 0.002 + p.phase);
                            ctx.globalAlpha = p.glow * twinkle * (pass ? 1 : 0.8);
                            ctx.fillRect(p.x, p.y, p.size, p.size);
                            continue;
                        }
                        const local = ease(Math.min(1, Math.max(0, t - p.delay * (1 - t))));
                        const swirl = (1 - local) * p.orbit * 2.4;
                        let x = p.sx + (p.hx - p.sx) * local;
                        let y = p.sy + (p.hy - p.sy) * local;
                        const dx = x - cx;
                        const dy = y - cy;
                        x = cx + dx * Math.cos(swirl) - dy * Math.sin(swirl);
                        y = cy + dx * Math.sin(swirl) + dy * Math.cos(swirl);
                        const k = 1 - ease(c);
                        x = cx + (x - cx) * k;
                        y = cy + (y - cy) * k;
                        const alpha = (0.25 + local * 0.65) * fade * (1 - c * 0.6);
                        ctx.globalAlpha = pass ? alpha : alpha * 0.8;
                        ctx.fillRect(x, y, p.size, p.size);
                    }
                }
                ctx.globalAlpha = 1;
                const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, R * (playing ? 2.2 : 1.2 - c * 0.6)));
                g.addColorStop(0, `hsl(${ember} / ${playing ? 0.16 : 0.18 * t + 0.35 * c})`);
                g.addColorStop(1, 'transparent');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, w, h);
            }

            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);

        /* During the run, a click or a key jumps to the end of it. Once the
           name is up, only Play leaves, by click or by Enter, Space or
           Escape from anywhere: a click on the field is how the reader plays
           with the points, so it must not end the scene, and it must not
           leave the keyboard with nothing to press either. */
        const skip = (e: Event) => {
            if (e instanceof KeyboardEvent && e.key === 'Tab') return;
            if (playing) {
                if (e instanceof KeyboardEvent && ['Enter', ' ', 'Escape'].includes(e.key)) {
                    e.preventDefault();
                    finish();
                }
                return;
            }
            start = performance.now() - (INTRO_MS + TRAIN_MS + COLLAPSE_MS);
        };
        window.addEventListener('keydown', skip);
        window.addEventListener('pointerdown', skip);
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerup', onLeave);
        document.addEventListener('pointerleave', onLeave);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('keydown', skip);
            window.removeEventListener('pointerdown', skip);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onLeave);
            document.removeEventListener('pointerleave', onLeave);
            document.body.style.overflow = prev;
        };
    }, [active]);

    const corner = (i: number) => ({
        initial: { opacity: 0, y: i < 2 ? -8 : 8 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, ease: EASE, delay: 0.05 + i * 0.1 },
    });

    return (
        <AnimatePresence>
            {active && (
                <motion.div
                    key="leader"
                    role="dialog"
                    aria-label="Opening titles"
                    exit={{ y: '-100%', transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } }}
                    className="theme-dark fixed inset-0 z-[200] touch-none bg-black font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground sm:text-[11px]"
                >
                    <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />

                    <motion.div {...corner(0)} className="absolute left-6 top-6 sm:left-10 sm:top-8">
                        <span className="text-foreground">Diwas Kunwar</span>
                        <span className="hidden sm:inline"> / AI · ML engineer</span>
                    </motion.div>
                    <motion.div {...corner(1)} className="absolute right-6 top-6 text-right sm:right-10 sm:top-8">
                        <span className="hidden sm:inline">00 — </span>Training · epoch <span ref={epochRef} className="tabular-nums text-ember">000</span> / 100
                        <div className="ml-auto mt-3 h-px w-40 bg-foreground/15">
                            <div ref={barRef} className="h-full origin-left scale-x-0 bg-ember" />
                        </div>
                    </motion.div>
                    <motion.div {...corner(2)} className="absolute bottom-6 left-6 sm:bottom-8 sm:left-10">
                        Tokens/s <span ref={tpsRef} className="tabular-nums text-foreground">0000</span> · loss{' '}
                        <span ref={lossRef} className="tabular-nums text-foreground">2.41</span>
                    </motion.div>
                    <motion.div {...corner(3)} className="absolute bottom-6 right-6 sm:bottom-8 sm:right-10">
                        Kathmandu · 27.7°N
                    </motion.div>

                    {/* Run log, filling a line at a time beneath the cluster. */}
                    <ul className="absolute inset-x-0 bottom-[16vh] mx-auto flex w-[min(520px,88vw)] flex-col gap-1.5 normal-case tracking-[0.06em]">
                        {LOG.slice(0, logs).map((l) => (
                            <motion.li
                                key={l.text}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: titled ? 0.35 : 1, x: 0 }}
                                transition={{ duration: 0.35, ease: EASE }}
                                className="flex gap-3 text-[11px] text-muted-foreground sm:text-xs"
                            >
                                <span className="text-ember">✓</span>
                                {l.text}
                            </motion.li>
                        ))}
                    </ul>

                    {/* The title rises out of the collapsed cluster. */}
                    {titled && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <p className="flex overflow-hidden text-[clamp(2.5rem,8vw,6.5rem)] font-semibold normal-case leading-none tracking-[-0.04em] text-foreground">
                                {NAME.split('').map((ch, i) => (
                                    <motion.span
                                        key={i}
                                        initial={{ y: '110%' }}
                                        animate={{ y: '0%' }}
                                        transition={{ duration: 0.7, ease: EASE, delay: i * 0.03 }}
                                        className="inline-block"
                                    >
                                        {ch === ' ' ? ' ' : ch}
                                    </motion.span>
                                ))}
                            </p>
                            <motion.span
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
                                className="mt-6 h-px w-40 origin-center bg-ember"
                            />
                            <motion.button
                                type="button"
                                onClick={() => finishRef.current()}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, ease: EASE, delay: 0.5 }}
                                className="group mt-8 inline-flex items-center gap-2.5 rounded-full bg-ember px-8 py-3.5 font-sans text-sm font-semibold normal-case tracking-normal text-ember-foreground shadow-[0_0_50px_-8px_hsl(var(--ember)/0.7)] transition-transform duration-200 hover:scale-[1.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground active:scale-100"
                            >
                                <Play size={15} fill="currentColor" />
                                Play
                            </motion.button>
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.6, delay: 1.1 }}
                                className="mt-5 normal-case tracking-[0.06em] text-muted-foreground"
                            >
                                or stay a while: the particles move when you do
                            </motion.span>
                        </div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default FilmLeader;
