import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Container from '@/components/common/Container';
import MagneticLink from '@/components/common/MagneticLink';
import { ENTRIES } from '@/data/journey';
import { ALL } from '@/data/products';
import { useWide } from '@/lib/useWide';
import { EMAIL, EMAIL_URL, GITHUB_URL, LINKEDIN_URL } from '@/lib/links';

/* Everything here is derived from the data, so the credits cannot list a
   studio or a product the rest of the page does not. Newest first. */
const STUDIOS = [...new Set(ENTRIES.filter((e) => e.kind === 'work').map((e) => e.org))].reverse();
const CAST = [...new Set(ENTRIES.slice().reverse().flatMap((e) => e.skills ?? []))];
const FEATURING = ALL.map((p) => p.name);

const Block: React.FC<{ role: string; children: React.ReactNode }> = ({ role, children }) => (
    <div className="text-center">
        <p className="font-mono text-xs uppercase tracking-[0.34em] text-ember md:text-sm">{role}</p>
        <div className="mt-4 text-3xl font-medium leading-tight tracking-[-0.025em] text-foreground md:text-5xl">{children}</div>
    </div>
);

const Roll = () => (
    <div className="flex flex-col items-center gap-24 py-10">
        <p className="font-mono text-sm uppercase tracking-[0.5em] text-foreground/80">A Diwas Kunwar production</p>
        <Block role="Written, directed & deployed by">
            <span className="text-6xl md:text-8xl">Diwas Kunwar</span>
        </Block>
        <Block role="Studios">
            {STUDIOS.map((s) => (
                <p key={s}>{s}</p>
            ))}
        </Block>
        <Block role="Featuring">
            {FEATURING.map((s) => (
                <p key={s}>{s}</p>
            ))}
        </Block>
        <Block role="Starring">
            <ul className="mx-auto mt-2 grid max-w-4xl grid-cols-2 gap-x-12 gap-y-3 text-xl text-foreground/85 md:grid-cols-3 md:text-2xl">
                {CAST.map((c) => (
                    <li key={c}>{c}</li>
                ))}
            </ul>
        </Block>
        <Block role="Filmed on location">Kathmandu, Nepal</Block>
        <Block role="Special thanks">
            <p className="text-lg text-muted-foreground md:text-xl">
                Coffee, two lockdowns, and the tab that never got closed.
            </p>
        </Block>
        <p className="max-w-md text-center font-mono text-[11px] uppercase leading-relaxed tracking-[0.2em] text-faint">
            No models were harmed in the making of this film.
            <br />
            Several were quantized.
        </p>
    </div>
);

/**
 * The roll, pinned and translated from below the frame to above it, so the
 * reader drives the credits the way a projector would. For a wheel or a
 * trackpad, where the scroll is smoothed.
 */
const PinnedRoll = () => {
    const ref = useRef<HTMLDivElement>(null);
    const rollRef = useRef<HTMLDivElement>(null);
    const [h, setH] = useState({ roll: 2000, view: 800 });

    useLayoutEffect(() => {
        const measure = () =>
            setH({ roll: rollRef.current?.offsetHeight ?? 2000, view: window.innerHeight });
        measure();
        const ro = new ResizeObserver(measure);
        if (rollRef.current) ro.observe(rollRef.current);
        window.addEventListener('resize', measure);
        return () => {
            ro.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, []);

    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
    const y = useTransform(scrollYProgress, [0, 1], [h.view * 0.75, -h.roll + h.view * 0.15]);

    return (
        <div ref={ref} style={{ height: h.roll + h.view * 0.6 }} className="relative">
            <div className="sticky top-0 h-[100svh] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_85%,transparent)]">
                <motion.div ref={rollRef} style={{ y }} className="px-6">
                    <Roll />
                </motion.div>
            </div>
        </div>
    );
};

/**
 * End credits, then the ask. On a desktop the roll is pinned and scrubbed.
 * Below `lg`, and for reduced motion, it is simply part of the page: a
 * finger scrolling a list of names already is a credit roll, and the
 * browser moves it more smoothly than a script following the scroll can.
 */
const Credits = () => {
    const reduce = useReducedMotion();
    const wide = useWide();

    return (
        <section id="credits" aria-label="Credits">
            {reduce || !wide ? (
                <Container className="w-full py-24">
                    <Roll />
                </Container>
            ) : (
                <PinnedRoll />
            )}

            {/* The ask. Credits end, the house lights stay down. */}
            <Container className="w-full">
                <div className="flex min-h-[80svh] flex-col items-center justify-center py-24 text-center">
                    <p className="font-mono text-xs uppercase tracking-[0.4em] text-faint">The end?</p>
                    <h2 className="mt-6 max-w-4xl text-[clamp(2.5rem,7vw,6rem)] font-medium leading-[1] tracking-[-0.04em] text-foreground">
                        Your project could be <span className="text-ember">the sequel.</span>
                    </h2>
                    <p className="mt-6 max-w-lg text-lg text-muted-foreground">
                        Hard problems, real users, and a team that argues about the right things.
                    </p>
                    <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
                        <MagneticLink
                            href={EMAIL_URL}
                            className="group inline-flex items-center gap-2 rounded-full bg-ember px-8 py-4 text-sm font-semibold text-ember-foreground shadow-[0_0_50px_-8px_hsl(var(--ember)/0.7)]"
                        >
                            {EMAIL}
                            <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                        </MagneticLink>
                        <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="px-4 py-3 text-sm font-semibold text-muted-foreground hover:text-foreground">
                            LinkedIn
                        </a>
                        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="px-4 py-3 text-sm font-semibold text-muted-foreground hover:text-foreground">
                            GitHub
                        </a>
                    </div>
                </div>
            </Container>

            <Finale />
        </section>
    );
};

const NAME = 'DIWAS KUNWAR';

/** The last frame: an ember panel and the name rising letter by letter. */
const Finale = () => {
    const reduce = useReducedMotion();
    return (
        <div className="px-3 pb-28 sm:px-6">
            <div className="relative overflow-hidden rounded-[28px] bg-ember px-6 pb-4 pt-16 text-ember-foreground md:px-12 md:pt-24">
                <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.24em] md:text-xs">
                    <span>Fin.</span>
                    <span>AI / ML Engineer · Kathmandu</span>
                </div>
                {/* Triggered from the line, not per letter: a letter parked below
                    its clipping mask never intersects, so it would never rise. */}
                <motion.p
                    aria-label="Diwas Kunwar"
                    initial={reduce ? false : 'hidden'}
                    whileInView="show"
                    viewport={{ once: true, amount: 0.5 }}
                    variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}
                    className="mt-10 flex whitespace-nowrap text-[clamp(3rem,13.5vw,15rem)] font-semibold leading-[0.82] tracking-[-0.06em]"
                >
                    {NAME.split('').map((ch, i) => (
                        <span key={i} aria-hidden="true" className="inline-block overflow-hidden">
                            <motion.span
                                className="inline-block"
                                variants={{
                                    hidden: { y: '105%' },
                                    show: { y: '0%', transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
                                }}
                            >
                                {ch === ' ' ? '\u00a0' : ch}
                            </motion.span>
                        </span>
                    ))}
                </motion.p>
            </div>
        </div>
    );
};

export default Credits;
