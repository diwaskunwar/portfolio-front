import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from 'framer-motion';
import { Github, Linkedin, Mail, Download, Play } from 'lucide-react';
import {
  RESUME_DOWNLOAD_URL,
  GITHUB_URL,
  LINKEDIN_URL,
  HUGGINGFACE_URL,
  EMAIL_URL,
} from '@/lib/links';
import { useProfile } from '@/store/ProfileContext';
import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
import MagneticLink from '@/components/common/MagneticLink';
import CountUp from '@/components/common/CountUp';
import Scramble from '@/components/film/Scramble';
import { AttentionLine, AttentionMatrix } from '@/components/film/Attention';
import { useAttention } from '@/components/film/attentionModel';
import BlockPortrait, { type PortraitPhase } from '@/components/effects/BlockPortrait';
import RenderTerminal from '@/components/effects/RenderTerminal';
import { Brackets, Timecode } from '@/components/film/FilmChrome';
import { useIsBooted } from '@/lib/bootState';
import { scrollToSection } from '@/lib/scrollToSection';
import { ENTRIES } from '@/data/journey';
import { ALL } from '@/data/products';

const EASE = [0.16, 1, 0.3, 1] as const;
const PORTRAIT = '/diwas.webp';

const SOCIALS = [
  { href: GITHUB_URL, label: 'GitHub', Icon: Github },
  { href: LINKEDIN_URL, label: 'LinkedIn', Icon: Linkedin },
  { href: EMAIL_URL, label: 'Email', Icon: Mail },
] as const;

/* The numbers. Every one is a fact from the work. */
const STATS = [
  { to: 5, suffix: '+', label: 'LLMs finetuned & deployed' },
  { to: 6, label: 'Platforms in production' },
  { to: 4, label: 'Industries shipped into' },
  { to: 35, prefix: '~', suffix: '%', label: 'Retrieval precision gain' },
] as const satisfies readonly { to: number; prefix?: string; suffix?: string; label: string }[];

/* Billing block, derived from the data so it cannot drift from the film. */
const STUDIOS = [...new Set(ENTRIES.filter((e) => e.kind === 'work').map((e) => e.org))].reverse();
const FEATURING = ALL.map((p) => p.name);
const STARRING = ['Python', 'PyTorch', 'Hugging Face', 'LangGraph', 'Qdrant', 'FastAPI', 'Docker'];

/**
 * The cold open, designed as a film poster. The key art is the block
 * portrait on a camera monitor, rendering itself with its cv.render log
 * docked underneath; the name is the title treatment; the numbers sit
 * in a plain ruled row; the studios, cast and products run in a billing block
 * at the foot. Scrolling away dollies in, as if the camera walks into it.
 */
const Hero = () => {
  const { profileData, loading } = useProfile();
  const reduce = useReducedMotion();
  const booted = useIsBooted();
  const sectionRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const [renderPhase, setRenderPhase] = useState<PortraitPhase>('first');
  const [portraitHovered, setPortraitHovered] = useState(false);
  const attn = useAttention();

  const { scrollYProgress: exit } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  /* Only the title column moves with the camera; the whole frame just
     fades. Scaling everything (canvas, glow, overlays) every scroll frame
     was the costliest thing on the page. */
  const dollyScale = useTransform(exit, [0, 1], [1, 1.25]);
  const dollyOpacity = useTransform(exit, [0, 0.7], [1, 0]);

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.07, delayChildren: 0.1 } },
  };
  const item: Variants = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
  };
  const word: Variants = {
    hidden: reduce ? { y: '0%' } : { y: '108%' },
    show: { y: '0%', transition: { duration: 0.9, ease: EASE } },
  };

  if (loading || !profileData) {
    return (
      <Section id="hero" className="flex min-h-[100svh] items-center">
        <Container className="w-full">
          <div className="skeleton h-4 w-60 rounded-full" />
          <div className="skeleton mt-8 h-32 w-full max-w-3xl rounded-md md:h-48" />
          <div className="skeleton mt-6 h-10 w-full max-w-xl rounded-md" />
          <div className="skeleton mt-12 h-16 w-full max-w-2xl rounded-md" />
        </Container>
      </Section>
    );
  }

  const { name } = profileData.profile;
  const current = profileData.experience?.companies?.[0];
  const words = name.toUpperCase().split(' ');

  return (
    <Section id="hero" ref={sectionRef} className="relative min-h-[100svh] overflow-hidden">
      {/* Key light. One ember wash from the right, where the portrait sits. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_40%_55%_at_78%_50%,hsl(var(--ember)/0.14),transparent_70%)]"
      />

      <motion.div
        style={reduce ? undefined : { opacity: dollyOpacity }}
        className="relative flex min-h-[100svh] flex-col"
      >
        <Container className="flex w-full flex-1 flex-col">
          <motion.div
            variants={container}
            initial="hidden"
            animate={booted ? 'show' : 'hidden'}
            className="flex flex-1 flex-col pb-[10vh] pt-[11vh]"
          >
            {/* Poster header: what is playing, and who is in it right now. */}
            <motion.div
              variants={item}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em] sm:text-xs sm:tracking-[0.28em]"
            >
              <span className="flex items-center gap-3 text-ember">
                <Play size={12} className="fill-current" aria-hidden="true" />
                <Scramble text="Now playing" duration={900} />
              </span>
              {current && (
                <span className="flex items-center gap-2.5 text-right text-foreground">
                  <span aria-hidden="true" className="relative flex h-2 w-2 shrink-0">
                    <span className="absolute inset-0 rounded-full bg-ember animate-live-ping motion-reduce:hidden" />
                    <span className="relative h-2 w-2 rounded-full bg-ember" />
                  </span>
                  <span className="sr-only">Currently </span>
                  {current.title} <span className="text-ember">@</span> {current.name}
                </span>
              )}
            </motion.div>

            <div className="my-auto grid items-center gap-10 py-6 lg:grid-cols-12 lg:gap-10">
            <motion.div
              style={reduce ? undefined : { scale: dollyScale }}
              className="origin-[20%_50%] will-change-transform lg:col-span-7"
            >
              <motion.p
                variants={item}
                className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground sm:text-xs sm:tracking-[0.42em]"
              >
                An AI / ML engineer&rsquo;s story in five acts
              </motion.p>

              {/* Title treatment. Each word rides up out of its own mask; the
                  surname is set in outline, the way a poster splits a title. */}
              <h1
                aria-label={name}
                className="mt-4 text-[clamp(3.5rem,16vw,6rem)] font-semibold uppercase leading-[0.84] tracking-[-0.055em] text-foreground lg:text-[clamp(3rem,8vw,7.75rem)]"
              >
                {words.map((w, i) => (
                  <span key={w} aria-hidden="true" className="block overflow-hidden pb-[0.04em]">
                    <motion.span
                      variants={word}
                      className={`inline-block ${i === words.length - 1 ? 'text-transparent [-webkit-text-stroke:1.5px_hsl(var(--foreground))]' : ''}`}
                    >
                      {w}
                    </motion.span>
                  </span>
                ))}
              </h1>

              {/* The tagline as a transformer reads it: tokens, and attention
                  arcs from the focused token to the words it attends to. */}
              <motion.div variants={item} className="-mt-6 max-w-4xl">
                <AttentionLine attn={attn} />
              </motion.div>

              {/* The matrix behind the arcs, beside the numbers. */}
              <motion.div variants={item} className="mt-7 flex flex-col gap-8 sm:flex-row sm:items-end sm:gap-10">
              <AttentionMatrix attn={attn} className="hidden shrink-0 sm:block" />
              <ul className="grid flex-1 grid-cols-2 gap-x-6 gap-y-4 xl:grid-cols-4">
                {STATS.map(({ label, ...count }, i) => (
                  <li key={label} className="border-l border-border pl-4">
                    <CountUp
                      to={count.to}
                      prefix={'prefix' in count ? count.prefix : ''}
                      suffix={'suffix' in count ? count.suffix : ''}
                      duration={1.4}
                      className="block font-mono text-2xl font-medium leading-none tracking-[-0.04em] text-ember md:text-3xl"
                    />
                    <span className="mt-2.5 block text-[12px] leading-snug text-muted-foreground md:text-[13px]">
                      {label}
                    </span>
                  </li>
                ))}
              </ul>
              </motion.div>

              <motion.div variants={item} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <MagneticLink
                  href="#manifesto"
                  onClick={(e) => {
                    if (scrollToSection('manifesto')) e.preventDefault();
                  }}
                  className="group inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-ember px-7 py-3.5 text-sm font-semibold text-ember-foreground shadow-[0_0_40px_-8px_hsl(var(--ember)/0.6)]"
                >
                  <Play size={14} className="fill-current" />
                  Watch the film
                </MagneticLink>
                <a
                  href={EMAIL_URL}
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-border px-7 py-3.5 text-sm font-semibold text-foreground transition-colors duration-200 hover:border-foreground/35 hover:bg-surface-raised"
                >
                  Get in touch
                </a>
                <a
                  href={RESUME_DOWNLOAD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap px-2 py-3.5 text-sm font-semibold text-muted-foreground transition-colors duration-200 hover:text-foreground"
                >
                  <Download size={16} strokeWidth={1.75} />
                  Résumé
                </a>
              </motion.div>
            </motion.div>

            {/* Key art: the block portrait on a camera monitor. One hover
                region covers image and log, so both answer the same pointer. */}
            <motion.div variants={item} className="lg:col-span-5">
              <div
                ref={portraitRef}
                className="group/portrait relative mx-auto w-full max-w-[300px] sm:max-w-[360px] lg:max-w-[400px] xl:max-w-[440px]"
                onPointerEnter={() => setPortraitHovered(true)}
                onPointerLeave={() => setPortraitHovered(false)}
              >
                {/* Ember key light behind the monitor. */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-20 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(var(--ember)/0.2),transparent)] blur-2xl"
                />
                {/* Monitor header. */}
                <div aria-hidden="true" className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <span className="rec-blink h-1.5 w-1.5 rounded-full bg-ember" />
                    Cam A · Key art
                  </span>
                  <Timecode className="tabular-nums" />
                </div>
                <div className="theme-dark relative p-2.5">
                  <Brackets className="border-ember/60" />
                  <div className="relative aspect-square overflow-hidden rounded-[4px] bg-background">
                    <BlockPortrait
                      src={PORTRAIT}
                      alt={`Portrait of ${name}`}
                      restClarity={0.7}
                      hoverClarity={0.92}
                      play={booted}
                      hoverTarget={portraitRef}
                      onPhase={setRenderPhase}
                      className="h-full w-full"
                    />
                    {/* Grade: a plain ember wash and a vignette. No blend mode, which
                        would force the browser to recomposite on every frame. */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,hsl(240_6%_4%/0.55))]" />
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ember/[0.07]" />
                    {/* Framing guides: thirds. */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/portrait:opacity-100">
                      <span className="absolute inset-y-0 left-1/3 w-px bg-foreground/20" />
                      <span className="absolute inset-y-0 left-2/3 w-px bg-foreground/20" />
                      <span className="absolute inset-x-0 top-1/3 h-px bg-foreground/20" />
                      <span className="absolute inset-x-0 top-2/3 h-px bg-foreground/20" />
                    </div>
                  </div>
                </div>
                <div className="theme-dark mt-3">
                  <RenderTerminal phase={renderPhase} hovered={portraitHovered} />
                </div>
              </div>
            </motion.div>
            </div>

            {/* Billing block. */}
            <motion.div variants={item} className="border-t border-border pt-5">
              <p className="max-w-5xl text-[10px] font-semibold uppercase leading-[1.7] tracking-[0.12em] text-foreground/45 sm:text-[11px]">
                <span className="text-foreground/75">A Diwas Kunwar production</span> · in association with{' '}
                {STUDIOS.join(' · ')} · starring {STARRING.join(' · ')} · featuring {FEATURING.join(' · ')} ·
                filmed on location in Kathmandu, Nepal
              </p>
              <div className="mt-4 flex items-center justify-between gap-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-ember">
                  Now showing · scroll to begin ↓
                </span>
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
              </div>
            </motion.div>
          </motion.div>
        </Container>
      </motion.div>
    </Section>
  );
};

export default Hero;
