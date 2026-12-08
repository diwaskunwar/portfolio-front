import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { markBooted } from '@/lib/bootState';
import { isLite } from '@/lib/device';

/* Plays on every visit, never for reduced motion. It has no button: any key,
   a click, a scroll or a swipe starts the film, at any moment. Left alone it
   starts itself when the timeout runs out, the way a model call gives up
   waiting. The clock pauses while the pointer is pushing the cluster
   around, and while the tab is in the background; it never resets. */

const INTRO_MS = 450; // corners and frame arrive
/* Phones get a shorter run and a lighter cloud: the reader is on a slower
   chip and a slower network, and came for the page, not the loader. */
const FULL = { train: 2200, min: 1300, max: 2400 } as const;
const LITE = { train: 1300, min: 600, max: 900 } as const;
/* One point per this many square pixels of screen, so a large display gets
   a fuller cloud and a small one is not crowded. */
const AREA_PER_POINT = 805;
/* How long the finished loader waits with nobody touching it. */
const TIMEOUT_MS = 10_000;
/* The cluster once it has formed. Each point is on a spring to its place in
   it and is pushed away by the pointer. */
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

const pad = (n: number, w = 3) => String(Math.round(n)).padStart(w, '0');

/**
 * The opening, staged in layers. The frame arrives corner by corner; a
 * scatter of data points swirls into one glowing embedding cluster while the
 * epoch counter runs and the loss falls; the run log fills a line at a time.
 * Then it waits, with one line saying how to start. The cluster drifts, and
 * scatters from the pointer and springs back.
 *
 * No name and no button here: the name is the cover, one curtain away.
 */
const FilmLeader = () => {
    const [active, setActive] = useState(() => {
        if (typeof window === 'undefined') return false;
        return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });
    const [logs, setLogs] = useState(0);
    const [ready, setReady] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const epochRef = useRef<HTMLSpanElement>(null);
    const lossRef = useRef<HTMLSpanElement>(null);
    const tpsRef = useRef<HTMLSpanElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const ttlRef = useRef<HTMLSpanElement>(null);
    const waitRef = useRef<HTMLSpanElement>(null);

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

        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const lite = isLite();
        const { train: TRAIN_MS, min, max } = lite ? LITE : FULL;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2);
        const w = window.innerWidth;
        const h = window.innerHeight;
        const POINTS = Math.round(Math.min(max, Math.max(min, (w * h) / AREA_PER_POINT)));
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
                /* Once the cluster has formed: live position and velocity,
                   and a phase so no two points drift or twinkle in step. */
                x: 0,
                y: 0,
                vx: 0,
                vy: 0,
                phase: Math.random() * Math.PI * 2,
            };
        });

        const pointer = { x: -9999, y: -9999 };
        /* Time spent waiting with nothing happening. Moving the pointer
           pauses the count; it does not put it back. It picks up from where
           it stopped a moment after the pointer comes to rest. */
        let idle = 0;
        let lastMove = -Infinity;
        const onMove = (e: PointerEvent) => {
            pointer.x = e.clientX;
            pointer.y = e.clientY;
            lastMove = performance.now();
        };
        const onLeave = () => {
            pointer.x = -9999;
            pointer.y = -9999;
        };

        const start = performance.now();
        let frame = 0;
        let shownLogs = 0;
        let formed = false;
        let last = start;
        let shownWait = -1;
        /* Tokens per second is an average over the run, so it is shown as
           one: a running mean of the samples so far, read out a few times a
           second. It settles as the run goes on instead of flickering. */
        let tps = 0;
        let samples = 0;
        let nextSample = 0;
        const ease = (t: number) => 1 - Math.pow(1 - t, 3);

        const tick = (now: number) => {
            const elapsed = now - start - INTRO_MS;
            const t = Math.min(1, Math.max(0, elapsed / TRAIN_MS));

            if (epochRef.current) epochRef.current.textContent = pad(ease(t) * 100);
            if (lossRef.current) lossRef.current.textContent = (2.41 - ease(t) * 2.1).toFixed(2);
            if (t > 0 && !formed && now >= nextSample) {
                nextSample = now + 220;
                samples += 1;
                tps += (1190 + Math.random() * 190 - tps) / samples;
                if (tpsRef.current) tpsRef.current.textContent = String(Math.round(tps));
            }

            /* The timeout. Counted in frame time, with long gaps thrown
               away: a hidden tab gets no frames, and the first one back
               would otherwise arrive carrying the whole absence. */
            const dt = now - last;
            last = now;
            if (formed && !document.hidden && dt < 250 && now - lastMove > 350) idle += dt;
            if (formed) {
                const left = Math.max(0, Math.ceil((TIMEOUT_MS - idle) / 1000));
                if (left !== shownWait) {
                    shownWait = left;
                    const text = `${String(left).padStart(2, '0')}s`;
                    if (ttlRef.current) ttlRef.current.textContent = text;
                    if (waitRef.current) waitRef.current.textContent = String(left);
                }
                if (idle >= TIMEOUT_MS) {
                    finish();
                    return;
                }
            }
            if (barRef.current) barRef.current.style.transform = `scaleX(${ease(t)})`;

            const due = LOG.filter((l) => t >= l.at).length;
            if (due !== shownLogs) {
                shownLogs = due;
                setLogs(due);
            }

            if (t >= 1 && !formed) {
                /* The run is over: hand each point to its spring, starting
                   from exactly where the run left it. */
                formed = true;
                setReady(true);
                for (const p of pts) {
                    p.x = p.hx;
                    p.y = p.hy;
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
                        if (formed) {
                            const dx = p.x - pointer.x;
                            const dy = p.y - pointer.y;
                            const d2 = dx * dx + dy * dy;
                            if (d2 < REACH * REACH && d2 > 0.01) {
                                const d = Math.sqrt(d2);
                                const f = (1 - d / REACH) * PUSH;
                                p.vx += (dx / d) * f;
                                p.vy += (dy / d) * f;
                            }
                            /* A slow drift around its place, so the cluster
                               is never still. */
                            const tx = p.hx + Math.cos(now * 0.0005 + p.phase) * 5;
                            const ty = p.hy + Math.sin(now * 0.0006 + p.phase) * 5;
                            p.vx = (p.vx + (tx - p.x) * SPRING) * DAMPING;
                            p.vy = (p.vy + (ty - p.y) * SPRING) * DAMPING;
                            p.x += p.vx;
                            p.y += p.vy;
                            const twinkle = 0.8 + 0.2 * Math.sin(now * 0.002 + p.phase);
                            ctx.globalAlpha = 0.9 * twinkle * (pass ? 1 : 0.8);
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
                        const alpha = (0.25 + local * 0.65) * fade;
                        ctx.globalAlpha = pass ? alpha : alpha * 0.8;
                        ctx.fillRect(x, y, p.size, p.size);
                    }
                }
                ctx.globalAlpha = 1;
                const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, R * 1.2));
                g.addColorStop(0, `hsl(${ember} / ${0.18 * t})`);
                g.addColorStop(1, 'transparent');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, w, h);
            }

            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);

        /* Anything deliberate starts the film: a key, a click or tap (which
           is also how a swipe begins), a turn of the wheel. Moving the
           pointer does not; that is how the cluster is played with. Keys
           that only navigate or modify are left alone. */
        const onKey = (e: KeyboardEvent) => {
            if (['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(e.key)) return;
            finish();
        };
        window.addEventListener('keydown', onKey);
        window.addEventListener('pointerdown', finish);
        window.addEventListener('wheel', finish, { passive: true });
        window.addEventListener('touchmove', finish, { passive: true });
        window.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('pointerleave', onLeave);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('pointerdown', finish);
            window.removeEventListener('wheel', finish);
            window.removeEventListener('touchmove', finish);
            window.removeEventListener('pointermove', onMove);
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
                    aria-label="Opening. Press any key to start."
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
                        Avg tokens/s <span ref={tpsRef} className="tabular-nums text-foreground">0000</span> · loss{' '}
                        <span ref={lossRef} className="tabular-nums text-foreground">2.41</span>
                        <span className="hidden sm:inline">
                            {' '}
                            · timeout <span ref={ttlRef} className="tabular-nums text-foreground">10s</span>
                        </span>
                    </motion.div>
                    <motion.div {...corner(3)} className="absolute bottom-6 right-6 sm:bottom-8 sm:right-10">
                        Kathmandu · 27.7°N
                    </motion.div>

                    {/* Run log, filling a line at a time beneath the cluster. */}
                    <ul className="absolute inset-x-0 bottom-[19vh] mx-auto flex w-[min(520px,88vw)] flex-col gap-1.5 normal-case tracking-[0.06em]">
                        {LOG.slice(0, logs).map((l) => (
                            <motion.li
                                key={l.text}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: ready ? 0.4 : 1, x: 0 }}
                                transition={{ duration: 0.35, ease: EASE }}
                                className="flex gap-3 text-[11px] text-muted-foreground sm:text-xs"
                            >
                                <span className="text-ember">✓</span>
                                {l.text}
                            </motion.li>
                        ))}
                    </ul>

                    {/* The one instruction, once the run is done. Centred by
                        the flex wrapper, since Framer owns the transform. */}
                    {ready && (
                        <div className="absolute inset-x-0 bottom-[8vh] flex justify-center">
                            <motion.p
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}
                                className="flex flex-col items-center gap-2 text-center text-foreground"
                            >
                                <span className="can-hover:hidden">Swipe or tap to start</span>
                                <span className="no-hover:hidden">Scroll, click or press any key to start</span>
                                <span className="normal-case tracking-[0.06em] text-muted-foreground">
                                    starts on its own in <span ref={waitRef} className="tabular-nums text-foreground">10</span>s
                                    <span className="no-hover:hidden"> · paused while you move</span>
                                </span>
                                <ChevronDown size={18} strokeWidth={1.5} className="cue-bob text-ember" />
                            </motion.p>
                        </div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default FilmLeader;
