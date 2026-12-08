import { ArrowRight, Download } from 'lucide-react';
import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
import CountUp from '@/components/common/CountUp';
import Reveal from '@/components/common/Reveal';
import { PROFILE } from '@/data/profile';
import { ENTRIES } from '@/data/journey';
import { ALL } from '@/data/products';
import { EMAIL_URL, RESUME_DOWNLOAD_URL } from '@/lib/links';
import { scrollToSection } from '@/lib/scrollToSection';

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

/* Past employers, newest first, from the journey data. */
const PREVIOUSLY = [...new Set(ENTRIES.filter((e) => e.kind === 'work' && !e.current).map((e) => e.org))].reverse();

/**
 * The first thing under the cover. The cover is the name and nothing else,
 * so this is where the reader learns who that is: the role, the ways to act
 * on it, then the four figures and every employer by name.
 */
const Intro = () => (
  <Section id="intro" className="py-16 md:py-24">
    <Container className="w-full">
      <Reveal amount={0.2} className="mb-10 flex flex-col gap-6 md:mb-12 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground sm:text-base">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ember" />
            {PROFILE.role.title} at <span className="text-foreground">{PROFILE.role.company}</span>
            <span className="hidden sm:inline">· Kathmandu, Nepal</span>
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-3">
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
        </div>
      </Reveal>

      <Reveal amount={0.2}>
        <ul className="grid grid-cols-2 border-t border-border lg:grid-cols-4">
          {FACTS.map(({ label, detail, ...count }, i) => (
            <li
              key={label}
              className={`border-b border-border py-5 lg:border-b-0 lg:py-7 ${
                i % 2 ? 'border-l pl-4 sm:pl-5' : 'pr-4 sm:pr-5'
              } ${i ? 'lg:border-l lg:pl-6' : ''} lg:pr-6`}
            >
              <CountUp
                to={count.to}
                prefix={'prefix' in count ? count.prefix : ''}
                suffix={'suffix' in count ? count.suffix : ''}
                duration={1.2}
                className="block text-4xl font-semibold leading-none tracking-[-0.04em] text-foreground sm:text-[2.75rem]"
              />
              <span className="mt-3 block text-[15px] font-medium leading-snug text-foreground">{label}</span>
              <span className="mt-1.5 block text-[13px] leading-snug text-muted-foreground">{detail}</span>
            </li>
          ))}
        </ul>

        {/* Employers by name. For most readers this line is the résumé. */}
        <div className="flex flex-col gap-x-8 gap-y-3 border-border pt-5 sm:flex-row sm:items-baseline lg:border-t">
          <p className="shrink-0 text-sm text-muted-foreground">Worked at</p>
          <ul className="flex flex-wrap items-baseline gap-x-7 gap-y-2 text-base font-medium text-foreground sm:text-lg">
            <li className="flex items-baseline gap-2">
              {PROFILE.role.company}
              <span className="rounded-full border border-ember/40 px-2 py-0.5 text-[11px] font-medium text-ember">now</span>
            </li>
            {PREVIOUSLY.map((org) => (
              <li key={org} className="text-foreground/70">
                {org}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </Container>
  </Section>
);

export default Intro;
