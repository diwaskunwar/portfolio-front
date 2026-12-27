import { useMemo, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { useStop } from '@/flight/state';
import { Frame } from './parts';

const LINE = ['Every', 'value', 'knows', 'its', 'source', 'and', 'its', 'place.'];
/* Where each lies before it is put in order: across, down, turn, size. */
const MESS = [[31, 24, -28, 0.7], [-34, -27, 19, 1.25], [24, -30, 34, 0.62], [-38, 22, -14, 1.1], [38, -6, 62, 1.5], [-12, 33, 21, 0.75], [9, -34, -41, 0.95], [-27, 6, 48, 0.8]];
const NOISE = ['?', '0.0', '…', 'or', '//', 'maybe', '%', 'n/a', '¿', 'about', '~', '404', 'if', '##', 'some', '±'];

const Word = ({ text, i, order }: { text: string; i: number; order: MotionValue<number> }) => {
    const [x, y, r, s] = MESS[i];
    const pull = useMotionValue(0);
    const back = useSpring(pull, { stiffness: 85, damping: 13 });
    /* 1 is lost in the mess, 0 is in its place. */
    const lost = useTransform([order, back] as MotionValue<number>[], ([o, b]: number[]) => {
        const t = Math.min(1, Math.max(0, (o - 0.06 - i * 0.048) / 0.34));
        return Math.max((1 - t) ** 3, b);
    });
    const tx = useTransform(lost, (v) => `${x * v}vw`);
    const ty = useTransform(lost, (v) => `${y * v}vh`);
    const rotate = useTransform(lost, (v) => r * v);
    const scale = useTransform(lost, (v) => 1 + (s - 1) * v);
    const opacity = useTransform(lost, (v) => 1 - 0.55 * Math.min(1, v));
    const ghost = useTransform(back, (v) => Math.min(0.2, v * 0.3));
    const go = () => { pull.set(1); window.setTimeout(() => pull.set(0), 620); };
    return (
        <span className="relative inline-block" onPointerEnter={(e) => e.pointerType === 'mouse' && go()} onClick={go}>
            <motion.span aria-hidden="true" style={{ opacity: ghost }} className="absolute inset-0">{text}</motion.span>
            <motion.span style={{ x: tx, y: ty, rotate, scale, opacity }} className="inline-block will-change-transform">{text}</motion.span>
        </span>
    );
};

const Speck = ({ text, i, order }: { text: string; i: number; order: MotionValue<number> }) => {
    const at = useMemo(() => ({ x: ((i * 61) % 97) - 48, y: ((i * 37) % 83) - 41, r: ((i * 53) % 120) - 60, s: 0.9 + ((i * 7) % 5) * 0.42 }), [i]);
    const o = useTransform(order, [0, 0.12 + i * 0.02, 0.3 + i * 0.022], [0.32, 0.32, 0]);
    const y = useTransform(order, [0, 0.5], [`${at.y}vh`, `${at.y + 34}vh`]);
    return <motion.span aria-hidden="true" style={{ x: `${at.x}vw`, y, rotate: at.r, opacity: o, fontSize: `${at.s}em` }} className="absolute left-1/2 top-1/2">{text}</motion.span>;
};

/** A mess that puts itself in order. Touch a word to see where it was. */
const Sorted = () => {
    const { progress } = useStop();
    const after = useTransform(progress, [0.7, 0.85], [0, 1]);
    const [touched, setTouched] = useState(false);
    return (
        <Frame className="relative max-w-6xl">
            <div className="pointer-events-none absolute inset-0 text-[clamp(1.1rem,2vw,1.9rem)] font-medium">{NOISE.map((n, i) => <Speck key={n} text={n} i={i} order={progress} />)}</div>
            <p aria-label={LINE.join(' ')} onPointerEnter={() => setTouched(true)} className="relative mx-auto flex max-w-[7.7em] cursor-default flex-wrap justify-center gap-x-[0.24em] text-[clamp(2.9rem,min(9.4vw,17vh),9rem)] font-medium leading-[0.98] tracking-[-0.05em]">
                {LINE.map((w, i) => <Word key={i} text={w} i={i} order={progress} />)}
            </p>
            <motion.div style={{ opacity: after }} className="relative">
                <p className="mx-auto mt-9 max-w-[38ch] text-balance text-[clamp(1.15rem,2.1vw,1.8rem)] font-medium leading-snug tracking-[-0.02em]">I built agents for the pharmaceutical industry, where a true number in the wrong place is still wrong.</p>
                <p className="mt-4 text-lg text-muted-foreground">{touched ? 'It always finds its way back.' : 'Touch a word.'}</p>
            </motion.div>
        </Frame>
    );
};

export default Sorted;
