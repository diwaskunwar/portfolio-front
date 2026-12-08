import { useRef } from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { ArrowRight, Download, Github, Linkedin, Mail } from 'lucide-react';
import { RESUME_DOWNLOAD_URL, GITHUB_URL, LINKEDIN_URL, HUGGINGFACE_URL, EMAIL_URL } from '@/lib/links';
import { useProfile } from '@/store/ProfileContext';
import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
import CountUp from '@/components/common/CountUp';
import Strike from '@/components/common/Strike';
import WordCycle from '@/components/common/WordCycle';
import BlockPortrait from '@/components/effects/BlockPortrait';
import { useIsBooted } from '@/lib/bootState';
import { scrollToSection } from '@/lib/scrollToSection';
import { ENTRIES } from '@/data/journey';

const EASE = [0.16, 1, 0.3, 1] as const;
const PORTRAIT = '/diwas.webp';

const SOCIALS = [
  { href: GITHUB_URL, label: 'GitHub', Icon: Github },
  { href: LINKEDIN_URL, label: 'LinkedIn', Icon: Linkedin },
  { href: EMAIL_URL, label: 'Email', Icon: Mail },
] as const;

/* The numbers, labelled so anyone can read them. Every one is a fact from
   the work. */
const STATS = [
  { to: 5, suffix: '+', label: 'AI language models customised and deployed' },
  { to: 6, label: 'AI products running in production' },
  { to: 4, label: 'Industries: education, law, pharma, enterprise' },
  { to: 35, prefix: '~', suffix: '%', label: 'More accurate answers from document search' },
] as const satisfies readonly { to: number; prefix?: string; suffix?: string; label: string }[];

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
 * The front page, kept plain on purpose. One reader might be an HR lead,
 * another a CEO, a CTO, or an AI agent; none of them should need to decode
 * anything. Name, role, one sentence on what he does, a short paragraph in
 * plain English, four numbers, three actions, and the portrait. The film
 * starts below; the cover just says who this is.
 */
const Hero = () => {
  const { profileData, loading } = useProfile();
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

  if (loading || !profileData) {
    return (
      <Section id="hero" className="flex min-h-[100svh] items-center">
        <Container className="w-full">
          <div className="skeleton h-4 w-48 rounded-full" />
          <div className="skeleton mt-6 h-20 w-full max-w-xl rounded-md" />
          <div className="skeleton mt-6 h-6 w-full max-w-lg rounded-md" />
          <div className="skeleton mt-10 h-14 w-full max-w-md rounded-full" />
        </Container>
      </Section>
    );
  }

  const { name } = profileData.profile;
  const current = profileData.experience?.companies?.[0];

  return (
    <Section id="hero" className="relative flex min-h-[100svh] items-center py-[12vh]">
      <Container className="w-full">
        <motion.div
          variants={container}
          initial="hidden"
          animate={booted ? 'show' : 'hidden'}
          className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16"
        >
          <div className="lg:col-span-7">
            <motion.p
              variants={item}
              className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground"
            >
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ember" />
              {current ? `${current.title} at ${current.name}` : 'AI Engineer'} · Kathmandu, Nepal
            </motion.p>

            <motion.h1
              variants={item}
              className="mt-5 text-[clamp(2.75rem,8vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-foreground"
            >
              {name}
            </motion.h1>

            <motion.p
              variants={item}
              className="mt-6 max-w-2xl text-[clamp(1.35rem,3vw,2rem)] font-medium leading-[1.2] tracking-[-0.025em] text-foreground"
            >
              I <Strike from={['code']} to="build" />
              <WordCycle phrases={BUILDS} className="text-ember" />
            </motion.p>

            <motion.p
              variants={item}
              className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg"
            >
              Assistants that answer from a company&rsquo;s own documents, AI agents that handle
              multi-step work, and language models tuned to run fast and affordably. Shipped into
              education, law and pharma, and now building AI across a large enterprise.
            </motion.p>

            <motion.ul
              variants={item}
              className="mt-10 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4"
            >
              {STATS.map(({ label, ...count }) => (
                <li key={label} className="border-l border-border pl-4">
                  <CountUp
                    to={count.to}
                    prefix={'prefix' in count ? count.prefix : ''}
                    suffix={'suffix' in count ? count.suffix : ''}
                    duration={1.2}
                    className="block text-3xl font-semibold leading-none tracking-[-0.03em] text-foreground"
                  />
                  <span className="mt-2 block text-[13px] leading-snug text-muted-foreground">{label}</span>
                </li>
              ))}
            </motion.ul>

            <motion.div variants={item} className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#manifesto"
                onClick={(e) => {
                  if (scrollToSection('manifesto')) e.preventDefault();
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
            </motion.div>

            <motion.div
              variants={item}
              className="mt-10 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-sm text-muted-foreground">
                <span className="text-foreground">Previously</span> · {PREVIOUSLY.join(' · ')}
              </p>
              <span className="flex items-center gap-1">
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

          {/* Portrait, in a plain frame. */}
          <motion.div variants={item} className="lg:col-span-5">
            <div ref={portraitRef} className="mx-auto w-full max-w-[280px] sm:max-w-[340px] lg:max-w-[420px]">
              <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-background">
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
            </div>
          </motion.div>
        </motion.div>
      </Container>
    </Section>
  );
};

export default Hero;
