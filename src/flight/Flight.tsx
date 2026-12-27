import { memo, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { motionValue, type MotionValue } from 'framer-motion';
import { fetchLate } from './late';
import { TITLE } from './look';
import { air, pilot, StopContext } from './state';

export interface Place {
    id: string;
    /** Name in the menu. */
    name?: string;
    node: ReactNode;
    /** Where it lies from the one before, in screens across and down. */
    to?: [number, number];
    /** How large it is beside the one before: under 1 dives, over 1 pulls back. */
    size?: number;
    /** How far the ground turns on the way, in degrees. */
    turn?: number;
    /** Scroll spent there, and on the way to the next. Hundredths of a screen. */
    stay?: number;
    way?: number;
    /** Seconds it takes at least to scroll through it. More for a place with
        several things to show one after another. */
    least?: number;
    /** How far into it the menu lands, 0 to 1. */
    land?: number;
    snow?: boolean;
    /** Opens a chapter. Its name shrinks to the top and stays to the end. */
    title?: string;
    /** Set beside the name while it stays. */
    meta?: string;
    /** Belongs to no chapter, and ends the one before. */
    open?: boolean;
    /** Passed without stopping. */
    run?: boolean;
    /** Fills the screen and looks after its own way out. */
    raw?: boolean;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
/* Never quite still at either end, so one move runs into the next. */
const glide = (t: number) => 0.1 * t + 0.9 * t * t * t * (t * (t * 6 - 15) + 10);
/* How fast the camera may be made to go between places, in hundredths of a
   screen a second, how much of a turn of the wheel counts, and how long the
   camera goes on after the hand stops, in seconds. */
const FAST = 170;
const TOUCHY = 1.15;
const CARRY = 0.5;
const STAY = 24;
const WAY = 42;

const Spot = memo(({ place, built, active, still, progress, hold }: { place: Place; built: boolean; active: boolean; still: boolean; progress: MotionValue<number>; hold: (el: HTMLElement | null) => void }) => {
    const value = useMemo(() => ({ active: active || still, progress }), [active, still, progress]);
    return (
        <section id={`at-${place.id}`} ref={hold} aria-label={place.name} className={still ? 'relative flex min-h-[55svh] items-center justify-center py-14' : `absolute inset-0 flex items-center justify-center ${active ? '' : 'pointer-events-none'}`} style={still ? undefined : { visibility: 'hidden' }}>
            {built && <StopContext.Provider value={value}><Suspense fallback={null}>{place.node}</Suspense></StopContext.Provider>}
        </section>
    );
});
Spot.displayName = 'Spot';

/**
 * One world and one camera. Everything on the page lies somewhere on the same
 * ground, at its own size and angle, and scrolling moves the camera over it:
 * down, along, up, into something small, back out of it, round. There are no
 * scenes to change between, so nothing cuts or fades to anything.
 *
 * With reduced motion the same places are an ordinary page.
 */
const Flight = ({ places }: { places: Place[] }) => {
    const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [at, setAt] = useState(0);
    /* The first screens are built at once, the rest while nothing else is
       going on, so the page can be used straight away. */
    const [built, setBuilt] = useState(still ? places.length : 3);
    const survey = useRef(() => {});
    const spots = useRef<(HTMLElement | null)[]>([]);
    const bar = useRef<HTMLDivElement>(null);
    const progress = useMemo(() => places.map(() => motionValue(0)), [places]);
    const holds = useMemo(() => places.map((_, i) => (el: HTMLElement | null) => { spots.current[i] = el; }), [places]);

    /* When the camera reaches each place, and when it leaves. */
    const times = useMemo(() => {
        let t = 0;
        return places.map((p) => {
            const from = t;
            const till = from + (p.stay ?? STAY);
            t = till + (p.way ?? WAY);
            return { from, till, next: t };
        });
    }, [places]);
    const total = times[times.length - 1].till;
    const chapters = useMemo(() => places.flatMap((p, from) => {
        if (!p.title) return [];
        const next = places.findIndex((q, j) => j > from && (q.title || q.open));
        return [{ name: p.title, meta: p.meta, from, to: (next < 0 ? places.length : next) - 1 }];
    }), [places]);
    const names = useRef<(HTMLElement | null)[]>([]);
    const docks = useRef<(HTMLElement | null)[]>([]);

    useEffect(() => {
        const n = places.length;
        const go = (i: number, soft: boolean) => {
            if (still) spots.current[i]?.scrollIntoView();
            else window.scrollTo({ top: ((times[i].from + (i ? (times[i].till - times[i].from) * (places[i].land ?? 0.35) : 0)) / 100) * window.innerHeight, behavior: soft ? 'smooth' : 'instant' });
        };
        if (still) {
            pilot.flyTo = (id) => go(places.findIndex((p) => p.id === id), false);
            progress.forEach((p) => p.set(1));
            return;
        }

        /* Lay the ground out in pixels. Sizes multiply and angles add up. */
        let w = 1;
        let h = 1;
        let land: { x: number; y: number; k: number; a: number }[] = [];
        let rests: number[] = [];
        let sizes: number[] = [];
        const lay = () => {
            w = window.innerWidth;
            h = window.innerHeight;
            let x = 0;
            let y = 0;
            let k = 1;
            let a = 0;
            land = places.map((p, i) => {
                if (i) {
                    const [dx, dy] = p.to ?? [0, 0];
                    /* Measured along the ground as it lies at the last place. */
                    const c = Math.cos(a);
                    const s = Math.sin(a);
                    x += (dx * w * c - dy * h * s) * k;
                    y += (dx * w * s + dy * h * c) * k;
                    k *= p.size ?? 1;
                    a += ((p.turn ?? 0) * Math.PI) / 180;
                }
                return { x, y, k, a };
            });
            sizes = chapters.map((_, j) => (names.current[j] ? parseFloat(getComputedStyle(names.current[j]!).fontSize) : 72));
            /* How far above the middle each opening name stands. */
            rests = chapters.map((c) => {
                const spot = spots.current[c.from];
                const el = spot?.querySelector<HTMLElement>('[data-title]');
                if (!spot || !el) return 0;
                let top = el.offsetHeight / 2;
                for (let e: HTMLElement | null = el; e && e !== spot; e = e.offsetParent as HTMLElement | null) top += e.offsetTop;
                return top - spot.offsetHeight / 2;
            });
        };
        survey.current = lay;
        lay();
        void document.fonts.ready.then(lay);

        const read = () => (window.scrollY / window.innerHeight) * 100;
        let pos = read();
        let by: 'wheel' | 'touch' | '' = '';
        /* The fastest the camera may go where it is: slow at a place, quicker
           on the way, and slowing down before the next one is reached. */
        const pace = places.map((p, i) => Math.min(FAST, (times[i].till - times[i].from) / (p.least ?? (p.run ? 0.13 : 0.32))));
        const limit = () => {
            const i = Math.max(0, times.findIndex((s) => pos < s.next || s === times[n - 1]));
            if (pos <= times[i].till || i === n - 1) return pace[i];
            return Math.min(places[i].run ? 90 : FAST, pace[i] + (pos - times[i].till) * 5, pace[i + 1] + (times[i].next - pos) * 5);
        };
        const ahead = () => Math.max(7, limit() * CARRY);
        let aim = window.scrollY;
        let now = -1;
        let drawn = -1;
        let frame = 0;
        let last = 0;
        const point = { x: 0, y: 0, gx: 0, gy: 0 };
        let old: { x: number; y: number; k: number; a: number } | null = null;

        const tick = (t: number) => {
            frame = requestAnimationFrame(tick);
            const dt = Math.min(0.05, (t - (last || t)) / 1000);
            last = t;
            if (by === 'wheel' && Math.abs(read() - pos) > ahead() + 1) { aim = lead(window.scrollY); window.scrollTo({ top: aim, behavior: 'instant' }); }
            const goal = Math.min(total, read());
            const step = (goal - pos) * (1 - Math.exp(-dt * 6.5));
            /* By wheel or finger nothing is flown past too fast to be seen.
               The menu, the keys and the scroll bar go straight there. */
            const most = limit();
            pos += by ? Math.max(-most * dt, Math.min(most * dt, step)) : step;
            /* Arrived. Without this it would creep, and redraw, for seconds. */
            if (Math.abs(goal - pos) < 0.004) pos = goal;
            point.x += (point.gx - point.x) * (1 - Math.exp(-dt * 3));
            point.y += (point.gy - point.y) * (1 - Math.exp(-dt * 3));

            let i = 0;
            while (i < n - 1 && pos >= times[i].next) i++;
            const t01 = i < n - 1 ? clamp((pos - times[i].till) / (times[i].next - times[i].till)) : 0;
            const f = places[i].run && places[i + 1]?.run ? t01 : glide(t01);
            const a = land[i];
            const b = land[Math.min(n - 1, i + 1)];
            const ratio = b.k / a.k;
            /* Diving or pulling back, the path has to follow the size, or
               the target would slide away before it is reached. */
            const g = Math.abs(ratio - 1) < 0.02 ? f : (ratio ** f - 1) / (ratio - 1);
            const cam = { x: a.x + (b.x - a.x) * g, y: a.y + (b.y - a.y) * g, k: a.k * ratio ** f, a: a.a + (b.a - a.a) * f };
            /* While it stays, it is still drifting closer. */
            const stay = clamp((pos - times[i].from) / Math.max(1, times[i].till - times[i].from));
            const lens = 1 + 0.035 * (stay - f);

            if (old && dt > 0) {
                const e = 1 - Math.exp(-dt * 9);
                const c = Math.cos(-cam.a);
                const s = Math.sin(-cam.a);
                const vx = (cam.x - old.x) / cam.k / dt;
                const vy = (cam.y - old.y) / cam.k / dt;
                const flat = Math.abs(ratio - 1) < 0.02 ? 1 : 0;
                air.x += (((vx * c - vy * s) / w) * flat - air.x) * e;
                air.y += (((vx * s + vy * c) / h) * flat - air.y) * e;
                air.z += (Math.log(old.k / cam.k) / dt - air.z) * e;
                air.r += ((cam.a - old.a) / dt - air.r) * e;
            }
            old = cam;

            const c = Math.cos(-cam.a);
            const s = Math.sin(-cam.a);
            for (let j = 0; j < n; j++) {
                const el = spots.current[j];
                if (!el) continue;
                /* The path crosses itself; only what is next to the camera in
                   the story is there to be seen. */
                const apart = Math.abs(j - i - f);
                if (apart > (places[j].run ? 2.35 : 1.35)) { if (el.style.visibility !== 'hidden') { el.style.visibility = 'hidden'; el.style.willChange = ''; el.setAttribute('data-away', ''); } continue; }
                const l = land[j];
                const size = (l.k / cam.k) * lens;
                const rx = ((l.x - cam.x) / cam.k) * lens;
                const ry = ((l.y - cam.y) / cam.k) * lens;
                const x = rx * c - ry * s;
                const y = rx * s + ry * c;
                const far = Math.max(Math.abs(x) / w, Math.abs(y) / h);
                const raw = places[j].raw;
                const near = raw ? 1 - smooth((i > j ? 1 : f) * 1.6 - 0.5) : (1 - (places[j].run ? 0.72 : 0.8) * smooth((far - 0.22) / 0.5)) * (1 - smooth((far - 1) / 0.6)) * smooth((size - 0.24) / 0.4) * (1 - smooth((size - 1.35) / 1.5)) * (1 - smooth((apart - (places[j].run ? 1.9 : 0.98)) / 0.35));
                const seen = near > 0.015;
                /* Only what is on screen gets a layer of its own. */
                if (el.style.visibility !== (seen ? 'visible' : 'hidden')) { el.style.visibility = seen ? 'visible' : 'hidden'; el.style.willChange = seen ? 'transform' : ''; el.toggleAttribute('data-away', !seen); }
                if (!seen) continue;
                const shown = String(+near.toFixed(3));
                if (el.style.opacity !== shown) el.style.opacity = shown;
                progress[j].set(raw ? clamp((pos - times[j].from) / (times[j].next - times[j].from)) : clamp((pos - times[j].from) / Math.max(1, times[j].till - times[j].from)));
                if (raw) continue;
                el.style.transform = `translate3d(${(x - point.x * w * 0.008).toFixed(2)}px,${(y - point.y * h * 0.008 + Math.sin(t / 2400 + j) * 3).toFixed(2)}px,0) rotate(${(l.a - cam.a).toFixed(4)}rad) scale(${size.toFixed(4)})`;
            }
            /* The chapter's name: part of its first place, then the heading. */
            const c01 = i + f;
            const set = (el: HTMLElement, key: 'visibility' | 'opacity', v: string) => { if (el.style[key] !== v) el.style[key] = v; };
            chapters.forEach((ch, j) => {
                const name = names.current[j];
                const dock = docks.current[j];
                if (!name || !dock) return;
                const near = c01 > ch.from - 1.3 && c01 < ch.from + 1;
                set(name, 'visibility', near ? 'visible' : 'hidden');
                if (near) {
                    const l = land[ch.from];
                    const size = (l.k / cam.k) * lens;
                    if (c01 <= ch.from) {
                        const rx = ((l.x - cam.x) / cam.k) * lens;
                        const ry = ((l.y - cam.y) / cam.k) * lens;
                        const a = l.a - cam.a;
                        const off = rests[j] * size;
                        name.style.transform = `translate3d(${(rx * c - ry * s - off * Math.sin(a) - point.x * w * 0.008).toFixed(2)}px,${(rx * s + ry * c + off * Math.cos(a) - point.y * h * 0.008 + Math.sin(t / 2400 + ch.from) * 3).toFixed(2)}px,0) rotate(${a.toFixed(4)}rad) scale(${size.toFixed(4)})`;
                        name.style.opacity = spots.current[ch.from]?.style.opacity ?? '0';
                    } else {
                        const g = f;
                        const small = Math.min(0.42, 30 / sizes[j]);
                        const y = rests[j] + (46 - h / 2 - rests[j]) * g;
                        name.style.transform = `translate3d(${(-point.x * w * 0.008 * (1 - g)).toFixed(2)}px,${y.toFixed(2)}px,0) scale(${(1 + (small - 1) * g).toFixed(4)})`;
                        name.style.opacity = (1 - smooth((g - 0.72) / 0.26)).toFixed(3);
                    }
                }
                const on = smooth((c01 - ch.from - 0.7) / 0.28) * (1 - smooth((c01 - ch.to - 0.05) / 0.4));
                set(dock, 'opacity', String(+on.toFixed(3)));
                set(dock, 'visibility', on > 0.01 ? 'visible' : 'hidden');
            });
            const front = f > 0.5 ? i + 1 : i;
            air.snow += ((places[front].snow ? 1 : 0) - air.snow) * (1 - Math.exp(-dt * 2.2));
            if (bar.current && pos !== drawn) { drawn = pos; bar.current.style.transform = `scaleX(${clamp(pos / total)})`; }
            if (front !== now) { now = front; setAt(front); }
        };
        /* Keep the page itself from running on ahead of the camera. */
        const lead = (y: number) => {
            const u = window.innerHeight / 100;
            return Math.max(0, Math.min(document.documentElement.scrollHeight - window.innerHeight, Math.min((pos + ahead()) * u, Math.max((pos - ahead()) * u, y))));
        };
        /* A trackpad goes on sending scroll, less and less of it, after the
           fingers are lifted. That tail is not counted. */
        const push = { when: 0, last: 0, peak: 0 };
        const coasting = (e: WheelEvent) => {
            const d = Math.abs(e.deltaY);
            if (e.timeStamp - push.when > 150 || d > push.last * 1.2 + 1) push.peak = d;
            push.when = e.timeStamp;
            push.last = d;
            push.peak = Math.max(push.peak, d);
            return d < push.peak * 0.45;
        };
        const onWheel = (e: WheelEvent) => {
            if (e.ctrlKey || e.metaKey || !e.cancelable || Math.abs(e.deltaX) > Math.abs(e.deltaY) || document.querySelector('dialog[open]')) return;
            e.preventDefault();
            by = 'wheel';
            if (coasting(e)) return;
            const from = Math.abs(aim - window.scrollY) < 2 ? aim : window.scrollY;
            aim = lead(from + e.deltaY * TOUCHY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1));
            window.scrollTo({ top: aim, behavior: 'instant' });
        };
        const onTouch = () => { by = 'touch'; };
        /* A flick on a phone cannot be held back, so what is left of it when
           it ends is dropped. */
        let rest = 0;
        const onScroll = () => {
            if (by !== 'touch') return;
            window.clearTimeout(rest);
            rest = window.setTimeout(() => {
                const to = lead(window.scrollY);
                if (by === 'touch' && !fingers && Math.abs(to - window.scrollY) > 2) window.scrollTo({ top: to, behavior: 'instant' });
            }, 140);
        };
        let fingers = 0;
        const onFingers = (e: TouchEvent) => { fingers = e.touches.length; if (!fingers) onScroll(); };
        const direct = () => { by = ''; };
        const onDown = (e: PointerEvent) => { if (e.pointerType === 'mouse') direct(); };
        pilot.flyTo = (id) => { const k = places.findIndex((p) => p.id === id); if (k >= 0) { direct(); go(k, false); } };
        pilot.at = () => places[Math.max(0, now)].id;
        pilot.on = () => { direct(); go(Math.min(n - 1, now + 1), true); };
        frame = requestAnimationFrame(tick);
        const onMove = (e: PointerEvent) => {
            if (e.pointerType !== 'mouse') return;
            point.gx = (e.clientX / w) * 2 - 1;
            point.gy = (e.clientY / h) * 2 - 1;
        };
        const onHide = () => { cancelAnimationFrame(frame); last = 0; if (!document.hidden) frame = requestAnimationFrame(tick); };
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('resize', lay);
        window.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('touchmove', onTouch, { passive: true });
        window.addEventListener('touchstart', onFingers, { passive: true });
        window.addEventListener('touchend', onFingers, { passive: true });
        window.addEventListener('touchcancel', onFingers, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('keydown', direct);
        window.addEventListener('pointerdown', onDown);
        document.addEventListener('visibilitychange', onHide);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('pointermove', onMove);
            window.clearTimeout(rest);
            window.removeEventListener('resize', lay);
            window.removeEventListener('wheel', onWheel);
            window.removeEventListener('touchmove', onTouch);
            window.removeEventListener('touchstart', onFingers);
            window.removeEventListener('touchend', onFingers);
            window.removeEventListener('touchcancel', onFingers);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('keydown', direct);
            window.removeEventListener('pointerdown', onDown);
            document.removeEventListener('visibilitychange', onHide);
        };
    }, [chapters, places, progress, still, times, total]);

    useEffect(() => {
        if (built >= places.length) { survey.current(); return; }
        const more = () => { fetchLate(); setBuilt((n) => n + 2); };
        if (!window.requestIdleCallback) { const id = window.setTimeout(more, 50); return () => window.clearTimeout(id); }
        const id = window.requestIdleCallback(more, { timeout: 400 });
        return () => window.cancelIdleCallback(id);
    }, [built, places.length]);

    const all = places.map((p, i) => <Spot key={p.id} place={p} built={i < built || Math.abs(i - at) < 3} active={i === at} still={still} progress={progress[i]} hold={holds[i]} />);
    if (still) return <>{all}</>;
    return (
        <div style={{ height: `${total + 100}vh` }} className="relative">
            <div className="sticky top-0 h-[100svh] overflow-hidden">
                {all}
                {chapters.map((c, i) => (
                    <div key={c.from} aria-hidden="true">
                        <div ref={(el) => { names.current[i] = el; }} style={{ visibility: 'hidden', top: '50%', marginTop: '-0.48em' }} className={`pointer-events-none absolute inset-x-0 will-change-transform ${TITLE}`}><span className="absolute inset-x-0 top-1/2 -translate-y-1/2">{c.name}</span><span className="invisible">x</span></div>
                        <div ref={(el) => { docks.current[i] = el; }} style={{ visibility: 'hidden' }} className="pointer-events-none absolute left-0 right-20 top-0 bg-gradient-to-b from-background via-background/85 to-transparent pb-8 pl-20 pt-6 text-center">
                            <p className="text-lg font-medium leading-tight tracking-[-0.025em] md:text-[1.75rem]">{c.name}</p>
                            {c.meta && <p className="mt-1 text-[0.9375rem] leading-snug text-muted-foreground md:text-base">{c.meta}</p>}
                        </div>
                    </div>
                ))}
            </div>
            <div ref={bar} aria-hidden="true" className="fixed inset-x-0 bottom-0 z-20 h-[3px] origin-left scale-x-0 bg-foreground/80" />
        </div>
    );
};

export default Flight;
