import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { tokenId, type useAttention } from './attentionModel';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

type Attn = ReturnType<typeof useAttention>;

/**
 * The tagline, tokenised, with attention arcs drawn from the focused token
 * to every token it attends to. Arc weight is stroke and opacity. Token
 * positions are measured from the DOM, so the arcs follow the text wherever
 * it wraps.
 */
export const AttentionLine: React.FC<{ attn: Attn; className?: string }> = ({ attn, className }) => {
    const reduce = useReducedMotion();
    const wrapRef = useRef<HTMLDivElement>(null);
    const tokenRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const [boxes, setBoxes] = useState<{ x: number; y: number; w: number }[]>([]);
    const { tokens, sentence, focus, weights, hover } = attn;

    const measure = useCallback(() => {
        const wrap = wrapRef.current;
        if (!wrap) return;
        const base = wrap.getBoundingClientRect();
        setBoxes(
            tokenRefs.current.slice(0, tokens.length).map((el) => {
                const r = el?.getBoundingClientRect();
                return r ? { x: r.left - base.left + r.width / 2, y: r.top - base.top, w: r.width } : { x: 0, y: 0, w: 0 };
            }),
        );
    }, [tokens.length]);

    useLayoutEffect(() => {
        /* Measure after the tokens have risen into place. */
        measure();
        const t = window.setTimeout(measure, 700);
        const ro = new ResizeObserver(measure);
        if (wrapRef.current) ro.observe(wrapRef.current);
        return () => {
            window.clearTimeout(t);
            ro.disconnect();
        };
    }, [measure, sentence]);

    const from = boxes[focus];
    const arcs =
        from && boxes.length === tokens.length
            ? weights[focus]
                  .map((w, j) => ({ w, j }))
                  .filter(({ w, j }) => j !== focus && w > 0.05)
                  .map(({ w, j }) => {
                      const to = boxes[j];
                      const lift = 26 + Math.min(110, Math.abs(to.x - from.x) * 0.28 + Math.abs(to.y - from.y) * 0.4);
                      const top = Math.min(from.y, to.y) - lift;
                      const d = `M ${from.x} ${from.y - 4} C ${from.x} ${top}, ${to.x} ${top}, ${to.x} ${to.y - 4}`;
                      return { d, w, j };
                  })
            : [];

    return (
        <div ref={wrapRef} className={`relative pt-16 ${className ?? ''}`}>
            {/* Arcs. Above the text in the stacking order, never hit-tested. */}
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
                {arcs.map(({ d, w, j }) => (
                    <motion.path
                        key={`${sentence}-${focus}-${j}`}
                        d={d}
                        fill="none"
                        stroke="hsl(var(--ember))"
                        strokeLinecap="round"
                        strokeWidth={1 + w * 7}
                        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: Math.min(1, 0.25 + w * 2.2) }}
                        transition={{ duration: 0.7, ease: EASE }}
                    />
                ))}
                {from && (
                    <motion.circle
                        key={`dot-${sentence}-${focus}`}
                        cx={from.x}
                        cy={from.y - 4}
                        r={4}
                        fill="hsl(var(--ember))"
                        initial={reduce ? false : { scale: 0 }}
                        animate={{ scale: 1 }}
                    />
                )}
            </svg>

            <p className="sr-only">{tokens.join(' ').replace(' .', '.')}</p>
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={sentence}
                    aria-hidden="true"
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    variants={{ show: { transition: { staggerChildren: 0.05 } }, exit: { opacity: 0, transition: { duration: 0.25 } } }}
                    className="flex flex-wrap items-start gap-x-[0.32em] gap-y-3"
                >
                    {tokens.map((t, i) => {
                        const on = i === focus;
                        const w = weights[focus]?.[i] ?? 0;
                        return (
                            <motion.span
                                key={`${t}-${i}`}
                                ref={(el) => (tokenRefs.current[i] = el)}
                                onPointerEnter={() => hover(i)}
                                variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}
                                className="group/token relative flex cursor-default flex-col items-center"
                            >
                                <span
                                    className={`rounded-md border px-[0.18em] text-[clamp(1.25rem,5.6vw,1.6rem)] font-medium sm:text-[clamp(1.4rem,2.5vw,2.25rem)] leading-[1.15] tracking-[-0.03em] transition-colors duration-300 ${
                                        on
                                            ? 'border-ember bg-ember/15 text-ember'
                                            : w > 0.12
                                              ? 'border-ember/40 text-foreground'
                                              : 'border-transparent text-foreground/70 hover:border-foreground/20'
                                    }`}
                                >
                                    {t}
                                </span>
                                <span className="mt-1 font-mono text-[8px] tabular-nums tracking-[0.04em] text-faint sm:text-[9px] sm:tracking-[0.08em]">
                                    {tokenId(t)}
                                </span>
                            </motion.span>
                        );
                    })}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

/**
 * The attention matrix for the current sentence: one row per query token,
 * one column per key, ember by weight. The focused row is outlined and its
 * label lit, so the matrix and the arcs read as the same thing.
 */
export const AttentionMatrix: React.FC<{ attn: Attn; className?: string }> = ({ attn, className }) => {
    const { tokens, focus, weights, hover } = attn;
    return (
        <div aria-hidden="true" className={`font-mono text-[9px] text-faint ${className ?? ''}`}>
            <div className="mb-2 flex justify-between gap-4 uppercase tracking-[0.2em]">
                <span>attn · head 3 · layer 12</span>
                <span className="text-ember">q = {tokens[focus]}</span>
            </div>
            <div className="grid gap-[3px]" style={{ gridTemplateColumns: `3.4rem repeat(${tokens.length}, 14px)` }}>
                {weights.map((row, i) => (
                    <div key={i} className="contents" onPointerEnter={() => hover(i)}>
                        <span className={`truncate pr-1 text-right leading-[14px] ${i === focus ? 'text-ember' : ''}`}>{tokens[i]}</span>
                        {row.map((w, j) => (
                            <span
                                key={j}
                                className={`h-[14px] w-[14px] rounded-[2px] transition-[background-color,box-shadow] duration-300 ${i === focus ? 'ring-1 ring-ember/70' : ''}`}
                                style={{ backgroundColor: `hsl(var(--ember) / ${Math.min(1, 0.05 + w * 1.6)})` }}
                            />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
};
