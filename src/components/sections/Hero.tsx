import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { PROFILE } from '@/data/profile';
import Strike from '@/components/common/Strike';
import WordCycle from '@/components/common/WordCycle';
import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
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
 * The cover, after a reference the owner chose: a light from above, two
 * lines on what he builds, and the name along the foot of the frame, with
 * an arrow down under it. No buttons, no figures, no portrait: those begin
 * one scroll down, in Intro.
 *
 * The two lines are always two lines. The second one cycles, and a phrase
 * that wrapped on some turns and not others moved the whole cover every few
 * seconds. So it may not wrap, and it is sized in container-query units so
 * the longest phrase fits the shell at every width. The name is sized the
 * same way, to span the shell edge to edge.
 */
const Hero = () => {
  const reduce = useReducedMotion();
  const booted = useIsBooted();

  /* The name comes up from behind its own base line. */
  const title: Variants = {
    hidden: reduce ? { y: 0 } : { y: '100%' },
    show: { y: 0, transition: { duration: 1.1, ease: EASE, delay: 0.1 } },
  };
  const cue: Variants = {
    hidden: { opacity: reduce ? 1 : 0 },
    show: { opacity: 1, transition: { duration: 0.8, delay: reduce ? 0 : 1 } },
  };

  return (
    <Section id="hero" className="relative flex min-h-[100svh] items-end overflow-hidden pb-[15vh] pt-[12vh] sm:pb-[17.5vh]">
      {/* The projector: one warm light falling from the top of the frame. */}
      <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0" />

      <Container className="relative w-full">
        <motion.div initial="hidden" animate={booted ? 'show' : 'hidden'} className="[container-type:inline-size]">
          <motion.p
            variants={cue}
            className="text-[length:clamp(0.7rem,4cqw,2.5rem)] font-medium leading-[1.2] tracking-[-0.025em] text-muted-foreground"
          >
            I <Strike from={['code']} to="build" delay={1.2} />
            <WordCycle phrases={BUILDS} className="whitespace-nowrap text-foreground" />
          </motion.p>

          {/* Clipped by its own box so it rises from the base line; the
              negative margin pulls the D to the true left edge. */}
          <h1 className="mt-[2.2cqw] overflow-hidden pb-[0.06em]">
            <motion.span
              variants={title}
              className="-ml-[0.06em] block whitespace-nowrap text-[length:16.9cqw] font-semibold leading-[0.82] tracking-[-0.065em] text-foreground"
            >
              {PROFILE.name}
            </motion.span>
          </h1>
        </motion.div>
      </Container>

      {/* The only control on the cover: down, to where it starts. It sits
          under the name, in the middle. Centred by the flex wrapper, since
          Framer owns the transform on the button's own fade. */}
      <div className="absolute inset-x-0 bottom-[4.5vh] flex justify-center sm:bottom-[9.5vh]">
        <motion.button
          type="button"
          aria-label="Start"
          variants={cue}
          initial="hidden"
          animate={booted ? 'show' : 'hidden'}
          onClick={() => scrollToSection('intro')}
          className="group flex h-11 w-11 items-center justify-center rounded-full border border-foreground/20 text-foreground transition-colors duration-200 hover:border-ember hover:text-ember focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
        >
          <ChevronDown size={22} strokeWidth={1.75} className="cue-bob" />
        </motion.button>
      </div>
    </Section>
  );
};

export default Hero;
