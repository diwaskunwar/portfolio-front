import React, { useEffect, useRef } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

interface CountUpProps {
    to: number;
    duration?: number;
    /** Printed before the number, e.g. "~". */
    prefix?: string;
    /** Printed after the number, e.g. "+" or "%". */
    suffix?: string;
    className?: string;
}

/**
 * Counts to a value once it scrolls into view.
 *
 * Writes to the DOM node directly from the animation frame rather than through
 * state, so a two second count does not cost ~120 React renders.
 */
const CountUp: React.FC<CountUpProps> = ({ to, duration = 1.6, prefix = '', suffix = '', className }) => {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.6 });
    const reduce = useReducedMotion();

    useEffect(() => {
        const node = ref.current;
        if (!node) return;

        if (reduce || !inView) {
            node.textContent = `${prefix}${reduce ? to.toLocaleString() : '0'}${suffix}`;
            return;
        }

        const controls = animate(0, to, {
            duration,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (value) => {
                node.textContent = `${prefix}${Math.round(value).toLocaleString()}${suffix}`;
            },
        });

        return () => controls.stop();
    }, [inView, to, duration, reduce, prefix, suffix]);

    return <span ref={ref} className={className}>{`${prefix}0${suffix}`}</span>;
};

export default CountUp;
