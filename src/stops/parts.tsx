import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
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

/** A chapter's line: the year, the quote, a rule, and where it happened. */
export const Quote = ({ year, where, children }: { year: string; where: string; children: string }) => {
    const { active } = useStop();
    return (
        <Frame>
            <p className="font-mono text-sm tracking-[0.3em] text-muted-foreground">{year}</p>
            <p className="mx-auto mt-8 max-w-[19ch] text-balance text-[clamp(2.3rem,6.4vw,6.25rem)] font-medium italic leading-[1.06] tracking-[-0.035em]">“{children}”</p>
            <motion.span initial={false} animate={{ scaleX: active ? 1 : 0 }} transition={{ duration: 1.1, ease: EASE, delay: 0.25 }} className="mt-9 inline-block h-[2px] w-28 bg-ember" />
            <p className="mx-auto mt-6 max-w-[34ch] text-balance text-lg leading-snug text-muted-foreground md:text-xl">{where}</p>
        </Frame>
    );
};

/** One thing said large, and at most one line under it. */
export const Big = ({ children, sub, size = 'text-[clamp(2.6rem,8vw,8rem)]' }: { children: ReactNode; sub?: ReactNode; size?: string }) => (
    <Frame>
        <p className={`mx-auto max-w-[16ch] text-balance font-medium leading-[0.98] tracking-[-0.045em] ${size}`}>{children}</p>
        {sub && <Say className="mt-7">{sub}</Say>}
    </Frame>
);
