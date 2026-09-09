import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * One or more words crossed out and corrected by the one that follows.
 *
 * The footer already does this once — "Designed and developed by ~~Claude~~
 * Diwas Kunwar" — and it is the single most legible joke on the page,
 * because striking a word and replacing it needs no vocabulary at all. A
 * recruiter, a founder, and an engineer all read it identically and
 * instantly.
 *
 * The line draws itself rather than arriving already there, so the reader
 * watches the correction happen instead of finding it finished. That is the
 * whole difference between a joke landing and a joke sitting on the page:
 * static, it is a fact about the sentence; drawn, it is a beat.
 *
 * `<del>` and `<ins>` are the correct elements rather than styled spans:
 * they are exactly "removed text" and "replacement text", so a screen reader
 * announces the correction instead of reading "code build" as one baffling
 * phrase. The native `text-decoration` is switched off and replaced with a
 * scaling bar, because a text-decoration line cannot be animated — the
 * semantics stay, the visual becomes something that can move.
 */
interface StrikeProps {
    /**
     * The word or words being corrected. Struck through and dimmed.
     *
     * A list reads as escalating self-correction — each one a thing every
     * portfolio claims, discarded in turn until the honest verb is left.
     */
    from: string | string[];
    /** The word that stands. */
    to: React.ReactNode;
    /** Seconds before the first line starts drawing. */
    delay?: number;
    className?: string;
}

const Strike: React.FC<StrikeProps> = ({ from, to, delay = 0.55, className }) => {
    const reduce = useReducedMotion();
    const struck = Array.isArray(from) ? from : [from];

    return (
        /* `nowrap` sits on each word rather than the whole component: a
           wrapper-level nowrap would force every struck word and the
           replacement onto one unbreakable line, which overflows a narrow
           phone. Each word stays glued to its own strike, and the line is
           free to wrap between them. */
        <span className={className}>
            {struck.map((word, i) => (
                <React.Fragment key={word}>
                    <del className="relative whitespace-nowrap text-faint [text-decoration:none]">
                        {word}
                        <motion.span
                            aria-hidden="true"
                            /* Sized in em so one component serves both the
                               hero at 32px and the footer at 11px without a
                               size prop. */
                            className="pointer-events-none absolute left-0 top-1/2 h-[0.06em] min-h-px w-full origin-left rounded-full bg-foreground/45"
                            initial={reduce ? { scaleX: 1 } : { scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true, amount: 0.6 }}
                            transition={{
                                duration: reduce ? 0 : 0.42,
                                ease: EASE,
                                delay: reduce ? 0 : delay + i * 0.18,
                            }}
                        />
                    </del>{' '}
                </React.Fragment>
            ))}
            <ins className="whitespace-nowrap text-foreground no-underline">{to}</ins>
        </span>
    );
};

export default Strike;
