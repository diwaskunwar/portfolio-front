import { ArrowRight, Download } from 'lucide-react';
import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
import Reveal, { TextReveal } from '@/components/common/Reveal';
import { PROFILE } from '@/data/profile';
import { EMAIL_URL, GITHUB_URL, HUGGINGFACE_URL, LINKEDIN_URL, RESUME_DOWNLOAD_URL } from '@/lib/links';

const FACTS = [
    ['Now', `${PROFILE.role.title}, ${PROFILE.role.company}`],
    ['Before', 'CantorDust, Next AI, Inspiring Lab'],
    ['Based in', 'Kathmandu, Nepal'],
    ['Shipped into', 'Education, law, pharmaceuticals'],
] as const;

/** Who he is, before the story of how he got there. */
const About = () => (
    <Section id="about" className="flex min-h-[100svh] items-center py-24">
        <Container className="w-full">
            <h2 className="max-w-[19ch] text-[clamp(2.4rem,6.2vw,6.25rem)] font-medium leading-[1.02] tracking-[-0.045em]">
                <TextReveal text="I build AI that is still running after the demo." />
            </h2>
            <Reveal delay={0.25} className="mt-9 max-w-[56ch] text-lg leading-relaxed text-muted-foreground md:text-xl">
                <p>
                    Software that answers legal questions with its sources, catches the wrong number in a drug filing, and
                    teaches a language by listening.
                </p>
            </Reveal>
            <Reveal delay={0.35} className="mt-9 flex flex-wrap items-center gap-x-3 gap-y-3">
                <a href={RESUME_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-foreground px-6 font-medium text-background transition-opacity duration-200 hover:opacity-85">
                    <Download size={17} aria-hidden="true" /> Résumé
                </a>
                <a href={EMAIL_URL} className="inline-flex min-h-12 items-center gap-2.5 rounded-full border border-border px-6 font-medium transition-colors duration-200 hover:border-foreground/50">
                    Get in touch <ArrowRight size={17} aria-hidden="true" />
                </a>
                <span className="flex flex-wrap gap-x-6 gap-y-2 px-3 text-muted-foreground">
                    <a className="py-2 transition-colors duration-200 hover:text-foreground" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub</a>
                    <a className="py-2 transition-colors duration-200 hover:text-foreground" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                    <a className="py-2 transition-colors duration-200 hover:text-foreground" href={HUGGINGFACE_URL} target="_blank" rel="noopener noreferrer">Hugging Face</a>
                </span>
            </Reveal>
            <Reveal delay={0.1} amount={0.4}>
                <dl className="mt-16 grid gap-x-8 gap-y-7 border-t border-border pt-7 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
                    {FACTS.map(([k, v]) => (
                        <div key={k}>
                            <dt className="text-muted-foreground">{k}</dt>
                            <dd className="mt-1.5 text-lg font-medium leading-snug">{v}</dd>
                        </div>
                    ))}
                </dl>
            </Reveal>
        </Container>
    </Section>
);

export default About;
