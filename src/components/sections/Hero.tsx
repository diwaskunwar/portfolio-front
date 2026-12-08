import { useRef } from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { ArrowRight, Download, Github, Linkedin, Mail } from 'lucide-react';
import { RESUME_DOWNLOAD_URL, GITHUB_URL, LINKEDIN_URL, HUGGINGFACE_URL, EMAIL_URL } from '@/lib/links';
import { PROFILE } from '@/data/profile';
import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
import CountUp from '@/components/common/CountUp';
import Strike from '@/components/common/Strike';
import WordCycle from '@/components/common/WordCycle';
import BlockPortrait from '@/components/effects/BlockPortrait';
import { useIsBooted } from '@/lib/bootState';
import { scrollToSection } from '@/lib/scrollToSection';
import { ENTRIES } from '@/data/journey';
import { ALL } from '@/data/products';
import LocalTime from '@/components/common/LocalTime';

const EASE = [0.16, 1, 0.3, 1] as const;
const PORTRAIT = '/diwas.webp';

const SOCIALS = [
  { href: GITHUB_URL, label: 'GitHub', Icon: Github },
  { href: LINKEDIN_URL, label: 'LinkedIn', Icon: Linkedin },
  { href: EMAIL_URL, label: 'Email', Icon: Mail },
] as const;

/* The numbers, each with the thing it counts written out beside it. A bare
   figure asks to be taken on trust; the names under it are the proof. Every
   one is a fact from the work. */
const FACTS = [
  {
    to: 6,
    label: 'AI products running in production',
    detail: ALL.map((p) => p.name).join(', '),
  },
  {
    to: 5,
    suffix: '+',
    label: 'AI language models customised and deployed',
    detail: 'Trained on company data, made smaller, then served',
  },
  {
    to: 4,
    label: 'Industries shipped into',
    detail: 'Education, law, pharmaceuticals, enterprise',
  },
  {
    to: 35,
    prefix: '~',
    suffix: '%',
    label: 'More accurate answers from document search',
    detail: 'Measured on retrieval at Next AI',
  },
] as const satisfies readonly { to: number; prefix?: string; suffix?: string; label: string; detail: string }[];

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

/* Past employers, newest first, from the journey data. */
const PREVIOUSLY = [...new Set(ENTRIES.filter((e) => e.kind === 'work' && !e.current).map((e) => e.org))].reverse();

/**
 * The front page. Plain words on purpose: one reader might be an HR lead,
 * another a CEO, a CTO, or an AI agent, and none of them should need to
 * decode anything. But plain is not the same as thin. The cover has three
 * tiers, each answering the next question a reader has:
 *
 *   who      the name, set large, with the role and the portrait
 *   what     one line on what he builds, and the ways to act on it
 *   proof    a full-width band: four figures, each with what it counts
 *            written under it, then every employer by name
 *
 * The band runs the full width so the name and the portrait stand on one
 * base line instead of floating as two unrelated blocks.
 */
const Hero = () => {
  const reduce = useReducedMotion();
  const booted = useIsBooted();
  const portraitRef = useRef<HTMLDivElement>(null);

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.07, delayChildren: 0.1 } },
  };
  const item: Variants = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
  };

  const { name, role } = PROFILE;

  return (
    <Section id="hero" className="relative flex min-h-[100svh] items-center py-[11vh] short:!py-[9vh]">
      <Container className="w-full">
        <motion.div variants={container} initial="hidden" animate={booted ? 'show' : 'hidden'}>
          <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-8">
              <motion.p variants={item} className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground sm:text-base">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ember" />
                {role.title} at <span className="text-foreground">{role.company}</span>
              </motion.p>

              <motion.h1
                variants={item}
                className="mt-4 text-[clamp(3rem,min(9.2vw,14vh),8rem)] font-semibold leading-[0.9] tracking-[-0.05em] text-foreground"
              >
                {name}
              </motion.h1>

              <motion.p
                variants={item}
                className="mt-7 max-w-3xl text-[clamp(1.35rem,min(2.6vw,4.4vh),2.25rem)] short:!mt-4 font-medium leading-[1.15] tracking-[-0.025em] text-foreground"
              >
                I <Strike from={['code']} to="build" />
                <WordCycle phrases={BUILDS} className="text-ember" />
              </motion.p>

              <motion.div variants={item} className="mt-9 flex flex-col gap-3 short:!mt-5 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href="#what-i-do"
                  onClick={(e) => {
                    if (scrollToSection('what-i-do')) e.preventDefault();
                  }}
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-ember px-7 py-3.5 text-sm font-semibold text-ember-foreground transition-transform duration-200 active:translate-y-px"
                >
                  See my work
                  <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                </a>
                <a
                  href={EMAIL_URL}
                  className="inline-flex items-center justify-center rounded-full border border-border px-7 py-3.5 text-sm font-semibold text-foreground transition-colors duration-200 hover:bg-surface-raised"
                >
                  Get in touch
                </a>
                <a
                  href={RESUME_DOWNLOAD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-3 py-3.5 text-sm font-semibold text-muted-foreground transition-colors duration-200 hover:text-foreground"
                >
                  <Download size={16} />
                  Download résumé
                </a>
                <span className="flex items-center justify-center gap-1 sm:ml-2 sm:border-l sm:border-border sm:pl-4">
                  {SOCIALS.map(({ href, label, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target={href.startsWith('http') ? '_blank' : undefined}
                      rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      aria-label={label}
                      className="rounded-full p-2.5 text-muted-foreground transition-colors duration-200 hover:bg-surface-raised hover:text-foreground"
                    >
                      <Icon size={18} strokeWidth={1.5} />
                    </a>
                  ))}
                  <a
                    href={HUGGINGFACE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Hugging Face"
                    className="rounded-full p-2.5 opacity-60 grayscale transition-opacity duration-200 hover:opacity-100"
                  >
                    <img src="/hf-logo.svg" alt="" aria-hidden="true" className="h-[18px] w-[18px]" />
                  </a>
                </span>
              </motion.div>
            </div>

            {/* Portrait, in a plain frame, captioned like a photograph:
                where he is, and what time it is there. */}
            <motion.div variants={item} className="lg:col-span-4">
              <figure ref={portraitRef} className="mx-auto w-full max-w-[240px] overflow-hidden rounded-2xl border border-border bg-background sm:max-w-[340px] lg:ml-auto lg:mr-0 lg:max-w-[360px] short:!max-w-[236px]">
                <div className="relative aspect-square">
                  <BlockPortrait
                    src={PORTRAIT}
                    alt={`Portrait of ${name}`}
                    restClarity={0.85}
                    hoverClarity={0.95}
                    play={booted}
                    hoverTarget={portraitRef}
                    className="h-full w-full"
                  />
                </div>
                <figcaption className="flex items-center justify-between gap-2 border-t border-border px-3 py-3 text-[12px] text-muted-foreground short:!py-2 sm:px-4 sm:text-[13px]">
                  <span className="whitespace-nowrap">Kathmandu, Nepal</span>
                  <span className="whitespace-nowrap">
                    <LocalTime className="text-foreground" />
                    <span className="short:!hidden"> local time</span>
                  </span>
                </figcaption>
              </figure>
            </motion.div>
          </div>

          {/* The proof, on one base line under both columns. */}
          <motion.ul variants={item} className="mt-10 grid grid-cols-2 border-t border-border lg:mt-12 lg:grid-cols-4 short:!mt-6">
            {FACTS.map(({ label, detail, ...count }, i) => (
              <li
                key={label}
                className={`border-b border-border py-5 lg:border-b-0 lg:py-6 short:!py-4 ${
                  i % 2 ? 'border-l pl-4 sm:pl-5' : 'pr-4 sm:pr-5'
                } ${i ? 'lg:border-l lg:pl-6' : ''} lg:pr-6`}
              >
                <CountUp
                  to={count.to}
                  prefix={'prefix' in count ? count.prefix : ''}
                  suffix={'suffix' in count ? count.suffix : ''}
                  duration={1.2}
                  className="block text-4xl font-semibold sm:text-[2.75rem] leading-none tracking-[-0.04em] text-foreground short:!text-[2rem]"
                />
                <span className="mt-3 block text-[15px] font-medium leading-snug text-foreground short:!mt-2 short:!text-sm">{label}</span>
                <span className="mt-1.5 block text-[13px] leading-snug text-muted-foreground">{detail}</span>
              </li>
            ))}
          </motion.ul>

          {/* Employers by name. For most readers this line is the résumé. */}
          <motion.div
            variants={item}
            className="flex flex-col gap-x-8 gap-y-3 border-border pt-5 short:!pt-3 sm:flex-row sm:items-baseline lg:border-t"
          >
            <p className="shrink-0 text-sm text-muted-foreground">Worked at</p>
            <ul className="flex flex-wrap items-baseline gap-x-7 gap-y-2 text-base font-medium text-foreground sm:text-lg">
              <li className="flex items-baseline gap-2">
                {role.company}
                <span className="rounded-full border border-ember/40 px-2 py-0.5 text-[11px] font-medium text-ember">now</span>
              </li>
              {PREVIOUSLY.map((org) => (
                <li key={org} className="text-foreground/70">
                  {org}
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      </Container>
    </Section>
  );
};

export default Hero;
