import { useEffect, useState } from 'react';
import { m } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { Product } from '@/data/products';
import { EASE, useStop } from '@/flight/state';
import { useContributionCalendar } from '@/hooks/useContributionCalendar';
import { GITHUB_URL } from '@/lib/links';
import { Frame, Say } from './parts';

/* Each product in one plain sentence. */
const PITCH: Record<string, string> = {
    Dolpo: 'Writes the paperwork a medicine needs, and checks every number twice.',
    LEX: 'Ask it about Nepali law. It answers with the page it read.',
    EKO: 'One conversation that gets things done in three different businesses.',
    Napp: 'Teaches a language by listening to you speak it.',
    AROMA: 'Feed it a pile of documents. Get back clean data.',
    'PP-Size Validation': 'Tells you your passport photo will be rejected before the office does.',
};

const Link = ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-6 font-medium text-background transition-colors duration-200 hover:bg-foreground/85">{children}</a>
);

export const Work = ({ product: p }: { product: Product }) => {
    const { active } = useStop();
    return (
        <Frame>
            <p aria-label={p.name} className={`flex flex-wrap justify-center gap-x-[0.22em] font-medium leading-[0.86] tracking-[-0.06em] ${p.name.length > 8 ? 'text-[clamp(3rem,10vw,10rem)]' : p.name.length > 4 ? 'text-[clamp(4.2rem,min(16vw,28vh),15rem)]' : 'text-[clamp(5.2rem,min(20vw,32vh),17rem)]'}`}>
                {p.name.split(' ').map((w, k) => (
                    <span key={k} aria-hidden="true" className="inline-flex overflow-hidden pb-[0.13em] pl-[0.03em] pr-[0.06em] -mb-[0.13em]">
                        {[...w].map((c, i) => (
                            <m.span key={i} initial={false} animate={{ y: active ? '0%' : '105%' }} transition={{ duration: 0.8, ease: EASE, delay: active ? 0.03 * i : 0 }} whileHover={{ y: '-9%', transition: { duration: 0.25 } }}>{c}</m.span>
                        ))}
                    </span>
                ))}
            </p>
            <p className="mx-auto mt-6 max-w-[28ch] text-balance text-[clamp(1.35rem,2.5vw,2.2rem)] font-medium leading-[1.16] tracking-[-0.025em]">{PITCH[p.name]}</p>
            <p className="mx-auto mt-4 max-w-[62ch] text-balance text-base leading-snug text-muted-foreground md:text-lg">{p.domain}, built at {p.org}. {p.summary}</p>
            <p className="mt-3 text-base md:text-lg">{p.stack.join(', ')}</p>
            {p.url && <div className="mt-8"><Link href={p.url}>Try {p.name} <ArrowUpRight size={17} aria-hidden="true" /></Link></div>}
        </Frame>
    );
};

/** A year of days. Run along it to read them. */
export const Commits = () => {
    const { active } = useStop();
    const { data, error, fetchContributions } = useContributionCalendar();
    const [day, setDay] = useState<number | null>(null);
    useEffect(() => { if (active) void fetchContributions(); }, [active, fetchContributions]);
    const small = typeof window !== 'undefined' && window.innerWidth < 768;
    const days = data ? data.days.slice(small ? -26 * 7 : 0) : [];
    const d = day === null ? null : days[day];
    return (
        <Frame>
            <p className="text-[clamp(3.6rem,13vw,12rem)] font-medium leading-[0.9] tracking-[-0.06em] tabular-nums">{d ? d.count : data ? data.total.toLocaleString('en') : error ? '404' : '…'}</p>
            <Say className="mt-5">{d ? `on ${new Date(d.date).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}` : error ? 'GitHub did not answer. The code is still there.' : 'contributions in the open, over the last year'}</Say>
            <div onPointerLeave={() => setDay(null)} onPointerMove={(e) => { const el = document.elementFromPoint(e.clientX, e.clientY); if (el instanceof HTMLElement && el.dataset.d) setDay(+el.dataset.d); }} aria-hidden="true" className="mt-10 grid min-h-24 touch-pan-y auto-cols-fr grid-flow-col grid-rows-7 gap-[3px]">
                {days.map((c, i) => <span key={c.date} data-d={i} className={`aspect-square rounded-[2px] ${['bg-foreground/[0.08]', 'bg-foreground/30', 'bg-foreground/50', 'bg-foreground/75', 'bg-foreground'][c.level] ?? ''} ${day === i ? 'ring-2 ring-ember' : ''}`} />)}
            </div>
            <div className="mt-9"><Link href={GITHUB_URL}>Read the code <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
        </Frame>
    );
};
