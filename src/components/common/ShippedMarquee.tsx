import { useReducedMotion } from 'framer-motion';

type Entry = { name: string; kind: 'company' | 'product'; url?: string };

/* Employers first, then the products that reached real users. Names a reader
   may already recognise do more in a glance than any sentence about them.
   Keep in step with ProfessionalJourney and ShippedWork. */
const ENTRIES: readonly Entry[] = [
    { name: 'Hulas Infra', kind: 'company', url: 'https://hulasinfra.com/' },
    { name: 'CantorDust', kind: 'company', url: 'https://www.cantordust.org/' },
    { name: 'Next AI', kind: 'company' },
    { name: 'Dolpo', kind: 'product', url: 'https://dolpo.ai/' },
    { name: 'LEX', kind: 'product', url: 'https://lex.nextai.asia/' },
    { name: 'EKO', kind: 'product', url: 'https://eko.nextai.asia/' },
    { name: 'Napp', kind: 'product' },
    { name: 'AROMA', kind: 'product', url: 'https://aromav2.nextai.asia/' },
    { name: 'PP-Size Validation', kind: 'product' },
];

const Item = ({ entry, hidden }: { entry: Entry; hidden?: boolean }) => {
    const label = (
        <>
            <span className="text-2xl font-medium tracking-[-0.03em] text-foreground md:text-3xl">
                {entry.name}
            </span>
            <span className="label-mono ml-2 align-middle">
                {entry.kind === 'company' ? 'worked at' : 'shipped'}
            </span>
        </>
    );
    return (
        <li className="flex shrink-0 items-baseline" aria-hidden={hidden || undefined}>
            {entry.url ? (
                <a
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={hidden ? -1 : undefined}
                    className="opacity-70 transition-opacity duration-200 hover:opacity-100"
                >
                    {label}
                </a>
            ) : (
                <span className="opacity-70">{label}</span>
            )}
            <span aria-hidden="true" className="mx-8 text-border md:mx-12">
                ✦
            </span>
        </li>
    );
};

/**
 * Endless strip of where the work went. The list is printed twice and slid
 * by half its width, so the seam never shows. Hover pauses it so a link can
 * be caught. Reduced motion gets one static, wrapped row.
 */
const ShippedMarquee = () => {
    const reduce = useReducedMotion();

    if (reduce) {
        return (
            <ul aria-label="Companies and products" className="flex flex-wrap gap-y-3 py-6">
                {ENTRIES.map((e) => (
                    <Item key={e.name} entry={e} />
                ))}
            </ul>
        );
    }

    return (
        <div className="group/marquee relative overflow-hidden border-y border-border py-6 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <ul
                aria-label="Companies and products"
                className="flex w-max animate-marquee group-hover/marquee:[animation-play-state:paused]"
            >
                {ENTRIES.map((e) => (
                    <Item key={e.name} entry={e} />
                ))}
                {ENTRIES.map((e) => (
                    <Item key={`dup-${e.name}`} entry={e} hidden />
                ))}
            </ul>
        </div>
    );
};

export default ShippedMarquee;
