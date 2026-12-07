import { AnimatePresence, motion } from 'framer-motion';
import CommandLine from '@/components/common/CommandLine';
import type { Entry } from '@/data/journey';
import Scramble from './Scramble';
import { beatsOf, type Beat } from './beats';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Screenplay slug line for an entry: INT. ORG — PLACE — PERIOD. */
const slugOf = (e: Entry) => {
    const place = e.location?.split(',')[0];
    const setting = e.kind === 'detour' ? 'EXT.' : 'INT.';
    return [setting + ' ' + e.org, place, e.period].filter(Boolean).join(' — ');
};

const rise = {
    initial: { opacity: 0, y: 28, filter: 'blur(8px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    exit: { opacity: 0, y: -20, filter: 'blur(8px)' },
    transition: { duration: 0.8, ease: EASE },
};

/**
 * One career scene, played beat by beat. `beat` is the index into
 * beatsOf(entry); everything up to it is on screen, the newest piece is the
 * brightest, and the epigraph opens the scene alone before handing over to a
 * subtitle bar at the foot of the frame.
 */
const BeatScene: React.FC<{ entry: Entry; beat: number }> = ({ entry, beat }) => {
    const beats = beatsOf(entry);
    const current = beats[Math.min(beat, beats.length - 1)];
    const reached = (kind: Beat['kind']) => beats.findIndex((b) => b.kind === kind) <= beat && beats.some((b) => b.kind === kind);
    const storyReached = current.kind === 'story' ? current.line : current.kind === 'wrap' ? entry.description.length - 1 : -1;
    const opening = current.kind === 'epigraph';

    return (
        <div className="relative min-h-[72svh] w-full">
            <AnimatePresence mode="wait" initial={false}>
                {opening ? (
                    /* Cold line on black. Nothing else in frame. */
                    <motion.div key="epigraph" {...rise} className="flex min-h-[72svh] flex-col items-center justify-center text-center">
                        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-faint">{entry.year}</p>
                        <p className="mt-8 max-w-4xl text-[clamp(2rem,5vw,4.5rem)] font-medium italic leading-[1.1] tracking-[-0.03em] text-foreground">
                            “{entry.epigraph}”
                        </p>
                        <span className="mt-10 h-px w-24 bg-ember/70" />
                    </motion.div>
                ) : (
                    <motion.div key="scene" {...rise} className="relative grid min-h-[72svh] items-center gap-10 md:grid-cols-12 md:gap-10">
                        {/* Set number behind the scene. */}
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-6 right-0 select-none font-mono text-[clamp(6rem,20vw,16rem)] font-medium leading-none tracking-[-0.06em] text-foreground/[0.05]"
                        >
                            {entry.year}
                        </span>

                        <div className="relative md:col-span-5">
                            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ember">
                                <Scramble text={slugOf(entry)} />
                            </p>
                            <h3 className="mt-5 text-[clamp(2.25rem,4.6vw,4rem)] font-medium leading-[1.02] tracking-[-0.035em] text-foreground">
                                {entry.title}
                            </h3>
                            <p className="mt-3 text-lg text-muted-foreground">{entry.org}</p>

                            <AnimatePresence>
                                {reached('wrap') && (entry.badge || entry.current) && (
                                    <motion.p
                                        {...rise}
                                        className="mt-6 inline-flex items-center gap-2 rounded-full border border-ember/40 bg-ember/10 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ember"
                                    >
                                        <span aria-hidden="true">{entry.current ? '●' : '▲'}</span>
                                        {entry.current ? 'Now showing' : entry.badge}
                                    </motion.p>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="relative md:col-span-7">
                            <AnimatePresence>
                                {reached('command') && (
                                    <motion.div key="cmd" {...rise}>
                                        <CommandLine prefix={entry.prefix}>{entry.command}</CommandLine>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="mt-8 space-y-4">
                                {entry.description.map((line, i) =>
                                    i <= storyReached ? (
                                        <motion.p
                                            key={line}
                                            initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                                            animate={{
                                                opacity: i === storyReached && current.kind === 'story' ? 1 : 0.55,
                                                y: 0,
                                                filter: 'blur(0px)',
                                            }}
                                            transition={{ duration: 0.5, ease: EASE }}
                                            className="text-lg leading-relaxed text-foreground md:text-xl"
                                        >
                                            {line}
                                        </motion.p>
                                    ) : null,
                                )}
                            </div>

                            <AnimatePresence>
                                {reached('wrap') && entry.skills && (
                                    <motion.ul key="skills" className="mt-8 flex flex-wrap gap-2">
                                        {entry.skills.map((skill, s) => (
                                            <motion.li
                                                key={skill}
                                                initial={{ opacity: 0, scale: 0.85 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ duration: 0.3, delay: s * 0.04 }}
                                                className="rounded-full border border-border px-3 py-1.5 font-mono text-[12px] tracking-[0.04em] text-muted-foreground"
                                            >
                                                {skill}
                                            </motion.li>
                                        ))}
                                    </motion.ul>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* The epigraph stays on as a subtitle once the scene starts. */}
                        {entry.epigraph && (
                            <p className="absolute -bottom-10 left-1/2 w-max max-w-[90%] -translate-x-1/2 text-center">
                                <span className="bg-black/75 px-2 py-1 text-[15px] italic text-foreground/85">{entry.epigraph}</span>
                            </p>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default BeatScene;
