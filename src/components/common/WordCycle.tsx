import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

const EASE = [0.16, 1, 0.3, 1] as const;

interface WordCycleProps {
    /** Phrases shown in turn. The last one is the one that stays for reduced motion. */
    phrases: readonly string[];
    /** Milliseconds each phrase stays on screen. */
    interval?: number;
    /** Milliseconds before the first swap, so the opening phrase is read. */
    startDelay?: number;
    className?: string;
}

/**
 * One slot, many claims. Each phrase rides up out of a mask and the next
 * rides in behind it, so the range of work reads as a sequence rather than
 * a list nobody finishes.
 *
 * Screen readers get every phrase once, as plain text, instead of a live
 * region announcing a new sentence every few seconds.
 */
const WordCycle: React.FC<WordCycleProps> = ({
    phrases,
    interval = 2400,
    startDelay = 1400,
    className,
}) => {
    const reduce = useReducedMotion();
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (reduce || phrases.length < 2) return;
        let timer: number | undefined;
        const start = window.setTimeout(() => {
            setIndex((i) => (i + 1) % phrases.length);
            timer = window.setInterval(
                () => setIndex((i) => (i + 1) % phrases.length),
                interval,
            );
        }, startDelay);
        return () => {
            window.clearTimeout(start);
            window.clearInterval(timer);
        };
    }, [reduce, phrases.length, interval, startDelay]);

    const shown = reduce ? phrases[phrases.length - 1] : phrases[index];

    return (
        <span className={cn('relative block', className)}>
            <span className="sr-only">{phrases.join(', ')}</span>
            <span aria-hidden="true" className="relative block overflow-hidden pb-[0.1em]">
                <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                        key={shown}
                        className="block"
                        initial={{ y: '105%', opacity: 0 }}
                        animate={{ y: '0%', opacity: 1 }}
                        exit={{ y: '-105%', opacity: 0 }}
                        transition={{ duration: 0.55, ease: EASE }}
                    >
                        {shown}
                    </motion.span>
                </AnimatePresence>
            </span>
        </span>
    );
};

export default WordCycle;
