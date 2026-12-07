import { motion, useReducedMotion } from 'framer-motion';

const LEAVES = [
    [29, 67, -35],
    [21, 57, -50],
    [15, 46, -65],
    [13, 34, -82],
    [15, 23, -98],
    [19, 13, -112],
] as const;

/**
 * One laurel branch, mirrored for the right side. With `grow`, the leaves
 * unfold from the base up the first time the branch is seen.
 */
export const LaurelBranch: React.FC<{ flip?: boolean; className?: string; grow?: boolean }> = ({
    flip,
    className = 'h-14 w-7 md:h-16 md:w-8',
    grow,
}) => {
    const reduce = useReducedMotion();
    const animate = grow && !reduce;
    return (
        <svg
            viewBox="0 0 40 80"
            aria-hidden="true"
            className={`shrink-0 text-foreground/55 ${className}`}
            style={flip ? { transform: 'scaleX(-1)' } : undefined}
        >
            <motion.path
                d="M34 76 C 12 62, 6 32, 22 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                initial={animate ? { pathLength: 0 } : false}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            />
            {LEAVES.map(([cx, cy, r], i) => (
                <motion.ellipse
                    key={cy}
                    cx={cx}
                    cy={cy}
                    rx="7"
                    ry="2.8"
                    transform={`rotate(${r} ${cx} ${cy})`}
                    fill="currentColor"
                    initial={animate ? { opacity: 0 } : false}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: 0.25 + i * 0.09 }}
                />
            ))}
        </svg>
    );
};
