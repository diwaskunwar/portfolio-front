import { useEffect, useRef } from 'react';
import { air } from './state';

/**
 * The air the camera moves through: the small white dashes the site has
 * always had, now in depth. They lie along whatever way it is going, so a
 * drop, a climb, a dive and a turn each look like what they are.
 */
const Air = () => {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const canvas = ref.current!;
        const g = canvas.getContext('2d');
        if (!g) return;
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const N = window.innerWidth < 768 ? 150 : 360;
        const dots = Array.from({ length: N }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, d: 0.25 + Math.random() ** 1.6 * 1.15, s: Math.random() * 6.283, t: Math.random(), l: 1.6 + Math.random() * 3 }));
        let w = 0;
        let h = 0;
        const resize = () => {
            const d = Math.min(window.devicePixelRatio, 1.5);
            w = canvas.clientWidth;
            h = canvas.clientHeight;
            canvas.width = w * d;
            canvas.height = h * d;
            g.setTransform(d, 0, 0, d, 0, 0);
        };
        /* Dashes of about the same light and width are painted together. */
        const LIGHTS = 14;
        const WIDTHS = 5;
        const wrap = (v: number) => (v > 1.12 ? v - 2.24 : v < -1.12 ? v + 2.24 : v);
        const draw = (dt: number) => {
            g.clearRect(0, 0, w, h);
            g.lineCap = 'round';
            const calm = 1 - air.snow * 0.55;
            const batch: (Path2D | undefined)[] = [];
            for (const p of dots) {
                /* Speed over the screen, nearer dashes faster. */
                const vx = (-air.x * 2 * p.d + p.x * air.z * p.d * 0.9 + p.y * (h / w) * air.r) * calm + Math.sin(p.s + p.y * 3) * 0.03 * (0.4 + air.snow);
                const vy = (-air.y * 2 * p.d + p.y * air.z * p.d * 0.9 - p.x * (w / h) * air.r) * calm + 0.022 * p.d + air.snow * 0.2 * p.d;
                p.x += vx * dt;
                p.y += vy * dt;
                /* Each has a short life and starts again anywhere, or a long
                   dive would sweep them all into the corners. */
                p.t += (dt / p.l) * (1 + Math.min(4, Math.abs(air.z) * 0.9));
                if (p.t >= 1) { p.t = 0; p.x = Math.random() * 2.2 - 1.1; p.y = Math.random() * 2.2 - 1.1; }
                p.x = wrap(p.x);
                p.y = wrap(p.y);
                const x = (p.x * 0.5 + 0.5) * w;
                const y = (p.y * 0.5 + 0.5) * h;
                const dx = vx * w * 0.028;
                const dy = vy * h * 0.028;
                const long = Math.hypot(dx, dy);
                /* At rest each keeps its own small slant. */
                const rest = Math.max(0, 1 - long / 9) * (2.5 + 6 * p.d) * (1 - air.snow * 0.8);
                const cut = Math.min(1, 150 / Math.max(1, long));
                const light = Math.min(0.85, 0.14 + p.d * 0.3 + air.snow * 0.2) * Math.min(1, Math.sin(p.t * 3.1416) * 1.8);
                const shade = Math.round((light / 0.85) * LIGHTS);
                if (shade <= 0) continue;
                const k = shade * WIDTHS + Math.min(WIDTHS - 1, Math.floor(((p.d - 0.25) / 1.15) * WIDTHS));
                const path = (batch[k] ??= new Path2D());
                path.moveTo(x, y);
                path.lineTo(x - dx * cut + Math.cos(p.s) * rest, y - dy * cut + Math.sin(p.s) * rest);
            }
            batch.forEach((path, k) => {
                if (!path) return;
                const d = 0.25 + (((k % WIDTHS) + 0.5) / WIDTHS) * 1.15;
                g.strokeStyle = `rgba(244,244,246,${((Math.floor(k / WIDTHS) / LIGHTS) * 0.85).toFixed(3)})`;
                g.lineWidth = 0.7 + d * (1 + air.snow * 0.9);
                g.stroke(path);
            });
        };
        let frame = 0;
        let last = 0;
        const tick = (t: number) => {
            frame = requestAnimationFrame(tick);
            draw(Math.min(0.05, (t - (last || t)) / 1000));
            last = t;
        };
        const run = () => { cancelAnimationFrame(frame); last = 0; if (!still && !document.hidden) frame = requestAnimationFrame(tick); };
        resize();
        draw(0);
        run();
        const sizes = new ResizeObserver(() => { resize(); draw(0); });
        sizes.observe(canvas);
        document.addEventListener('visibilitychange', run);
        return () => { cancelAnimationFrame(frame); sizes.disconnect(); document.removeEventListener('visibilitychange', run); };
    }, []);
    return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 h-full w-full" />;
};

export default Air;
