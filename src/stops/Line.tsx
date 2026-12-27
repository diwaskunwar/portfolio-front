import { motion, useTransform, type MotionValue } from 'framer-motion';
import { useStop } from '@/flight/state';

const WORDS: [string, string?][] = [
    ['I'], ['take'], ['messy'], ['data,', 'bg-sky-400/90'], ['train'], ['it'], ['into'], ['models,', 'bg-ember'], ['wrap'], ['them'], ['in'],
    ['products,', 'bg-violet-400/90'], ['and'], ['keep'], ['them'], ['running'], ['for'], ['people.', 'bg-lime-300'],
];

const Word = ({ i, text, pill, p }: { i: number; text: string; pill?: string; p: MotionValue<number> }) => {
    const from = 0.02 + (i / WORDS.length) * 0.84;
    const opacity = useTransform(p, [from, from + 0.045], [0.15, 1]);
    const fill = useTransform(p, [from, from + 0.07], [0, 1]);
    const color = useTransform(fill, (f) => (f > 0.6 ? '#0a0a0c' : '#f4f4f6'));
    if (!pill) return <motion.span style={{ opacity }}>{text} </motion.span>;
    return (
        <>
            <motion.span style={{ opacity }} className="relative inline-block rounded-full px-[0.3em]">
                <motion.span aria-hidden="true" style={{ scaleX: fill }} className={`absolute inset-0 -z-10 origin-left rounded-full ${pill}`} />
                <motion.span style={{ color }}>{text}</motion.span>
            </motion.span>{' '}
        </>
    );
};

/** What he does, in one sentence that lights up as it is travelled. */
const Line = () => {
    const { progress } = useStop();
    return (
        <p className="isolate mx-auto w-full max-w-6xl px-6 text-[clamp(2.3rem,6vw,5.75rem)] font-medium leading-[1.14] tracking-[-0.035em]">
            <span className="sr-only">{WORDS.map(([w]) => w).join(' ')}</span>
            <span aria-hidden="true">{WORDS.map(([w, pill], i) => <Word key={i} i={i} text={w} pill={pill} p={progress} />)}</span>
        </p>
    );
};

export default Line;
