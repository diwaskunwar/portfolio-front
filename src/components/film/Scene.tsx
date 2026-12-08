import { motion, useReducedMotion } from 'framer-motion';
import CommandLine from '@/components/common/CommandLine';
import type { Entry } from '@/data/journey';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Screenplay slug line for an entry: INT. ORG — PLACE — PERIOD. */
const slugOf = (e: Entry) => {
    const place = e.location?.split(',')[0];
    const setting = e.kind === 'detour' ? 'EXT.' : 'INT.';
    return [setting + ' ' + e.org, place, e.period].filter(Boolean).join(' — ');
};

/**
 * One chapter of the career, staged as a scene. A giant year sits behind it
 * like a set number, the slug line says where we are, the epigraph plays as
 * a subtitle, and the lines of the description arrive one after another.
 */
const Scene: React.FC<{ entry: Entry; children?: React.ReactNode; still?: boolean }> = ({
    entry,
    children,
    still,
}) => {
    /* `still`: placed by a parent reel, so no entrance choreography of its own. */
    const reduce = useReducedMotion() || still;
    const rise = (i: number) =>
        reduce
            ? {}
            : {
                  initial: { opacity: 0, y: 28 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.3 },
                  transition: { duration: 0.8, ease: EASE, delay: i * 0.08 },
              };

    return (
        <article className="relative py-16 md:py-24">
            {/* Set number, behind the scene. It fades in where it stands. It
                used to drift in from 80px to the right, which put it past the
                edge of the page until it played: on a phone that widened the
                whole layout to 454px on a 390px screen, so every section
                rendered zoomed out. Nothing here may start outside the
                page's own width. */}
            <motion.span
                aria-hidden="true"
                initial={reduce ? false : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 1.2, ease: EASE }}
                className="pointer-events-none absolute -top-4 right-0 select-none font-mono text-[clamp(6rem,22vw,18rem)] font-medium leading-none tracking-[-0.06em] text-foreground/[0.05]"
            >
                {entry.year}
            </motion.span>

            <div className="relative grid gap-10 md:grid-cols-12 md:gap-8">
                <div className="md:col-span-5">
                    <motion.p {...rise(0)} className="font-mono text-[11px] uppercase tracking-[0.2em] text-ember">
                        {slugOf(entry)}
                    </motion.p>
                    <motion.h3
                        {...rise(1)}
                        className="mt-5 text-[clamp(2rem,5vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.035em] text-foreground"
                    >
                        {entry.title}
                    </motion.h3>
                    <motion.p {...rise(2)} className="mt-3 text-lg text-muted-foreground">
                        {entry.org}
                    </motion.p>

                    {entry.current && (
                        <motion.p
                            {...rise(3)}
                            className="mt-5 inline-flex items-center gap-2 rounded-full border border-ember/40 bg-ember/10 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ember"
                        >
                            <span className="relative flex h-1.5 w-1.5">
                                <span aria-hidden="true" className="absolute inset-0 rounded-full bg-ember animate-live-ping motion-reduce:hidden" />
                                <span className="relative h-1.5 w-1.5 rounded-full bg-ember" />
                            </span>
                            Now showing
                        </motion.p>
                    )}
                    {entry.badge && (
                        <motion.p
                            {...rise(3)}
                            className="mt-5 inline-flex items-center gap-2 rounded-full border border-ember/40 bg-ember/10 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ember"
                        >
                            <span aria-hidden="true">▲</span>
                            {entry.badge}
                        </motion.p>
                    )}

                    {/* Epigraph as a film subtitle. */}
                    {entry.epigraph && (
                        <motion.p {...rise(4)} className="mt-8">
                            <span className="theme-dark box-decoration-clone bg-black/70 px-2 py-1 text-[15px] italic leading-loose text-foreground/90">
                                {entry.epigraph}
                            </span>
                        </motion.p>
                    )}
                </div>

                <div className="md:col-span-7">
                    <motion.div {...rise(1)}>
                        <CommandLine prefix={entry.prefix}>{entry.command}</CommandLine>
                    </motion.div>

                    <div className="mt-8 space-y-4">
                        {entry.description.map((line, i) => (
                            <motion.p
                                key={line}
                                {...rise(i + 2)}
                                className="text-base leading-relaxed text-muted-foreground md:text-lg"
                            >
                                {line}
                            </motion.p>
                        ))}
                    </div>

                    {entry.skills && (
                        <ul className="mt-8 flex flex-wrap gap-2">
                            {entry.skills.map((skill, s) => (
                                <motion.li
                                    key={skill}
                                    initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true, amount: 0.6 }}
                                    transition={{ duration: 0.35, delay: reduce ? 0 : s * 0.035 }}
                                    className="rounded-full border border-border px-3 py-1.5 font-mono text-[11px] tracking-[0.04em] text-muted-foreground transition-colors duration-200 hover:border-ember/60 hover:text-foreground sm:text-[12px]"
                                >
                                    {skill}
                                </motion.li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            {children && <div className="relative mt-14 md:mt-20">{children}</div>}
        </article>
    );
};

export default Scene;
