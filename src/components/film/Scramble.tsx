import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*/<>[]';

/**
 * Text that decodes into place from random glyphs, left to right, the first
 * time it is seen. Like a model's output resolving token by token. Writes to
 * the DOM directly; the real text is always in the accessibility tree.
 */
const Scramble: React.FC<{ text: string; className?: string; duration?: number }> = ({
    text,
    className,
    duration = 900,
}) => {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.8 });
    const reduce = useReducedMotion();

    useEffect(() => {
        const node = ref.current;
        if (!node || !inView || reduce) return;
        const start = performance.now();
        let frame = 0;
        const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const settled = Math.floor(t * text.length);
            let out = text.slice(0, settled);
            for (let i = settled; i < text.length; i++) {
                out += text[i] === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            }
            node.textContent = out;
            if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [inView, reduce, text, duration]);

    return (
        <span className={className}>
            <span className="sr-only">{text}</span>
            <span ref={ref} aria-hidden="true">
                {text}
            </span>
        </span>
    );
};

export default Scramble;
