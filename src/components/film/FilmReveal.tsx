import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useWide } from '@/lib/useWide';

/**
 * Brings a section on like a shot coming into frame: it rises, scales up to
 * full size and fades in, locked to the scroll so it moves with the reader's
 * hand rather than on a timer. Transform and opacity only, so it stays on the
 * compositor and never stutters.
 *
 * That is for a wheel or trackpad, where the scroll is smoothed. A touch
 * scroll runs ahead of script, so a section whose position follows it lags
 * a frame behind the finger and shivers. Below `lg` the section comes on
 * once, on a timer, when it enters.
 */
const FilmReveal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const reduce = useReducedMotion();
    const wide = useWide();
    return reduce ? <div>{children}</div> : wide ? <Scrubbed>{children}</Scrubbed> : <OneShot>{children}</OneShot>;
};

const OneShot: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
    >
        <span aria-hidden="true" className="absolute inset-x-6 top-0 h-px bg-ember/60 sm:inset-x-10" />
        {children}
    </motion.div>
);

const Scrubbed: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.3'] });
    const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
    const y = useTransform(scrollYProgress, [0, 1], [90, 0]);
    const opacity = useTransform(scrollYProgress, [0, 0.6], [0, 1]);
    const rule = useTransform(scrollYProgress, [0.3, 1], [0, 1]);

    return (
        <motion.div ref={ref} style={{ scale, y, opacity }} className="relative origin-top will-change-transform">
            <motion.span
                aria-hidden="true"
                style={{ scaleX: rule }}
                className="absolute inset-x-6 top-0 h-px origin-left bg-ember/60 sm:inset-x-10"
            />
            {children}
        </motion.div>
    );
};

export default FilmReveal;
