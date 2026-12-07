import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Github, Linkedin, Mail, Download, ArrowUpRight } from 'lucide-react';
import {
    EMAIL,
    EMAIL_URL,
    GITHUB_URL,
    LINKEDIN_URL,
    HUGGINGFACE_URL,
    RESUME_DOWNLOAD_URL,
} from '@/lib/links';
import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
import SectionHeader from '@/components/common/SectionHeader';
import Reveal from '@/components/common/Reveal';
import LocalTime from '@/components/common/LocalTime';

/**
 * The page's ending.
 *
 * It previously stopped rather than ended: the last thing before the footer
 * was a list of hobbies, so a hiring reader's final impression was football
 * and film. Every other section makes a case; none of them said what to do
 * about it.
 *
 * The posture here is deliberate and was corrected once already. This is not
 * an availability notice. Nothing on this page asks for a job — it states what
 * he is building, what he says yes to, and where to write. The reader is left
 * making the case, which is the only position worth negotiating from.
 */

/* Deliberately not an availability badge.
   "Open to roles" reads as someone waiting to be picked, and it invites the
   reader to weigh whether to do him a favour. Stating that he is busy and
   selective puts the same door in the wall and makes the reader argue for
   walking through it. */
const STATUS = {
    headline: 'Currently building at Hulas Infra',
    detail:
        'Not on the market. A harder problem is a different conversation, and worth having.',
} as const;

/* What he says yes to. The reverse of a job advert: the reader arrives
   expecting to assess, and finds criteria pointed back at them. Someone with
   standards is worth more than someone who is free. */
const CRITERIA = [
    {
        tag: 'The problem',
        claim: 'It has to be genuinely hard.',
        body: 'If the answer is a thin wrapper around somebody else’s API, you do not need me and I will tell you so.',
    },
    {
        tag: 'The outcome',
        claim: 'Somebody has to use it.',
        body: 'I have built enough things that impressed a room and shipped to nobody. Once was educational.',
    },
    {
        tag: 'The team',
        claim: 'Argue about the right things.',
        body: 'Disagreement about the approach is the job. Disagreement about whether to write tests is a different problem.',
    },
] as const;

const CHANNELS = [
    { href: GITHUB_URL, label: 'GitHub', handle: 'diwaskunwar', Icon: Github },
    { href: LINKEDIN_URL, label: 'LinkedIn', handle: 'diwas-kunwar', Icon: Linkedin },
    { href: EMAIL_URL, label: 'Email', handle: EMAIL, Icon: Mail },
] as const;

const STRIPES = 'repeating-linear-gradient(-60deg, hsl(240 6% 96%) 0 22px, hsl(240 6% 6%) 22px 44px)';

const Field: React.FC<{ label: string; children: React.ReactNode; className?: string }> = ({ label, children, className }) => (
    <div className={`border-foreground/15 p-4 md:p-5 ${className ?? ''}`}>
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">{label}</p>
        <div className="mt-2 text-lg font-medium tracking-[-0.01em] text-foreground md:text-xl">{children}</div>
    </div>
);

const Clapperboard = () => {
    const reduce = useReducedMotion();
    const ref = useRef<HTMLDivElement>(null);
    const seen = useInView(ref, { once: true, amount: 0.6 });
    const shut = reduce || seen;
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    return (
        <Reveal className="mb-10 md:mb-12 xl:mb-14">
            <div ref={ref} className="mx-auto max-w-4xl">
                {/* Sticks. The top one hinges at the left and claps down. */}
                <div className="relative h-12 md:h-14">
                    <motion.div
                        aria-hidden="true"
                        initial={false}
                        animate={{ rotate: shut ? 0 : -18 }}
                        transition={{ type: 'spring', stiffness: 520, damping: 22, delay: reduce ? 0 : 0.35 }}
                        style={{ backgroundImage: STRIPES, transformOrigin: '0% 100%' }}
                        className="absolute inset-x-0 top-0 h-6 rounded-t-[4px] border border-foreground/20 md:h-7"
                    />
                    <div
                        aria-hidden="true"
                        style={{ backgroundImage: STRIPES, backgroundPosition: '22px 0' }}
                        className="absolute inset-x-0 bottom-0 h-6 border border-foreground/20 md:h-7"
                    />
                </div>
                {/* Board. */}
                <motion.div
                    initial={false}
                    animate={shut && !reduce ? { boxShadow: ['0 0 0 0 hsl(var(--ember) / 0)', '0 0 60px 0 hsl(var(--ember) / 0.35)', '0 0 0 0 hsl(var(--ember) / 0)'] } : undefined}
                    transition={{ duration: 0.9, delay: 0.45 }}
                    className="theme-dark grid grid-cols-2 divide-foreground/15 rounded-b-[6px] border border-t-0 border-foreground/20 bg-[hsl(240_6%_7%)] md:grid-cols-4"
                >
                    <Field label="Prod." className="col-span-2 border-b md:col-span-4">
                        <span className="text-2xl md:text-4xl">The sequel <span className="text-ember">· your AI project</span></span>
                    </Field>
                    <Field label="Roll" className="border-b border-r">05</Field>
                    <Field label="Scene" className="border-b md:border-r">Post-credits</Field>
                    <Field label="Take" className="border-b border-r">1</Field>
                    <Field label="Date" className="border-b">{today}</Field>
                    <Field label="Director" className="border-b border-r md:col-span-2 md:border-b-0">Diwas Kunwar</Field>
                    <Field label="On location · Kathmandu · UTC+05:45" className="border-b md:col-span-2 md:border-b-0">
                        <span className="font-mono tabular-nums">
                            <LocalTime />
                        </span>
                    </Field>
                    <Field label="Status" className="col-span-2 border-t md:col-span-4">
                        <span>{STATUS.headline}</span>
                        <span className="mt-1.5 block text-[15px] font-normal text-muted-foreground md:text-base">{STATUS.detail}</span>
                    </Field>
                </motion.div>
            </div>
        </Reveal>
    );
};

const GetInTouch = () => {

    return (
        <Section id="get-in-touch" className="py-10 sm:py-12 md:py-14 xl:py-16">
            <Container className="w-full">
                <SectionHeader chapter="get-in-touch" command="ping diwas" title="Get in touch">
                    Everything above is what I have built. Below is what would
                    make me say yes, and the address that reaches me directly.
                    No form, no scheduling link, no recruiter in between.
                </SectionHeader>

                {/* The clapperboard. It snaps shut the first time it is seen:
                    the sequel's first take. The board carries the status,
                    the director, and the local time on location. */}
                <Clapperboard />

                {/* Criteria, before the address. The reader came to evaluate
                    and is handed a standard to clear instead: the casting call. */}
                <p className="mb-5 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-ember">
                    <span className="h-px w-8 bg-ember/70" />
                    Casting call · what the sequel needs
                </p>
                <div className="mb-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3 md:mb-12 xl:mb-14">
                    {CRITERIA.map((item, i) => (
                        <Reveal
                            key={item.tag}
                            delay={i * 0.06}
                            amount={0.2}
                            className="group/criterion flex flex-col bg-background p-6 transition-colors duration-500 hover:bg-surface md:p-8"
                        >
                            <span className="label-faint transition-colors duration-500 group-hover/criterion:text-foreground">
                                {item.tag}
                            </span>
                            <p className="mt-4 text-lg font-medium leading-[1.3] tracking-[-0.02em] text-foreground md:text-xl">
                                {item.claim}
                            </p>
                            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                                {item.body}
                            </p>
                        </Reveal>
                    ))}
                </div>

                {/* The address itself, set as large as a heading. It is the
                    single thing this section exists to hand over. */}
                <Reveal delay={0.08}>
                    <a
                        href={EMAIL_URL}
                        className="group block border-t border-border pt-8 md:pt-10"
                    >
                        <span className="label-mono">Write to me</span>
                        <span className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-2">
                            <span data-allow-copy className="break-all text-[clamp(1.5rem,4.2vw,3.25rem)] font-medium leading-[1.1] tracking-[-0.035em] text-foreground transition-opacity duration-300 group-hover:opacity-70">
                                {EMAIL}
                            </span>
                            <ArrowUpRight
                                size={28}
                                strokeWidth={1.5}
                                aria-hidden="true"
                                className="shrink-0 translate-y-1 text-faint transition-all duration-300 group-hover:-translate-y-0 group-hover:text-foreground motion-reduce:transition-none"
                            />
                        </span>
                        <span className="mt-4 block text-[15px] leading-relaxed text-muted-foreground md:text-base">
                            Tell me what is broken and why it matters. A real
                            question about the work gets a real answer, usually the
                            same day. A copied-and-pasted job description gets
                            whatever it deserves.
                        </span>
                    </a>
                </Reveal>

                {/* Everywhere else, with handles shown rather than icons alone,
                    so the row is scannable by someone who wants to check a
                    profile before writing. */}
                <div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4 md:mt-12 xl:mt-14">
                    {CHANNELS.map(({ href, label, handle, Icon }, i) => (
                        <Reveal
                            key={label}
                            delay={i * 0.05}
                            amount={0.2}
                            className="bg-background transition-colors duration-300 hover:bg-surface"
                        >
                            <a
                                href={href}
                                target={href.startsWith('http') ? '_blank' : undefined}
                                rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                                className="group/channel flex h-full items-start gap-4 p-6 md:p-7"
                            >
                                <Icon
                                    size={19}
                                    strokeWidth={1.5}
                                    aria-hidden="true"
                                    className="mt-0.5 shrink-0 text-faint transition-colors duration-300 group-hover/channel:text-foreground"
                                />
                                <span className="min-w-0">
                                    <span className="label-mono block">{label}</span>
                                    <span className="mt-1.5 block truncate text-[15px] text-foreground">
                                        {handle}
                                    </span>
                                </span>
                            </a>
                        </Reveal>
                    ))}

                    <Reveal
                        delay={0.15}
                        amount={0.2}
                        className="bg-background transition-colors duration-300 hover:bg-surface"
                    >
                        <a
                            href={RESUME_DOWNLOAD_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/channel flex h-full items-start gap-4 p-6 md:p-7"
                        >
                            <Download
                                size={19}
                                strokeWidth={1.5}
                                aria-hidden="true"
                                className="mt-0.5 shrink-0 text-faint transition-all duration-300 group-hover/channel:translate-y-0.5 group-hover/channel:text-foreground motion-reduce:transition-none"
                            />
                            <span className="min-w-0">
                                <span className="label-mono block">Résumé</span>
                                <span className="mt-1.5 block truncate text-[15px] text-foreground">
                                    PDF, one page
                                </span>
                            </span>
                        </a>
                    </Reveal>
                </div>

                {/* Hugging Face is here rather than in the grid above because it
                    is a profile worth having, not a channel to reach him on. */}
                <Reveal delay={0.1}>
                    <p className="mt-8 text-[15px] text-muted-foreground">
                        Models and datasets live on{' '}
                        <a
                            href={HUGGINGFACE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-foreground underline decoration-border underline-offset-4 transition-colors duration-200 hover:decoration-foreground"
                        >
                            Hugging Face
                        </a>
                        .
                    </p>
                </Reveal>
            </Container>
        </Section>
    );
};

export default GetInTouch;
