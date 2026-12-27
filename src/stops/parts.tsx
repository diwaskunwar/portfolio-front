import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { TITLE } from '@/flight/look';
import { EASE, useStop } from '@/flight/state';


export const Frame = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
    <div className={`mx-auto w-full max-w-6xl px-6 text-center ${className}`}>{children}</div>
);

/** What is said while something is being tried. One line. */
export const Say = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
    <p className={`mx-auto max-w-[44ch] text-balance text-lg leading-snug text-muted-foreground md:text-xl ${className}`}>{children}</p>
);

export const Button = ({ children, onClick, quiet = false, className = '' }: { children: ReactNode; onClick: () => void; quiet?: boolean; className?: string }) => (
    <button
        type="button"
        onClick={onClick}
        className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-medium transition-[transform,background-color,border-color] duration-200 active:scale-[0.97] ${quiet ? 'border border-foreground/25 hover:border-foreground' : 'bg-foreground text-background hover:bg-foreground/85'} ${className}`}
    >
        {children}
    </button>
);

/**
 * A chapter opens: where, as what, and its line. The camera draws the name
 * itself and keeps it at the top afterwards, so here it only holds its place.
 */
export const Opening = ({ title, what, when, children }: { title: string; what: string; when: string; children: string }) => {
    const { active } = useStop();
    const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    return (
        <Frame>
            <h2 data-title className={`${TITLE} ${still ? '' : 'opacity-0'}`}>{title}</h2>
            <p className="mt-6 text-[clamp(1.1rem,1.9vw,1.7rem)] font-medium leading-snug tracking-[-0.02em]">{what}</p>
            <p className="mt-1.5 text-lg text-muted-foreground">{when}</p>
            <motion.span initial={false} animate={{ scaleX: active ? 1 : 0 }} transition={{ duration: 1, ease: EASE, delay: 0.15 }} className="mt-8 inline-block h-[2px] w-28 bg-ember" />
            <p className="mx-auto mt-7 max-w-[24ch] text-balance text-[clamp(1.6rem,3.5vw,3.3rem)] font-medium italic leading-[1.1] tracking-[-0.03em]">“{children}”</p>
        </Frame>
    );
};

/** What the next stretch is about, and every stop on it. */
export const Phase = ({ title, rows }: { title: string; rows: [string, string, string][] }) => (
    <Frame className="max-w-5xl">
        <h2 className="text-[clamp(3.4rem,min(13vw,20vh),12rem)] font-medium leading-[0.88] tracking-[-0.06em]">{title}</h2>
        <ul className="mt-9 text-left md:mt-12">
            {rows.map(([where, what, when]) => (
                <li key={where} className="flex flex-wrap items-baseline justify-between gap-x-8 border-t border-foreground/20 py-3 last:border-b md:py-4">
                    <span className="text-lg font-medium tracking-[-0.02em] md:text-2xl">{where} <span className="block text-base font-normal tracking-normal text-muted-foreground sm:inline sm:text-lg">{what}</span></span>
                    <span className="tabular-nums text-muted-foreground">{when}</span>
                </li>
            ))}
        </ul>
    </Frame>
);

/** One thing said large, and at most one line under it. */
export const Big = ({ children, sub, size = 'text-[clamp(2.6rem,8vw,8rem)]' }: { children: ReactNode; sub?: ReactNode; size?: string }) => (
    <Frame>
        <p className={`mx-auto max-w-[16ch] text-balance font-medium leading-[0.98] tracking-[-0.045em] ${size}`}>{children}</p>
        {sub && <Say className="mt-7">{sub}</Say>}
    </Frame>
);
