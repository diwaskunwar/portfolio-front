import { ramp } from './method';

export interface Row { name: string; why: string; value: string; good: boolean; big?: boolean }

/** Findings, one leaning on the next. What fails turns, in order. */
const Rows = ({ rows, p, from }: { rows: Row[]; p: number; from: number }) => (
    <ol className="mt-1 text-left md:mt-0">
        {rows.map(({ name, why, value, good, big }, i) => {
            const on = ramp(p, from + i * 0.03, from + 0.08 + i * 0.03);
            return (
                <li key={name} style={{ opacity: on, transform: `translateX(${(1 - on) * 28}px)` }} className={`relative flex items-baseline justify-between gap-4 border-t border-foreground/15 last:border-b ${big ? 'py-[0.6vh] md:py-[1.3vh]' : 'py-[0.5vh] md:py-[1.05vh]'}`}>
                    <span aria-hidden="true" className={`absolute inset-x-0 -top-px h-px origin-left transition-colors duration-500 ${good ? 'bg-foreground' : 'bg-ember'}`} style={{ transform: `scaleX(${on})`, transitionDelay: `${i * 70}ms` }} />
                    <span className={`tracking-[-0.02em] ${big ? 'text-lg font-medium md:text-[1.6rem]' : 'text-base md:text-lg'}`}>{name}<span className="ml-2.5 hidden text-base font-normal tracking-normal text-muted-foreground lg:inline">{why}</span></span>
                    <span className={`whitespace-pre text-right font-medium tabular-nums tracking-[-0.02em] transition-colors duration-500 ${big ? 'text-lg md:text-[1.6rem]' : 'text-base md:text-lg'} ${good ? '' : 'text-ember'}`} style={{ transitionDelay: `${i * 70}ms` }}>{value}</span>
                </li>
            );
        })}
    </ol>
);

export default Rows;
