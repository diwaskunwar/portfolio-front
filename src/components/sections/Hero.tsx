import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { ArrowRight, Download } from 'lucide-react';
import { RESUME_DOWNLOAD_URL, EMAIL_URL } from '@/lib/links';
import { PROFILE } from '@/data/profile';
import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
import Strike from '@/components/common/Strike';
import WordCycle from '@/components/common/WordCycle';
import { useIsBooted } from '@/lib/bootState';
import { scrollToSection } from '@/lib/scrollToSection';

const EASE = [0.16, 1, 0.3, 1] as const;

/* What follows "I build", in words anyone can read. The last phrase is the
   one shown when motion is reduced. */
const BUILDS = [
  'AI that businesses actually use.',
  'assistants that answer from your documents.',
  'AI agents that do the work for you.',
  'search that shows its sources.',
  'AI models small enough to run anywhere.',
  'things that keep working after launch.',
] as const;

/**
 * The cover. Three things and nothing else: a light from above, one line on
 * what he builds, and the name set across the full width of the page.
 *
 * It was tried fuller (portrait, four figures, employers) and read as a
 * résumé header. The name is the title of the film, so it gets the frame;
 * the figures and employers follow one scroll down, in ProofBand.
 *
 * The name is sized in container-query units, so it spans the page shell
 * edge to edge at every width instead of at one breakpoint.
 */
const Hero = () => {
  const reduce = useReducedMotion();
  const booted = useIsBooted();

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.09, delayChildren: 0.1 } },
  };
  const item: Variants = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
  };
  /* The name comes up from behind its own base line, last. */
  const title: Variants = {
    hidden: reduce ? { y: 0 } : { y: '100%' },
    show: { y: 0, transition: { duration: 1, ease: EASE } },
  };

  const { name, role } = PROFILE;

  return (
    <Section id="hero" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pb-[10.5vh] pt-[16vh]">
      {/* The projector: one warm light falling from the top of the frame. */}
      <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0" />

      <Container className="relative w-full">
        <motion.div
          variants={container}
          initial="hidden"
          animate={booted ? 'show' : 'hidden'}
          className="[container-type:inline-size]"
        >
          <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <div>
              <motion.p variants={item} className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground sm:text-base">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ember" />
                {role.title} at <span className="text-foreground">{role.company}</span>
                <span className="hidden sm:inline">· Kathmandu, Nepal</span>
              </motion.p>

              <motion.p
                variants={item}
                className="mt-4 text-[clamp(1.5rem,3vw,2.6rem)] font-medium leading-[1.15] tracking-[-0.03em] text-foreground"
              >
                I <Strike from={['code']} to="build" />
                <WordCycle phrases={BUILDS} className="text-ember" />
              </motion.p>
            </div>

            <motion.div variants={item} className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-3 lg:pb-2">
              <a
                href="#what-i-do"
                onClick={(e) => {
                  if (scrollToSection('what-i-do')) e.preventDefault();
                }}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-ember px-6 py-3 text-sm font-semibold text-ember-foreground transition-transform duration-200 active:translate-y-px"
              >
                See my work
                <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              <a
                href={EMAIL_URL}
                className="inline-flex items-center justify-center rounded-full border border-foreground/20 px-6 py-3 text-sm font-semibold text-foreground transition-colors duration-200 hover:bg-surface-raised"
              >
                Get in touch
              </a>
              <a
                href={RESUME_DOWNLOAD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-2 py-3 text-sm font-semibold text-muted-foreground transition-colors duration-200 hover:text-foreground"
              >
                <Download size={16} />
                Résumé
              </a>
            </motion.div>
          </div>

          {/* The title. Clipped by its own box so it rises from the base
              line; the negative margin pulls the D to the true left edge. */}
          <h1 className="mt-5 overflow-hidden pb-[0.06em] lg:mt-7">
            <motion.span
              variants={title}
              className="-ml-[0.06em] block whitespace-nowrap text-[length:16.9cqw] font-semibold leading-[0.82] tracking-[-0.065em] text-foreground"
            >
              {name}
            </motion.span>
          </h1>
        </motion.div>
      </Container>
    </Section>
  );
};

export default Hero;
