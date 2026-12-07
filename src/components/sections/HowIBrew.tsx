import React from 'react';
import { ArrowRight } from 'lucide-react';
import { EMAIL_URL } from '@/lib/links';
import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
import SectionHeader from '@/components/common/SectionHeader';
import Reveal from '@/components/common/Reveal';
import { AnimatePresence, motion, useTransform, type MotionValue } from 'framer-motion';
import { PinnedStage } from '@/components/film/Pinned';
import { seekStage } from '@/lib/seekStage';
import { useWide } from '@/lib/useWide';

/**
 * The rest of the page argues that the work is real. This one argues that the
 * person is worth having in the room.
 *
 * Named Brew rather than Work on purpose — "work" is the one word this page
 * cannot afford to repeat as a section title when six others already orbit
 * it. Brew reads two ways at once: the Homebrew/apt sense (a formula, its
 * ingredients, what it depends on) and the literal one (something steeped
 * over time, not assembled in an afternoon). Both are true of a person.
 *
 * Positions, not adjectives. "Team player" and "detail oriented" are on every
 * CV ever written and carry no information; a stated position carries a cost,
 * which is what makes it believable. Each of these commits to something that
 * a different engineer would reasonably disagree with.
 */
interface Principle {
    /** Mono tag, so the grid can be scanned before it is read. */
    tag: string;
    /** The position. Short enough to land in one glance. */
    claim: string;
    /** What it costs, or where it came from. Never a restatement. */
    body: string;
}

const PRINCIPLES: Principle[] = [
    {
        tag: 'Handover',
        claim: 'If I am the only one who understands it, I built it wrong.',
        body: 'Code outlives whoever wrote it. I write for the person who inherits it: usually a colleague at 2am, occasionally me, having forgotten everything.',
    },
    {
        tag: 'Shipping',
        claim: 'A demo is not a product.',
        body: 'The interesting part starts after it works once: the retries, the rate limits, the case that only breaks on the last day of the month.',
    },
    {
        tag: 'Questions',
        claim: 'I ask the stupid question on day one.',
        body: 'Much cheaper than a confident wrong assumption discovered in month three. I have done both. Only one of them was cheap.',
    },
    {
        tag: 'Curiosity',
        claim: 'The unreasonable idea gets ten minutes.',
        body: 'Dolpo verifies every figure by reverse-engineering it against the source specification, because "the model is probably right" was never going to survive an audit.',
    },
    {
        tag: 'Definition of done',
        claim: 'Done means someone else is using it.',
        body: 'Not merged. Not deployed. Not demoed on a call. Someone outside the building opened it and got what they came for.',
    },
    {
        tag: 'Unglamorous',
        claim: 'Nobody thanks you for the runbook.',
        body: 'Right up until 2am on a Sunday, when they do. I write it anyway, and I keep it current, which is the part everyone skips.',
    },
];

/* Commentary timecodes, one per principle, as if spoken over the film. */
const timecodeOf = (i: number) => `00:${String(4 + i * 9).padStart(2, '0')}:${String((i * 23) % 60).padStart(2, '0')}`;

/** A breathing waveform: the commentary track is "playing". */
const Waveform = () => (
    <span aria-hidden="true" className="flex h-5 items-center gap-[3px]">
        {Array.from({ length: 28 }, (_, i) => (
            <span
                key={i}
                className="wave-bar h-full w-[2px] rounded-full bg-ember/80"
                style={{ animationDelay: `${(i * 137) % 900}ms`, animationDuration: `${900 + ((i * 53) % 500)}ms` }}
            />
        ))}
    </span>
);

const STAGE_ID = 'commentary-track';

/** One chapter row: index, title, timecode, and its own progress line. A
    button: picking a chapter scrolls the track to it. */
const TrackRow: React.FC<{ j: number; current: number; progress: MotionValue<number> }> = ({ j, current, progress }) => {
    const p = PRINCIPLES[j];
    /* Mirrors PinnedStage's step maths, so the line fills across exactly the
       stretch of scroll this remark is on screen. */
    const fill = useTransform(progress, (v) => Math.min(1, Math.max(0, (v / 0.85) * PRINCIPLES.length - j)));
    const on = j === current;
    const done = j < current;
    return (
        <li>
          <button
            type="button"
            onClick={() => seekStage(STAGE_ID, j, PRINCIPLES.length - 1)}
            aria-current={on ? 'step' : undefined}
            aria-label={`Chapter ${j + 1}: ${p.tag}`}
            className={`relative block w-full overflow-hidden rounded-md text-left transition-colors duration-500 hover:bg-surface ${on ? 'bg-surface-raised' : ''}`}
        >
            <span
                aria-hidden="true"
                className={`absolute inset-y-0 left-0 w-[3px] transition-colors duration-500 ${on ? 'bg-ember' : 'bg-transparent'}`}
            />
            <div className="grid grid-cols-[2.25rem_1fr_auto] items-center gap-3 px-4 py-3.5">
                <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full border font-mono text-[11px] transition-colors duration-500 ${
                        on ? 'border-ember bg-ember text-ember-foreground' : done ? 'border-foreground/30 text-foreground/60' : 'border-border text-faint'
                    }`}
                >
                    {on ? '▶' : done ? '✓' : String(j + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0">
                    <span
                        className={`block truncate text-[15px] font-medium tracking-[-0.01em] transition-colors duration-500 md:text-base ${
                            on ? 'text-foreground' : done ? 'text-foreground/55' : 'text-foreground/35'
                        }`}
                    >
                        {p.tag}
                    </span>
                    <span
                        className={`block truncate text-[12px] transition-colors duration-500 ${on ? 'text-muted-foreground' : 'text-foreground/25'}`}
                    >
                        {p.claim}
                    </span>
                </span>
                <span className={`font-mono text-[11px] tabular-nums transition-colors duration-500 ${on ? 'text-ember' : 'text-faint'}`}>
                    {timecodeOf(j)}
                </span>
            </div>
            <div aria-hidden="true" className="mx-4 mb-2 h-[2px] overflow-hidden rounded-full bg-foreground/[0.07]">
                <motion.div style={{ scaleX: fill }} className={`h-full origin-left ${on || done ? 'bg-ember' : 'bg-foreground/20'}`} />
            </div>
          </button>
        </li>
    );
};

/** The chapter list beside the commentary: where the track is, and what's left. */
const TrackList: React.FC<{ current: number; progress: MotionValue<number> }> = ({ current, progress }) => (
    <div className="lg:col-span-4">
        <div className="mb-3 flex items-baseline justify-between px-1 font-mono text-[10px] uppercase tracking-[0.24em] text-faint">
            <span>Chapters · {PRINCIPLES.length}</span>
            <span className="tabular-nums">
                {String(current + 1).padStart(2, '0')} / {String(PRINCIPLES.length).padStart(2, '0')}
            </span>
        </div>
        <ol className="space-y-1">
            {PRINCIPLES.map((q, j) => (
                <TrackRow key={q.tag} j={j} current={current} progress={progress} />
            ))}
        </ol>
    </div>
);

/**
 * The working principles, played as a director's commentary track. The
 * stage pins and each stretch of scroll cues the next remark: the claim is
 * spoken large, the reason under it runs as a subtitle, and a track list on
 * the left keeps the timecodes. Phones get the remarks as a list.
 */
const Commentary = () => {
    const wide = useWide();
    if (!wide) {
        return (
            <ol className="space-y-px overflow-hidden rounded-lg border border-border bg-border">
                {PRINCIPLES.map((p, i) => (
                    <Reveal as="li" key={p.tag} delay={i * 0.05} className="bg-background p-6">
                        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ember">
                            {timecodeOf(i)} · {p.tag}
                        </span>
                        <p className="mt-3 text-xl font-medium leading-snug tracking-[-0.02em] text-foreground">“{p.claim}”</p>
                        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{p.body}</p>
                    </Reveal>
                ))}
            </ol>
        );
    }
    return (
        <PinnedStage id={STAGE_ID} steps={PRINCIPLES.length - 1} perStep={42}>
            {(step, progress) => {
                const i = Math.min(step, PRINCIPLES.length - 1);
                const p = PRINCIPLES[i];
                return (
                    <div className="mx-auto w-full max-w-7xl px-6">
                        <div className="mb-10 flex items-center justify-between gap-6 border-b border-border pb-5 font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
                            <span className="flex items-center gap-4">
                                <span className="text-ember">▶ Commentary · Track 2</span>
                                <Waveform />
                            </span>
                            <span className="tabular-nums text-foreground">{timecodeOf(i)}</span>
                        </div>
                        <div className="grid items-start gap-12 lg:grid-cols-12">
                            <TrackList current={i} progress={progress} />
                            <div className="relative min-h-[46svh] lg:col-span-8">
                                <AnimatePresence mode="wait" initial={false}>
                                    <motion.div
                                        key={p.tag}
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -30 }}
                                        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                                    >
                                        <p className="text-[clamp(2rem,4.2vw,3.75rem)] font-medium leading-[1.08] tracking-[-0.035em] text-foreground">
                                            “{p.claim}”
                                        </p>
                                        <p className="mt-10 max-w-2xl">
                                            <span className="theme-dark box-decoration-clone bg-black/75 px-2 py-1 text-lg leading-loose text-foreground/85 md:text-xl">
                                                {p.body}
                                            </span>
                                        </p>
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>
                );
            }}
        </PinnedStage>
    );
};

const HowIBrew = () => (
    <Section id="how-i-brew" className="py-10 sm:py-12 md:py-14 xl:py-16">
        <Container className="w-full">
            {/* `brew info` asks a package manager what is inside a formula
                before you install it — dependencies, version, what it was
                built from. This is the same question about a person, and the
                pun runs both directions: Homebrew, or an actual pot of tea. */}
            <SectionHeader chapter="how-i-brew" command="brew info diwas" title="Director's commentary">
                Anyone can list the frameworks. Harder to tell from a CV whether
                someone is a pleasure to have on a team, and whether the thing
                they start is the thing they finish. Six remarks over the film,
                so you can decide before we ever speak.
            </SectionHeader>
        </Container>

        <Commentary />

        <Container className="w-full">
            {/* The ask. The page has spent this long making a case; it should
                say what it wants rather than trailing off into a footer. */}
            <Reveal delay={0.1} className="mt-10 md:mt-12 xl:mt-14">
                <div className="flex flex-col gap-6 rounded-lg border border-border p-7 sm:flex-row sm:items-center sm:justify-between md:p-10">
                    <p className="max-w-xl text-lg leading-relaxed text-foreground md:text-xl">
                        If that sounds like someone you want on the team, the
                        quickest way to find out is to ask me something hard.
                        <span className="mt-2 block text-[15px] text-muted-foreground md:text-base">
                            I reply to everything, including the ones that go
                            nowhere.
                        </span>
                    </p>
                    <a
                        href={EMAIL_URL}
                        className="group inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-ember px-7 py-3.5 text-sm font-semibold text-ember-foreground transition-transform duration-200 active:translate-y-px"
                    >
                        Ask me something hard
                        <ArrowRight
                            size={16}
                            strokeWidth={2}
                            className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                        />
                    </a>
                </div>
            </Reveal>
        </Container>
    </Section>
);

export default HowIBrew;
