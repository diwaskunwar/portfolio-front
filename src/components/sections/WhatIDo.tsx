import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
import Reveal from '@/components/common/Reveal';
import { Brackets } from '@/components/film/FilmChrome';
import { ALSO, SERVICES, productOf, type Service } from '@/data/services';
import { scrollToSection } from '@/lib/scrollToSection';
import { useWide } from '@/lib/useWide';

const EASE = [0.16, 1, 0.3, 1] as const;
const pad = (n: number) => String(n + 1).padStart(2, '0');

/** One service in full: the pitch, what it involves, the proof, the way in. */
const Detail: React.FC<{ service: Service }> = ({ service }) => {
    const product = productOf(service);
    return (
        <>
            <p className="max-w-xl text-lg leading-relaxed text-foreground md:text-xl">{service.line}</p>

            <ul className="mt-6 space-y-3">
                {service.points.map((point) => (
                    <li key={point} className="flex gap-3 text-[15px] leading-relaxed text-muted-foreground">
                        <span aria-hidden="true" className="mt-[0.7em] h-px w-4 shrink-0 bg-ember/70" />
                        {point}
                    </li>
                ))}
            </ul>

            {/* The proof: one number, and the product it comes from. */}
            <div className="mt-8 flex flex-col gap-5 border-t border-border pt-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="label-mono">The number</p>
                    <p className="mt-3 flex items-baseline gap-3">
                        <span className="font-mono text-4xl font-medium tracking-[-0.04em] text-ember">{service.proof.value}</span>
                        <span className="max-w-[16rem] text-sm leading-snug text-muted-foreground">{service.proof.label}</span>
                    </p>
                    {product && (
                        <p className="mt-3 text-sm text-foreground">
                            <span className="text-muted-foreground">In production: </span>
                            {product.name}
                            <span className="text-muted-foreground"> · {product.domain} · built at {product.org}</span>
                        </p>
                    )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-3">
                    <button
                        type="button"
                        onClick={() => scrollToSection(service.scene)}
                        className="group inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground transition-colors duration-200 hover:border-ember hover:text-ember"
                    >
                        Watch the scene
                        <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                    {product?.url && (
                        <a
                            href={product.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
                        >
                            Live <ArrowUpRight size={14} />
                        </a>
                    )}
                </div>
            </div>
        </>
    );
};

/** Desktop: the four titles on the left, the one in focus opened on the right. */
const Selector = () => {
    const reduce = useReducedMotion();
    const [active, setActive] = useState(0);
    const service = SERVICES[active];

    return (
        <div className="grid items-start gap-12 lg:grid-cols-12">
            <ol className="lg:col-span-5">
                {SERVICES.map((s, i) => {
                    const on = i === active;
                    return (
                        <li key={s.id} className="border-b border-border first:border-t">
                            <button
                                type="button"
                                aria-pressed={on}
                                onClick={() => setActive(i)}
                                onFocus={() => setActive(i)}
                                onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                                className="group flex w-full items-baseline gap-5 py-5 text-left"
                            >
                                <span className={`font-mono text-xs tabular-nums transition-colors duration-300 ${on ? 'text-ember' : 'text-faint'}`}>
                                    {pad(i)}
                                </span>
                                <span
                                    className={`text-3xl font-medium leading-tight tracking-[-0.03em] transition-colors duration-300 xl:text-4xl ${
                                        on ? 'text-foreground' : 'text-foreground/30 group-hover:text-foreground/60'
                                    }`}
                                >
                                    {s.title}
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ol>

            <div className="relative min-h-[420px] rounded-lg border border-border bg-surface/60 p-8 xl:p-10 lg:col-span-7">
                <Brackets className="border-ember/50" />
                <p className="mb-6 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-faint">
                    <span className="text-ember">Example {pad(active)}</span>
                    <span>{service.sceneLabel}</span>
                </p>
                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={service.id}
                        initial={reduce ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0, transition: { duration: 0.32, ease: EASE } }}
                        exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.12 } }}
                    >
                        <Detail service={service} />
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

/** Phones and tablets: all four open, one under another. Nothing to operate. */
const Stack = () => (
    <ol className="space-y-5">
        {SERVICES.map((s, i) => (
            <Reveal as="li" key={s.id} amount={0.15} className="rounded-lg border border-border bg-surface/60 p-6 sm:p-8">
                <p className="font-mono text-xs tabular-nums text-ember">{pad(i)}</p>
                <h3 className="mb-4 mt-3 text-2xl font-medium leading-tight tracking-[-0.03em] text-foreground sm:text-3xl">{s.title}</h3>
                <Detail service={s} />
            </Reveal>
        ))}
    </ol>
);

/**
 * The short answer, straight after the cover. The film below tells the
 * career in order, which takes a while; a reader with one minute gets a few
 * examples of the work, the number behind each, and a way to jump to the
 * scene that shows it. Plain words on purpose, like the cover.
 *
 * Framed as examples, never as a count: a heading like "four things I
 * build" reads as the whole of what he does, and it is not.
 */
const WhatIDo = () => {
    const wide = useWide();
    return (
        <Section id="what-i-do" className="py-16 md:py-24">
            <Container className="w-full">
                <Reveal className="mb-10 md:mb-12">
                    <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-ember">
                        <span className="h-px w-8 bg-ember/70" />
                        What I do
                    </p>
                    <h2 className="mt-5 max-w-5xl text-[clamp(1.9rem,3.6vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.035em] text-foreground">
                        Some of what I build.{' '}
                        <span className="text-muted-foreground">Each of these is running in production.</span>
                    </h2>
                </Reveal>
                {wide ? <Selector /> : <Stack />}

                {/* The examples are not the limit. The rest of the range, in
                    one line, and the way to the full story. */}
                <Reveal className="mt-10 flex flex-col gap-4 md:mt-12 lg:flex-row lg:items-baseline lg:gap-8" amount={0.2}>
                    <p className="label-mono shrink-0">And also</p>
                    <ul className="flex flex-wrap gap-2">
                        {ALSO.map((item) => (
                            <li
                                key={item}
                                className="rounded-full border border-border px-3 py-1.5 font-mono text-[12px] tracking-[0.04em] text-muted-foreground"
                            >
                                {item}
                            </li>
                        ))}
                        <li>
                            <button
                                type="button"
                                onClick={() => scrollToSection('manifesto')}
                                className="group inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[12px] tracking-[0.04em] text-ember"
                            >
                                the rest is in the film
                                <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
                            </button>
                        </li>
                    </ul>
                </Reveal>
            </Container>
        </Section>
    );
};

export default WhatIDo;
