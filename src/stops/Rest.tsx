import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Download, X } from 'lucide-react';
import TextResume from '@/components/TextResume';
import { SKILL_GROUPS, usedAt } from '@/data/graph';
import { INTERESTS } from '@/data/interests';
import type { Product } from '@/data/products';
import { PROFILE } from '@/data/profile';
import { EASE, useStop } from '@/flight/state';
import { useContributionCalendar } from '@/hooks/useContributionCalendar';
import { EMAIL, EMAIL_URL, GITHUB_URL, HUGGINGFACE_URL, LINKEDIN_URL, RESUME_DOWNLOAD_URL } from '@/lib/links';
import { Button, Frame, Say } from './parts';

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
                            <motion.span key={i} initial={false} animate={{ y: active ? '0%' : '105%' }} transition={{ duration: 0.8, ease: EASE, delay: active ? 0.03 * i : 0 }} whileHover={{ y: '-9%', transition: { duration: 0.25 } }}>{c}</motion.span>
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

/** Skills: pick a word and it says where it was put to work. */
export const Skills = () => {
    const words = useMemo(() => SKILL_GROUPS.flatMap((g) => g.skills), []);
    const { active } = useStop();
    const [pick, setPick] = useState('Python');
    const [mine, setMine] = useState(false);
    useEffect(() => {
        if (!active || mine) return;
        const t = window.setInterval(() => setPick((p) => words[(words.indexOf(p) + 7) % words.length]), 1900);
        return () => window.clearInterval(t);
    }, [active, mine, words]);
    return (
        <Frame className="max-w-7xl">
            <h2 className="mb-6 text-[clamp(2.4rem,min(6vw,10vh),5.5rem)] font-medium leading-[0.94] tracking-[-0.055em] md:mb-8">Skills</h2>
            <p aria-live={mine ? 'polite' : 'off'} className="min-h-[2.3em] text-balance text-[clamp(1.15rem,2.1vw,1.8rem)] font-medium leading-[1.15] tracking-[-0.03em]">
                {pick}. <span className="text-muted-foreground">{usedAt(pick).filter((u) => u !== 'Self-taught').join(', ') || 'Learned on my own'}.</span>
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-x-3 md:mt-10 md:gap-x-6">
                {words.map((w) => (
                    <button key={w} type="button" onPointerEnter={(e) => { if (e.pointerType === 'mouse') { setMine(true); setPick(w); } }} onClick={() => { setMine(true); setPick(w); }} aria-pressed={pick === w}
                        className={`min-h-8 text-[clamp(0.96rem,2vw,1.75rem)] font-medium tracking-[-0.03em] transition-colors duration-300 md:min-h-10 ${pick === w ? 'text-foreground' : 'text-foreground/50 hover:text-foreground'}`}>
                        {w}
                    </button>
                ))}
            </div>
        </Frame>
    );
};

export const Proof = () => (
    <Frame>
        <h2 className="text-[clamp(2.6rem,min(8vw,13vh),7.5rem)] font-medium leading-[0.94] tracking-[-0.055em]">Certificates</h2>
        <ul className="mx-auto mt-10 max-w-3xl text-left">
            {PROFILE.certifications.map((c) => (
                <li key={c.credentialId} className="border-t border-foreground/15 last:border-b">
                    <a href={c.url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-5 py-4 md:py-5">
                        <span className="text-base font-medium leading-snug md:text-xl">{c.name}<span className="block font-normal text-muted-foreground">{c.authority}, {c.issueDate.year}</span></span>
                        <ArrowUpRight size={20} aria-hidden="true" className="shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
                    </a>
                </li>
            ))}
        </ul>
    </Frame>
);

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

/** What he does when nothing is training. */
export const Away = () => (
    <Frame className="max-w-5xl">
        <h2 className="text-[clamp(2.6rem,min(8vw,13vh),7.5rem)] font-medium leading-[0.94] tracking-[-0.055em]">Off the clock</h2>
        <ul className="mt-9 grid gap-x-12 gap-y-6 text-left sm:grid-cols-2 md:mt-14 md:gap-y-10">
            {INTERESTS.map((x) => (
                <li key={x.name}>
                    <p className="text-[clamp(1.35rem,2.6vw,2.3rem)] font-medium tracking-[-0.035em]">{x.name}</p>
                    <p className="mt-1 text-base leading-snug text-muted-foreground md:text-lg">{x.aside}</p>
                </li>
            ))}
        </ul>
    </Frame>
);

export const End = () => {
    const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
    const text = useRef<HTMLDialogElement>(null);
    const copy = async () => {
        try { await navigator.clipboard.writeText(EMAIL); setState('done'); } catch { setState('failed'); }
        window.setTimeout(() => setState('idle'), 2400);
    };
    return (
        <Frame>
            <p className="mx-auto max-w-[14ch] text-balance text-[clamp(2.7rem,8.4vw,8.4rem)] font-medium leading-[0.97] tracking-[-0.05em]">Where to next?</p>
            <p data-allow-copy className="mt-9 text-[clamp(1.2rem,3vw,2.5rem)] font-medium tracking-[-0.025em]"><a href={EMAIL_URL} className="underline decoration-ember decoration-2 underline-offset-[0.25em]">{EMAIL}</a></p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Button onClick={copy}>{state === 'done' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}<span aria-live="polite">{state === 'done' ? 'Copied' : state === 'failed' ? 'Could not copy' : 'Copy email'}</span></Button>
                <a href={RESUME_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-foreground/25 px-6 font-medium hover:border-foreground"><Download size={17} aria-hidden="true" /> Résumé</a>
                <button type="button" onClick={() => text.current?.showModal()} className="min-h-12 px-4 font-medium text-muted-foreground hover:text-foreground">Plain text version</button>
                <dialog ref={text} aria-label="Plain text version" onClick={(e) => e.target === text.current && text.current.close()} className="more"><form method="dialog" className="sticky top-0 flex justify-end p-4"><button aria-label="Close" className="flex h-11 w-11 items-center justify-center rounded-full border border-foreground/25 bg-background"><X size={18} /></button></form><div className="-mt-20 text-left"><TextResume /></div></dialog>
            </div>
            <p className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-muted-foreground">
                <a className="py-1 hover:text-foreground" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                <a className="py-1 hover:text-foreground" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub</a>
                <a className="py-1 hover:text-foreground" href={HUGGINGFACE_URL} target="_blank" rel="noopener noreferrer">Hugging Face</a>
                <span className="py-1">Designed and developed by <s>Claude</s> Diwas Kunwar</span>
            </p>
        </Frame>
    );
};

