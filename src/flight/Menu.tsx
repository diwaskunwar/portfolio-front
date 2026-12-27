import { useRef, useState } from 'react';
import { ArrowUpRight, Menu as Lines, X } from 'lucide-react';
import { ALL } from '@/data/products';
import { EMAIL_URL, GITHUB_URL, LINKEDIN_URL, RESUME_DOWNLOAD_URL } from '@/lib/links';
import { ROUTE } from './route';
import { pilot } from './state';

interface Row { name: string; when?: string; to?: string; href?: string }

/* The page from top to bottom, in the order it is scrolled through. `to` is a
   place on the route. */
const GROUPS: { name: string; to?: string; rows: Row[] }[] = [
    { name: 'Start', to: 'top', rows: [{ name: 'diwas.kunwar', to: 'top' }, { name: 'About me', to: 'about' }, { name: 'What I do', to: 'line' }] },
    { name: 'Education', to: 'education', rows: [
        { name: 'Caspian Valley College', when: 'High School', to: 'school-line' },
        { name: 'Kathmandu College of Technology', when: '2019 to 2024', to: 'winter-line' },
        { name: 'Self-taught', when: '2020 to 2023', to: 'ladder-line' },
    ] },
    { name: 'Work', to: 'jobs', rows: [
        { name: 'Inspiring Lab', when: '2023 to 2024', to: 'torch-line' },
        { name: 'Next AI', when: '2024 to 2026', to: 'shrink-line' },
        { name: 'CantorDust', when: '2026', to: 'why-line' },
        { name: 'Hulas Infra', when: 'now', to: 'steel-line' },
    ] },
    { name: 'What I built', to: 'built', rows: ALL.map((p, i) => ({ name: p.name, when: p.org, to: `work-${i}` })) },
    { name: 'And more', to: 'skills', rows: [{ name: 'Skills', to: 'skills' }, { name: 'Certificates', to: 'proof' }, { name: 'Open source', to: 'commits' }, { name: 'Off the clock', to: 'off' }] },
    { name: 'Contact', to: 'end', rows: [{ name: 'Write to me', to: 'end' }, { name: 'Email', href: EMAIL_URL }, { name: 'Download résumé', href: RESUME_DOWNLOAD_URL }, { name: 'LinkedIn', href: LINKEDIN_URL }, { name: 'GitHub', href: GITHUB_URL }] },
];
/* Where each comes on the way. */
const STEPS = GROUPS.flatMap((g) => g.rows.flatMap((r) => (r.to ? [r.to] : [])));
const LISTED = new Set(GROUPS.flatMap((g) => g.rows.map((r) => r.to)));

/** The row the reader is at: the last one passed on the way here. */
const nearest = (id: string) => {
    for (let i = ROUTE.findIndex((p) => p.id === id); i >= 0; i--) {
        if (LISTED.has(ROUTE[i].id)) return ROUTE[i].id;
        /* The list that opens a part belongs to its heading, not to a row. */
        if (GROUPS.some((g) => g.to === ROUTE[i].id)) return '';
    }
    return '';
};

const Menu = () => {
    const box = useRef<HTMLDialogElement>(null);
    const [here, setHere] = useState('');
    const fly = (id: string) => { box.current?.close(); pilot.flyTo(id); };
    const row = 'group flex w-full items-baseline justify-between gap-4 py-1.5 text-left text-lg transition-colors duration-200';
    return (
        <>
            <button type="button" aria-label="Open menu" onClick={() => { setHere(nearest(pilot.at())); box.current?.showModal(); }} className="fixed right-4 top-4 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-foreground/25 bg-background/80 transition-colors duration-200 hover:border-foreground sm:right-6 sm:top-6">
                <Lines size={19} strokeWidth={1.75} />
            </button>
            <dialog ref={box} aria-label="Menu" className="more more-full">
                <button type="button" aria-label="Close menu" onClick={() => box.current?.close()} className="fixed right-4 top-4 z-10 flex h-12 w-12 items-center justify-center rounded-full border border-foreground/25 bg-background hover:border-foreground sm:right-6 sm:top-6"><X size={19} /></button>
                <div className="mx-auto grid min-h-full max-w-6xl content-center gap-x-14 gap-y-9 px-6 pb-14 pt-20 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-12 lg:py-16">
                    {GROUPS.map((g) => (
                        <section key={g.name} aria-label={g.name}>
                            <h2 className="border-b border-foreground/20 pb-2.5">
                                <button type="button" onClick={() => fly(g.to!)} className="text-[1.9rem] font-medium leading-tight tracking-[-0.04em] transition-opacity duration-200 hover:opacity-70 md:text-4xl">{g.name}</button>
                            </h2>
                            <ul className="mt-2">
                                {g.rows.map((r) => {
                                    const on = !!r.to && r.to === here;
                                    const inside = (
                                        <>
                                            <span className="flex items-baseline"><span aria-hidden="true" className={`w-8 shrink-0 text-[0.95rem] tabular-nums ${on ? 'text-ember' : 'text-muted-foreground'}`}>{r.to && STEPS.indexOf(r.to) + 1}</span><span>{r.name}{r.href && <ArrowUpRight size={15} aria-hidden="true" className="ml-1.5 inline-block" />}</span></span>
                                            {r.when && <span className="shrink-0 text-[0.95rem] tabular-nums text-muted-foreground">{r.when}</span>}
                                        </>
                                    );
                                    const tone = on ? 'text-foreground' : 'text-foreground/70 hover:text-foreground';
                                    return (
                                        <li key={r.name}>
                                            {r.href
                                                ? <a href={r.href} target={r.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className={`${row} ${tone}`}>{inside}</a>
                                                : <button type="button" aria-current={on || undefined} onClick={() => fly(r.to!)} className={`${row} ${tone}`}>{inside}</button>}
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    ))}
                </div>
            </dialog>
        </>
    );
};

export default Menu;
