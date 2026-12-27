import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
import SectionHeader from '@/components/common/SectionHeader';
import Reveal, { TextReveal } from '@/components/common/Reveal';
import Session from '@/components/common/Session';
import { ENTRIES, type Entry } from '@/data/journey';

/* What each chapter's command prints. Only what the chapter itself says:
   a session, not a source of new claims. */
const OUTPUT: Record<string, string[]> = {
    'High School': ['HELLO, WORLD'],
    'Bachelor in Computer Application': [
        '2019  first day on campus',
        '2020  campus shut. lectures moved to a laptop',
        '2020  syllabus slowed to a crawl',
        '2023  first job, before the last exam',
        '2024  merged into main. one year late',
    ],
    'Learning it in the wrong order': [
        'added javascript, then react',
        'added php, laravel, mysql',
        'warning: installed in the wrong order. continuing anyway',
        'python is still running in the background',
    ],
    'Data Science Intern': [
        'Successfully installed pandas scrapy fastapi',
        'reading sources: many, none of them clean',
        'pipeline finished. dashboard is legible to humans',
    ],
    'Machine Learning Engineer': [
        '[1/4] instruction tuning      done',
        '[2/4] benchmark               ~30% over baseline',
        '[3/4] quantize to int8        done',
        '[4/4] deploy                  5+ domain models',
    ],
    'Senior AI Engineer': [
        'plan',
        '├─ delegate      to sub-agents',
        '├─ call tools    dynamically',
        '├─ check         every figure against its source',
        '└─ trace         saved. any decision can be replayed',
    ],
    'AI Engineer': [
        'looking for where AI changes how a large company works',
        'prototype, then daily use, for teams across the group',
        'status: in progress',
    ],
};

const Chapter = ({ entry }: { entry: Entry }) => {
    const ref = useRef<HTMLLIElement>(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
    const rail = useTransform(scrollYProgress, [0, 1], [0, 1]);
    const year = entry.current ? 'Now' : entry.year;

    return (
        <li ref={ref} className="relative border-t border-border py-14 md:py-20 lg:grid lg:grid-cols-12 lg:gap-10 lg:py-28">
            {/* How far through this chapter the reader is, along its rule. */}
            <motion.span aria-hidden="true" style={{ scaleX: reduce ? 1 : rail }} className="absolute inset-x-0 -top-px h-px origin-left bg-foreground" />
            <div className="lg:col-span-4">
                <div className="lg:sticky lg:top-28">
                    <p className="text-[clamp(3.5rem,8.6vw,8.75rem)] font-medium leading-[0.85] tracking-[-0.06em] text-foreground">{year}</p>
                    <p className="mt-5 text-muted-foreground">{entry.period}</p>
                    {entry.badge && <p className="mt-1 text-muted-foreground">Trainee, then L1, then L2</p>}
                </div>
            </div>
            <div className="mt-10 lg:col-span-8 lg:mt-0">
                <p className="text-[clamp(1.9rem,4.1vw,4rem)] font-medium leading-[1.06] tracking-[-0.035em] text-foreground">
                    <TextReveal text={entry.epigraph ?? entry.title} stagger={0.07} />
                </p>
                <div className="mt-9 md:mt-12">
                    <Session
                        command={entry.command}
                        prefix={entry.prefix}
                        output={OUTPUT[entry.title]}
                        endless={entry.prefix === null}
                        running={entry.current}
                    />
                </div>
                <Reveal amount={0.2} className="mt-9 md:mt-12">
                    <h3 className="text-2xl font-medium tracking-[-0.025em] md:text-3xl">{entry.title}</h3>
                    <p className="mt-2 text-lg text-muted-foreground">
                        {entry.org}{entry.location && `, ${entry.location}`}
                    </p>
                    <div className="mt-6 max-w-[62ch] space-y-4 text-[1.0625rem] leading-relaxed text-foreground/85">
                        {entry.description.map((d) => <p key={d}>{d}</p>)}
                    </div>
                    {entry.skills && <p className="mt-6 max-w-[62ch] text-muted-foreground">{entry.skills.join(', ')}</p>}
                </Reveal>
            </div>
        </li>
    );
};

/** School to now, one chapter at a time. The line, the command, what happened. */
const ProfessionalJourney = () => (
    <Section id="professional-journey" className="py-10 sm:py-12 md:py-14 xl:py-16">
        <Container className="w-full">
            <SectionHeader chapter="professional-journey" command="git log --reverse --oneline --author=diwas" title="How I got here">
                It did not start with Python. It started with a page that changed when you clicked it, went through PHP,
                took five years of degree instead of four, and only turned into machine learning at the end.
            </SectionHeader>
            <ol>{ENTRIES.map((e) => <Chapter key={e.title} entry={e} />)}</ol>
        </Container>
    </Section>
);

export default ProfessionalJourney;
