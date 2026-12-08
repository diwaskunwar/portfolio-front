import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
import CountUp from '@/components/common/CountUp';
import Reveal from '@/components/common/Reveal';
import { PROFILE } from '@/data/profile';
import { ENTRIES } from '@/data/journey';
import { ALL } from '@/data/products';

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
 * The proof, one scroll below the cover. The cover itself carries only the
 * name and one line; the figures and the employers that used to crowd it
 * sit here, where a reader who wants them finds them straight away.
 */
const ProofBand = () => (
  <Section id="proof" className="py-10 md:py-14">
    <Container className="w-full">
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

export default ProofBand;
