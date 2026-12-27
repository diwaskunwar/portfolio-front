import { useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useMotionValueEvent } from 'framer-motion';
import { EASE, useStop } from '@/flight/state';
import { Frame } from './parts';

/* Each word does what it says. The line under it is the trade, in general. */
const WORDS = [
    { word: 'talk', act: 'w-talk', says: 'Chat systems and bots.' },
    { word: 'listen', act: 'w-listen', says: 'Voice, in both directions.' },
    { word: 'find', act: 'w-find', says: 'RAG: the right page first, then the answer.' },
    { word: 'learn', act: 'w-learn', says: 'Language models, tuned on one field at a time.' },
    { word: 'remember', act: 'w-remember', says: 'Qdrant, MongoDB, MinIO, Redis.' },
    { word: 'scale', act: 'w-scale', says: 'Kubernetes, Docker, Ray.' },
    { word: 'stay up', act: 'w-stay', says: 'Backends and models, shipped with Jenkins and kept alive.' },
];

/** What he taught the machines at Next AI, one verb at a time. */
const Taught = () => {
    const { progress } = useStop();
    const [i, setI] = useState(0);
    useMotionValueEvent(progress, 'change', (p) => setI(Math.min(WORDS.length - 1, Math.floor(p * WORDS.length))));
    const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (still) {
        return (
            <Frame>
                <p className="text-3xl font-medium">I taught it to</p>
                <ul className="mt-6 space-y-3 text-lg">{WORDS.map((w) => <li key={w.word}><strong className="font-medium">{w.word}.</strong> {w.says}</li>)}</ul>
            </Frame>
        );
    }
    const { word, act, says } = WORDS[i];
    return (
        <Frame className="max-w-none">
            <p className="sr-only">I taught it to {WORDS.map((w) => `${w.word}: ${w.says}`).join(' ')}</p>
            <div aria-hidden="true">
                <p className="text-[clamp(1.6rem,3.8vw,3.6rem)] font-medium tracking-[-0.04em] text-muted-foreground">I taught it to</p>
                <div className="relative mt-2 h-[clamp(8rem,min(27vw,44vh),27rem)]">
                    <AnimatePresence initial={false}>
                        <motion.div
                            key={word}
                            initial={{ opacity: 0, y: '55%', scale: 0.86 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: '-55%', scale: 1.1 }}
                            transition={{ duration: 0.55, ease: EASE }}
                            className={`act absolute inset-0 flex items-center justify-center whitespace-pre font-medium leading-none tracking-[-0.055em] ${word.length > 7 ? 'text-[clamp(4.2rem,min(18vw,34vh),18rem)]' : word.length > 5 ? 'text-[clamp(5rem,min(22vw,38vh),21rem)]' : 'text-[clamp(6rem,min(25vw,42vh),24rem)]'} ${act}`}
                        >
                            {act === 'w-scale' && [3, 2, 1].map((k) => <span key={k} className="many" style={{ '--k': k } as CSSProperties}>{word}</span>)}
                            {[...word].map((c, k) => <span key={k} data-c={c} style={{ '--i': k } as CSSProperties}>{c}</span>)}
                        </motion.div>
                    </AnimatePresence>
                </div>
                <div className="relative mt-3 h-16 text-[clamp(1.15rem,2.1vw,1.9rem)] font-medium leading-tight tracking-[-0.025em]">
                    <AnimatePresence initial={false}>
                        <motion.p key={says} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.4, ease: EASE }} className="absolute inset-x-0 text-balance">{says}</motion.p>
                    </AnimatePresence>
                </div>
                <div className="mx-auto mt-3 flex w-40 gap-1.5">{WORDS.map((w, k) => <span key={w.word} className={`h-[3px] flex-1 transition-colors duration-300 ${k <= i ? 'bg-foreground' : 'bg-foreground/20'}`} />)}</div>
            </div>
        </Frame>
    );
};

export default Taught;
