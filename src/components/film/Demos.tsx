import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { Brackets } from './FilmChrome';

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Steps a scripted replay forward once it is on screen. Returns the current
 * step and a replay function. Reduced motion jumps straight to the end.
 */
const useScript = (delays: readonly number[], external?: number) => {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.4 });
    const reduce = useReducedMotion();
    const [step, setStep] = useState(0);
    const [run, setRun] = useState(0);

    useEffect(() => {
        if (reduce) {
            setStep(delays.length);
            return;
        }
        if (!inView || external !== undefined) return;
        setStep(0);
        const timers = delays.map((d, i) => window.setTimeout(() => setStep(i + 1), d));
        return () => timers.forEach(window.clearTimeout);
    }, [inView, reduce, run, delays, external]);

    /* Driven by a pinned stage: scroll is the playhead, no timers. */
    if (external !== undefined) {
        return { ref, step: external, replay: undefined, done: external >= delays.length };
    }
    return { ref, step, replay: () => setRun((r) => r + 1), done: step >= delays.length };
};

/** Monitor frame shared by the demos: brackets, title bar, replay. */
const Monitor: React.FC<{
    title: string;
    done: boolean;
    onReplay?: () => void;
    children: React.ReactNode;
    frameRef: React.Ref<HTMLDivElement>;
}> = ({ title, done, onReplay, children, frameRef }) => (
    <div ref={frameRef} className="theme-dark relative rounded-lg border border-border bg-[hsl(240_6%_5%)] p-5 text-foreground shadow-[0_30px_80px_-30px_rgb(0_0_0/0.45)] md:p-7">
        <Brackets className="border-ember/60" />
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-border pb-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-foreground">{title}</span>
            <span className="flex items-center gap-3">
                <span className="label-mono hidden sm:inline">Illustrative replay</span>
                {onReplay && <button
                    type="button"
                    onClick={onReplay}
                    disabled={!done}
                    className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:border-ember/60 hover:text-foreground disabled:opacity-40"
                >
                    <RotateCcw size={11} /> Replay
                </button>}
            </span>
        </div>
        {children}
    </div>
);

/* ----------------------------------------------------------------------- */

const SOURCES = [
    { tag: '[1]', kind: 'Precedent', name: 'Najir', score: 0.94 },
    { tag: '[2]', kind: 'Act', name: 'Ain', score: 0.91 },
    { tag: '[3]', kind: 'Regulation', name: 'Niyamawali', score: 0.87 },
    { tag: '[4]', kind: 'Constitution', name: 'Sambidhan', score: 0.82 },
] as const;

const CITE_DELAYS = [300, 900, 1250, 1600, 1950, 2400, 3300] as const;

/**
 * Agentic retrieval in miniature: a question, the sources it pulls with their
 * scores, then an answer that is only allowed to say what those sources say.
 * Deliberately generic: it shows the shape of the system, not a legal claim.
 */
export const CitationDemo: React.FC<{ step?: number }> = ({ step: external }) => {
    const { ref, step, replay, done } = useScript(CITE_DELAYS, external);
    const [hover, setHover] = useState<string | null>(null);

    return (
        <Monitor title="lex · answer with sources" done={done} onReplay={replay} frameRef={ref}>
            <p className="font-mono text-sm text-foreground">
                <span className="text-ember">?</span> Which sources govern this case, and what do they say?
            </p>

            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
                {step >= 1 ? (step >= 5 ? 'retrieved 4 of 12,408 · hybrid search' : 'retrieving…') : ' '}
            </p>

            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {SOURCES.map((s, i) => (
                    <motion.li
                        key={s.tag}
                        initial={false}
                        animate={step >= i + 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: -16 }}
                        transition={{ duration: 0.45, ease: EASE }}
                        className={`rounded-md border px-3 py-2.5 transition-colors ${hover === s.tag ? 'border-ember bg-ember/10' : 'border-border bg-surface/60'}`}
                    >
                        <div className="flex items-baseline justify-between gap-3">
                            <span className="text-sm text-foreground">
                                <span className="font-mono text-ember">{s.tag}</span> {s.kind}
                                <span className="text-muted-foreground"> · {s.name}</span>
                            </span>
                            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{s.score.toFixed(2)}</span>
                        </div>
                        <div className="mt-2 h-1 overflow-hidden rounded-full bg-border">
                            <motion.div
                                initial={false}
                                animate={{ scaleX: step >= i + 2 ? s.score : 0 }}
                                transition={{ duration: 0.7, ease: EASE }}
                                className="h-full origin-left bg-ember"
                            />
                        </div>
                    </motion.li>
                ))}
            </ul>

            <motion.div
                initial={false}
                animate={step >= 6 ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="mt-5 border-t border-border pt-4 text-[15px] leading-relaxed text-muted-foreground"
            >
                The precedent sets the test{' '}
                <Cite tag="[1]" onHover={setHover} />, the Act defines the term{' '}
                <Cite tag="[2]" onHover={setHover} />, the Regulation sets the procedure{' '}
                <Cite tag="[3]" onHover={setHover} />, and the Constitution bounds all three{' '}
                <Cite tag="[4]" onHover={setHover} />.
                <span className="mt-3 block font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
                    {step >= 7 ? '✓ every claim cited · nothing outside the sources' : ' '}
                </span>
            </motion.div>
        </Monitor>
    );
};

const Cite: React.FC<{ tag: string; onHover: (t: string | null) => void }> = ({ tag, onHover }) => (
    <button
        type="button"
        onPointerEnter={() => onHover(tag)}
        onPointerLeave={() => onHover(null)}
        onFocus={() => onHover(tag)}
        onBlur={() => onHover(null)}
        className="rounded bg-ember/15 px-1 font-mono text-[12px] text-ember"
    >
        {tag}
    </button>
);

/* ----------------------------------------------------------------------- */

const AGENTS = ['planner', 'extract', 'calculate', 'validate', 'cite'] as const;

const TRACE = [
    { agent: 'planner', text: 'plan: 4 steps · 4 sub-agents', t: '0.4s' },
    { agent: 'extract', text: 'read_pdf(spec.pdf) → 42 tables', t: '1.1s' },
    { agent: 'calculate', text: 'recompute 14 figures from source', t: '0.8s' },
    { agent: 'validate', text: 'compare against spec · 14 / 14 match', t: '0.6s' },
    { agent: 'cite', text: 'attach source page to every figure', t: '0.2s' },
    { agent: 'planner', text: 'reverse-trace decision path → audit.json', t: '0.1s' },
] as const;

const TRACE_DELAYS = [400, 1100, 1800, 2500, 3100, 3700, 4400] as const;

/**
 * Multi-agent orchestration in miniature: a planner hands work to sub-agents,
 * each lights up as it runs, and the run ends with an audit trail.
 */
export const AgentTraceDemo: React.FC<{ step?: number }> = ({ step: external }) => {
    const { ref, step, replay, done } = useScript(TRACE_DELAYS, external);
    const active = step >= 1 && step <= TRACE.length ? TRACE[step - 1].agent : null;

    return (
        <Monitor title="hermes · agent trace" done={done} onReplay={replay} frameRef={ref}>
            <p className="font-mono text-sm text-foreground">
                <span className="text-ember">$</span> hermes run "compile stability section" --trace
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
                {AGENTS.map((a) => (
                    <span
                        key={a}
                        className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] transition-all duration-300 ${
                            active === a
                                ? 'border-ember bg-ember text-ember-foreground shadow-[0_0_24px_hsl(var(--ember)/0.6)]'
                                : 'border-border text-muted-foreground'
                        }`}
                    >
                        {a}
                    </span>
                ))}
            </div>

            <ol className="mt-5 space-y-1.5 font-mono text-[12px] sm:text-[13px]">
                {TRACE.map((line, i) => (
                    <motion.li
                        key={line.text}
                        initial={false}
                        animate={step >= i + 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
                        transition={{ duration: 0.35, ease: EASE }}
                        className="flex gap-3"
                    >
                        <span className="w-[5.5rem] shrink-0 text-ember">[{line.agent}]</span>
                        <span className="min-w-0 flex-1 text-muted-foreground">{line.text}</span>
                        <span className="shrink-0 tabular-nums text-faint">{line.t}</span>
                    </motion.li>
                ))}
            </ol>

            <motion.p
                initial={false}
                animate={step >= 7 ? { opacity: 1 } : { opacity: 0 }}
                className="mt-5 border-t border-border pt-4 font-mono text-[12px] text-foreground sm:text-[13px]"
            >
                <span className="text-ember">✓</span> section compiled · 14 figures verified · 0 mismatches · 3.2s
            </motion.p>
        </Monitor>
    );
};
