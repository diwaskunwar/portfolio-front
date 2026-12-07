import { useRef, useState } from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { Github, Linkedin, Mail, ArrowRight, Download } from 'lucide-react';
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
import BlockPortrait, { type PortraitPhase } from '@/components/effects/BlockPortrait';
import MagneticLink from '@/components/common/MagneticLink';
import Strike from '@/components/common/Strike';
import WordCycle from '@/components/common/WordCycle';
import CountUp from '@/components/common/CountUp';
import ShippedMarquee from '@/components/common/ShippedMarquee';
import RenderTerminal from '@/components/effects/RenderTerminal';
import { useIsBooted } from '@/lib/bootState';
import { scrollToSection } from '@/lib/scrollToSection';

const PORTRAIT = '/diwas.webp';

const SOCIALS = [
  { href: GITHUB_URL, label: 'GitHub', Icon: Github },
  { href: LINKEDIN_URL, label: 'LinkedIn', Icon: Linkedin },
  { href: EMAIL_URL, label: 'Email', Icon: Mail },
] as const;

/* The five-second read, for someone deciding whether to keep scrolling.
   Plain counts, no vocabulary to learn. These are the same figures the
   shipped-work section derives from its own list — if a product is added
   there, update them here too. */
const PROOF = [
  { to: 5, suffix: '+', label: 'LLMs finetuned & deployed' },
  { to: 6, label: 'platforms in production' },
  { to: 4, label: 'industries shipped into' },
  { to: 35, prefix: '~', suffix: '%', label: 'retrieval precision gain' },
] as const satisfies readonly { to: number; prefix?: string; suffix?: string; label: string }[];

/* What follows "I build". Range on purpose: one fixed claim would pin the
   page to a single niche. The last phrase is the thesis and is the one shown
   when motion is reduced. */
const BUILDS = [
  'AI products people actually use.',
  'LLMs that know your business.',
  'agents that do the work.',
  'search that cites its sources.',
  'backends that hold under load.',
  'things that stay alive.',
] as const;

const REST_CLARITY = 0.7;
const HOVER_CLARITY = 0.9;

const EASE = [0.16, 1, 0.3, 1] as const;

const Hero = () => {
  const { profileData, loading } = useProfile();
  const reduceMotion = useReducedMotion();
  // Held back until the boot overlay starts lifting, otherwise this entrance
  // plays out of sight and the interface appears fully formed.
  const booted = useIsBooted();
  const portraitRef = useRef<HTMLDivElement>(null);
  const [renderPhase, setRenderPhase] = useState<PortraitPhase>('first');
  // The terminal logs the hover, so it needs it in React rather than only
  // as a CSS group-hover state.
  const [portraitHovered, setPortraitHovered] = useState(false);

  /* Entry stagger. Motivated by hierarchy: name, discipline, what he does,
     the two things worth clicking, then the supporting range.

     Deliberately brisk. The whole entrance lands inside a second, because a
     reader who came here to judge someone's work should be reading it, not
     waiting on a curtain. The earlier timing spent over two seconds before
     the paragraph was legible. */
  const container: Variants = {
    hidden: {},
    show: {
      transition: { staggerChildren: reduceMotion ? 0 : 0.05, delayChildren: 0.03 },
    },
  };

  const item: Variants = {
    hidden: reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
  };

  if (loading || !profileData) {
    return (
      <Section
        id="hero"
        className="pt-7 pb-10 sm:pt-8 md:pt-10 md:pb-14 xl:pt-12 xl:pb-16"
      >
        <Container className="w-full">
          {/* Skeleton mirrors the real layout so nothing shifts on load (CLS).
              Its breakpoints have to track the real ones or the placeholder
              stacks at a width where the content does not, which is the shift
              it exists to prevent. */}
          <div className="skeleton h-4 w-full max-w-md rounded-full" />
          <div className="mt-8 grid grid-cols-1 gap-10 md:mt-12 md:grid-cols-12 md:gap-8 lg:gap-16">
            <div className="space-y-6 md:col-span-7">
              <div className="skeleton h-20 w-full max-w-xl rounded-md md:h-28" />
              <div className="skeleton h-20 w-full max-w-lg rounded-md md:h-28" />
              <div className="skeleton h-4 w-full max-w-md rounded-full" />
              <div className="flex gap-4 pt-4">
                <div className="skeleton h-12 w-40 rounded-full" />
                <div className="skeleton h-12 w-40 rounded-full" />
              </div>
            </div>
            <div className="md:col-span-5">
              <div className="skeleton mx-auto aspect-square w-full max-w-[300px] rounded-lg xs:max-w-[340px] md:ml-auto md:mr-0 xl:max-w-[380px] 3xl:max-w-[420px]" />
            </div>
          </div>
          <div className="skeleton mt-16 h-20 w-full rounded-lg" />
        </Container>
      </Section>
    );
  }

  const { name, location } = profileData.profile;
  const current = profileData.experience?.companies?.[0];

  return (
    <Section
      id="hero"
      className="pt-7 pb-10 sm:pt-8 md:pt-10 md:pb-14 xl:pt-12 xl:pb-16"
    >
      <Container className="w-full">
        <motion.div
          variants={container}
          initial="hidden"
          animate={booted ? 'show' : 'hidden'}
        >
          {/* ---------------- Masthead rule ----------------
              The rule draws itself left to right instead of arriving whole,
              so the page reads as being ruled up rather than printed. It is
              the first motion anyone sees and it costs one scaleX on one
              element — no layout, no paint, nothing per frame.

              The border moved off this element and onto a child: a CSS border
              cannot be drawn, only faded, and a fade is not the same gesture. */}
          <motion.div
            variants={item}
            className="relative flex items-baseline justify-between gap-6 pb-4 pr-14 can-hover:md:pr-0"
          >
            <span className="flex items-center gap-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-foreground sm:text-xs">
              {current && (
                <span aria-hidden="true" className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inset-0 rounded-full bg-ember animate-live-ping motion-reduce:hidden" />
                  <span className="relative h-2 w-2 rounded-full bg-ember" />
                </span>
              )}
              {current ? (
                <span>
                  <span className="sr-only">Now: </span>
                  {current.title} <span className="text-ember">@</span> {current.name}
                </span>
              ) : (
                'AI / ML Engineer'
              )}
            </span>

            {/* Location only. A ticking clock sat here briefly and was cut:
                a live time readout in a masthead is atmosphere, not
                information, and it is one of the more recognisable tells of a
                machine-designed page. The same clock earns its place in Get
                in touch, where it answers a real question about reaching
                him. */}
            <span className="label-mono truncate">
              {location?.replace(' District', '')}
            </span>

            <motion.span
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-px w-full origin-left bg-border"
              initial={reduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={booted ? { scaleX: 1 } : undefined}
              transition={{ duration: reduceMotion ? 0 : 0.9, ease: EASE, delay: 0.1 }}
            />
          </motion.div>

          <div className="mt-8 grid grid-cols-1 items-start gap-10 md:mt-12 md:grid-cols-12 md:gap-8 lg:gap-16">
            {/* ---------------- Left: the message ---------------- */}
            <div className="md:col-span-7">
              {/* Name, one word per line, each riding up from behind its own
                  mask. This was per-letter, which cost about a second and a
                  half and, worse, put every letter into the parent's stagger
                  queue — the paragraph below was waiting on eleven slots that
                  had nothing to do with it. Per word reads the same and the
                  whole heading is standing in under half a second. */}
              <h1
                aria-label={name}
                className="text-[clamp(2.5rem,8.5vw,7rem)] font-medium leading-[0.94] tracking-[-0.045em] text-foreground"
              >
                {name.split(' ').map((word, w) => (
                  <span
                    key={`${word}-${w}`}
                    aria-hidden="true"
                    className="block overflow-hidden pb-[0.08em]"
                  >
                    <motion.span
                      className="inline-block"
                      variants={{
                        hidden: reduceMotion ? { y: '0%' } : { y: '110%' },
                        show: {
                          y: '0%',
                          transition: {
                            duration: 0.62,
                            ease: EASE,
                            delay: reduceMotion ? 0 : w * 0.07,
                          },
                        },
                      }}
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </h1>

              {/* The hook. Same correction device as the footer credit, and
                  the one line on this page that needs no vocabulary at all:
                  words crossed out and replaced read identically to a
                  recruiter, a founder, and an engineer.

                  The joke and the argument are the same sentence: anyone can
                  say they code, the job is finishing something and keeping it
                  standing. Passed as a list because Strike takes one — more
                  verbs can be struck here later without touching anything but
                  this array. */}
              <motion.p
                variants={item}
                className="mt-4 text-[clamp(1.5rem,4vw,2.75rem)] font-medium leading-[1.1] tracking-[-0.035em] text-foreground md:mt-5"
              >
                I <Strike from={['code']} to="build" />
                <WordCycle phrases={BUILDS} className="text-ember" />
              </motion.p>

              {/* Lead, in plain English. Non-technical readers could not tell
                  what any of this was when it opened on "agents that plan and
                  act, retrieval that cites every source": true, and unreadable
                  to a founder.

                  Cut from 41 words to 22. The sentence that closed it, "six of
                  them run inside real companies today", said exactly what the
                  stat bar underneath says in one glyph, so it was one claim
                  printed twice.

                  A mono footnote listing the stack sat below this and is gone
                  too. It restated the capability strip further down the page,
                  and a small grey line under the subtext is the single most
                  recognisable filler element in a machine-built hero. The
                  engineer's version of this page is the strip, the terminal,
                  and the commands, all of which are still here. */}
              <motion.p
                variants={item}
                className="mt-7 max-w-[46ch] text-base leading-relaxed text-muted-foreground md:mt-9 md:text-lg 3xl:text-xl"
              >
                Model, data, backend, and the product people open. End to end,
                shipped into education, law, pharma, and now enterprise.
              </motion.p>

              {/* The five-second read, set as a stat bar rather than a line
                  of prose. It was three numbers inline at the same weight as
                  the paragraph above them — the one row a founder should
                  catch on sight, formatted like a footnote.

                  Ruled columns rather than another hairline card grid: the
                  capability strip lower down is already one of those, and two
                  of the same object in one hero reads as a template. Four
                  columns, or an even two-by-two on phones, so nothing wraps
                  into a ragged second line. */}
              <motion.ul
                variants={item}
                className="mt-8 grid grid-cols-2 gap-y-6 sm:grid-cols-4 sm:divide-x sm:divide-border md:mt-9"
              >
                {PROOF.map(({ label, ...count }, i) => (
                  <li key={label} className={i === 0 ? 'pr-4' : 'pr-4 sm:pl-4 sm:last:pr-0'}>
                    <CountUp
                      to={count.to}
                      prefix={'prefix' in count ? count.prefix : ''}
                      suffix={'suffix' in count ? count.suffix : ''}
                      duration={1.4}
                      className="block font-mono text-3xl font-medium leading-none tracking-[-0.04em] text-ember md:text-4xl"
                    />
                    <span className="mt-2.5 block text-[11.5px] leading-snug text-muted-foreground md:text-xs">
                      {label}
                    </span>
                  </li>
                ))}
              </motion.ul>

              {/* Actions */}
              <motion.div
                variants={item}
                className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
              >
                {/* Points at the journey, not the repositories: the story
                    starts there and the rest of the page follows from it. */}
                <MagneticLink
                  href="#professional-journey"
                  onClick={(e) => {
                    // The href stays for middle-click and copy-link, but the
                    // section mounts lazily, so a native anchor jump can miss.
                    if (scrollToSection('professional-journey')) e.preventDefault();
                  }}
                  className="group inline-flex items-center justify-center whitespace-nowrap rounded-full bg-ember px-7 py-3.5 text-sm font-semibold text-ember-foreground shadow-[0_0_40px_-8px_hsl(var(--ember)/0.6)]"
                >
                  Walk my journey
                  <ArrowRight
                    size={16}
                    strokeWidth={2}
                    className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                  />
                </MagneticLink>

                <a
                  href={EMAIL_URL}
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-border px-7 py-3.5 text-sm font-semibold text-foreground transition-colors duration-200 hover:border-foreground/35 hover:bg-surface-raised active:translate-y-px"
                >
                  Get in touch
                </a>

                {/* Tertiary on purpose: recruiters look for it, but it should
                    not compete with the two primary actions. */}
                <a
                  href={RESUME_DOWNLOAD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2 whitespace-nowrap px-2 py-3.5 text-sm font-semibold text-muted-foreground transition-colors duration-200 hover:text-foreground"
                >
                  <Download
                    size={16}
                    strokeWidth={1.75}
                    className="transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none"
                  />
                  Résumé
                </a>
              </motion.div>

              <motion.div
                variants={item}
                className="mt-7 flex items-center gap-1 border-t border-border pt-5"
              >
                {SOCIALS.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    aria-label={label}
                    className="rounded-full p-2.5 text-muted-foreground transition-colors duration-200 hover:bg-surface-raised hover:text-foreground"
                  >
                    <Icon size={19} strokeWidth={1.5} />
                  </a>
                ))}
                <a
                  href={HUGGINGFACE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Hugging Face"
                  className="rounded-full p-2.5 opacity-60 grayscale transition-opacity duration-200 hover:opacity-100"
                >
                  <img src="/hf-logo.svg" alt="" aria-hidden="true" className="h-[19px] w-[19px]" />
                </a>
              </motion.div>
            </div>

            {/* ---------------- Right: portrait + readout ---------------- */}
            <motion.div
              variants={item}
              className="relative isolate mx-auto w-full max-w-[300px] xs:max-w-[340px] md:col-span-5 md:ml-auto md:mr-0 xl:max-w-[380px] 3xl:max-w-[420px]"
            >
              {/* One hover region covering the image and its readout, so the
                  canvas and the CSS-driven meter respond to the same pointer. */}
              <div
                ref={portraitRef}
                className="group/portrait"
                onPointerEnter={() => setPortraitHovered(true)}
                onPointerLeave={() => setPortraitHovered(false)}
              >
                {/* Static ember glow behind the portrait. One gradient, painted
                    once, so it costs nothing per frame. */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-16 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(var(--ember)/0.22),transparent)] blur-2xl"
                />
                <div className="relative aspect-square overflow-hidden rounded-lg border border-border bg-background">
                  {/* Held until the boot overlay lifts, so the blocks are seen
                      stacking rather than finishing behind the terminal. */}
                  <BlockPortrait
                    src={PORTRAIT}
                    alt={`Portrait of ${name}`}
                    restClarity={REST_CLARITY}
                    hoverClarity={HOVER_CLARITY}
                    play={booted}
                    hoverTarget={portraitRef}
                    onPhase={setRenderPhase}
                    className="h-full w-full"
                  />
                </div>

                <RenderTerminal phase={renderPhase} hovered={portraitHovered} />
              </div>

              {current && (
                <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-border pt-3.5">
                  <span className="label-mono flex shrink-0 items-center gap-2">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ember" />
                    Currently
                  </span>
                  <p className="text-right text-sm leading-snug text-foreground">
                    {current.title}
                    <span className="mx-2 text-border">/</span>
                    <span className="text-muted-foreground">{current.name}</span>
                  </p>
                </div>
              )}
            </motion.div>
          </div>

          <motion.div variants={item} className="mt-12 md:mt-16">
            <ShippedMarquee />
          </motion.div>
        </motion.div>
      </Container>
    </Section>
  );
};

export default Hero;
