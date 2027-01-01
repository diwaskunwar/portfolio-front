import { useState } from 'react';
import { m } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { EASE, useStop } from '@/flight/state';
import { usePapers, when } from '@/hooks/usePapers';
import { ORCID_URL } from '@/lib/links';
import { Frame } from './parts';

/** His papers, from ORCID. One in front, its title read out word by word. */
const Research = () => {
    const { active } = useStop();
    const papers = usePapers();
    const [chosen, setChosen] = useState('');
    const front = papers.find((p) => p.title === chosen) ?? papers[0];
    const others = papers.filter((p) => p !== front).slice(0, 3);
    /* The name of a paper is usually before the colon, what it is after it. */
    const cut = front.title.indexOf(': ');
    const name = cut > 0 ? front.title.slice(0, cut) : front.title;
    const rest = cut > 0 ? front.title.slice(cut + 2) : '';
    const pill = 'inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-medium transition-[transform,background-color,border-color] duration-200 active:scale-[0.97]';
    return (
        <Frame>
            <p className="text-lg text-muted-foreground md:text-xl">{[front.kind, front.journal, when(front.date)].filter(Boolean).join(', ')}</p>
            <h2 className={`mx-auto mt-5 max-w-[18ch] text-balance font-medium leading-[0.98] tracking-[-0.05em] ${name.length > 60 ? 'text-[clamp(1.8rem,min(4.6vw,7vh),4.4rem)]' : 'text-[clamp(2.5rem,min(7.4vw,11.5vh),7rem)]'}`}>
                {name.split(' ').map((w, i) => [i > 0 && ' ', (
                    <m.span key={`${front.title}${i}`} className={w.length < 15 ? 'whitespace-nowrap' : ''} initial={{ opacity: 0.16 }} animate={{ opacity: active ? 1 : 0.16 }} transition={{ duration: 0.5, ease: EASE, delay: active ? 0.15 + i * 0.08 : 0 }}>{w}</m.span>
                )])}
            </h2>
            {rest && <p className="mx-auto mt-6 max-w-[58ch] text-balance text-base leading-snug text-foreground/80 md:text-xl">{rest}</p>}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
                {front.url && <a href={front.url} target="_blank" rel="noopener noreferrer" className={`${pill} bg-foreground text-background hover:bg-foreground/85`}>Read the paper <ArrowUpRight size={17} aria-hidden="true" /></a>}
                <a href={ORCID_URL} target="_blank" rel="noopener noreferrer" className={`${pill} border border-foreground/25 hover:border-foreground`}>See my ORCID <ArrowUpRight size={17} aria-hidden="true" /></a>
            </div>
            {others.length > 0 && (
                <ul aria-label="More papers" className="mx-auto mt-8 max-w-3xl text-left">
                    {others.map((p) => (
                        <li key={p.title} className="border-t border-foreground/20 last:border-b">
                            <button type="button" onClick={() => setChosen(p.title)} className="flex min-h-12 w-full items-center justify-between gap-6 text-left text-foreground/70 transition-colors duration-200 hover:text-foreground">
                                <span className="min-w-0 truncate">{p.title}</span><span className="shrink-0 tabular-nums">{p.date.slice(0, 4)}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </Frame>
    );
};

export default Research;
