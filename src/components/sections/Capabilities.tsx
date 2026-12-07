import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
import StatusTicker from '@/components/effects/StatusTicker';
import { trackSpotlight } from '@/lib/spotlight';

const EASE = [0.16, 1, 0.3, 1] as const;

/* The full span of the work, not just the retrieval slice.

   Two registers per cell, because two different people read this page. An
   engineer scans the term and knows exactly what it means. A hiring manager
   or a founder reads the line under it and learns what it buys them. Neither
   has to decode the other's vocabulary. */
const CAPABILITIES = [
    {
        term: 'Agentic AI',
        plain: 'Software that plans a task, takes the steps, and reports back.',
    },
    {
        term: 'LLM systems & RAG',
        plain: 'Answers drawn from your own documents, with every source cited.',
    },
    {
        term: 'Training & finetuning',
        plain: 'Models taught your domain instead of guessing at it.',
    },
    {
        term: 'Deployment & MLOps',
        plain: 'Shipped, monitored, and kept running long after launch day.',
    },
    {
        term: 'Latency & cost',
        plain: 'Faster answers on smaller hardware, so the bill stays sane.',
    },
    {
        term: 'Backend, frontend & CI/CD',
        plain: 'The whole product around the model, not just the model.',
    },
] as const;

/* Carries the terminal's voice into the page. Real commands from the real
   stack, so a developer reads the working day rather than a tagline. */
const STATUS_LINES = [
    'git checkout -b feat/agentic-retrieval',
    'docker compose up -d --force-recreate inference',
    'kubectl rollout status deploy/hermes-orchestrator',
    'torchrun --nproc_per_node 2 finetune.py --bf16',
    'curl -s localhost:8000/health | jq .status',
] as const;

/**
 * The range of the work, as a band between the cover and chapter one.
 *
 * This lived inside the hero, which is how the hero ended up carrying nine
 * separate text elements. A hero is one moment: a name, a line, a sentence,
 * something to click. A six-cell capability grid stapled underneath is a
 * second section wearing the first one's clothes, and it is the reason the
 * opening screen read as dense to people who are not engineers.
 *
 * Deliberately unnumbered. The nine chapters are the argument; this is the
 * contents page in front of them, so it takes the page's voice (the command
 * line, the hairline grid) without taking a chapter number that would push
 * every other number down by one.
 */
const Capabilities = () => {
    const reduce = useReducedMotion();

    return (
        <Section id="capabilities" className="pb-10 pt-2 sm:pb-12 md:pb-14 xl:pb-16">
            <Container className="w-full">
                {/* Live prompt. Decorative churn, so it is hidden from assistive
                    tech: every line it types is stated as real text elsewhere. */}
                <motion.div
                    aria-hidden="true"
                    initial={reduce ? false : { opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="flex items-center gap-3 border-t border-border pt-5 font-mono text-[11.5px] tracking-[0.02em] md:text-[13px] 3xl:text-[14px]"
                >
                    <span className="shrink-0 select-none text-foreground/70">$</span>
                    <StatusTicker
                        lines={STATUS_LINES}
                        // The ticker types one command at a time, so this one
                        // does truncate: a mid-type line reflowing the row
                        // would jitter.
                        className="min-w-0 truncate text-muted-foreground"
                    />
                    <span className="h-[1em] w-[0.5em] shrink-0 animate-caret bg-foreground motion-reduce:hidden" />
                </motion.div>

                {/* Three columns rather than six. Six cells one term wide left
                    no room for the plain-English line, and a lone uppercase
                    label is only readable to someone who already knows the
                    field. */}
                <ul className="mt-5 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
                    {CAPABILITIES.map(({ term, plain }, i) => (
                        <motion.li
                            key={term}
                            initial={reduce ? false : { opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{
                                duration: 0.45,
                                ease: EASE,
                                delay: reduce ? 0 : i * 0.05,
                            }}
                            onPointerMove={trackSpotlight}
                            className="group/cap relative flex items-start gap-3 bg-background p-4 transition-colors duration-300 hover:bg-surface xs:p-5 md:p-6 xl:p-7"
                        >
                            <span aria-hidden="true" className="spotlight group-hover/cap:opacity-100" />
                            <span
                                aria-hidden="true"
                                className="mt-[0.5em] h-1 w-1 shrink-0 rounded-full bg-faint transition-all duration-300 group-hover/cap:scale-150 group-hover/cap:bg-ember"
                            />
                            <div className="relative min-w-0">
                                <p className="font-mono text-[11.5px] uppercase leading-snug tracking-[0.08em] text-muted-foreground transition-colors duration-300 group-hover/cap:text-foreground">
                                    {term}
                                </p>
                                <p className="mt-2 text-[13px] leading-snug text-faint transition-colors duration-300 group-hover/cap:text-muted-foreground xs:text-[13.5px] 3xl:text-sm">
                                    {plain}
                                </p>
                            </div>
                        </motion.li>
                    ))}
                </ul>
            </Container>
        </Section>
    );
};

export default Capabilities;
