import { useMemo, useState } from 'react';
import { useRun } from './useRun';
import { Frame } from './parts';

/*
 * Finding an answer, the way anyone in the field would describe it. The
 * library, the questions and the answers are invented for this page.
 */
const KINDS = ['Returns', 'Delivery', 'Warranty', 'Payment', 'Leave', 'Travel', 'Security', 'Health'];
const HUES = ['bg-sky-400/90', 'bg-ember', 'bg-violet-400/90'];
interface Ask { name: string; words: [string, number?][]; kinds: number[]; year: number; miss: [string, string]; answer: [string, number?][] }
const ASKS: Ask[] = [
    {
        name: 'A return', kinds: [0, 1], year: 2,
        words: [['Can I'], ['return a damaged phone', 0], ['from'], ['last month,', 2], ['and'], ['who pays the post?', 1]],
        miss: ['who pays the post', 'return shipping cost'],
        answer: [['Yes, if it arrived damaged', 1], ['and you are inside thirty days.', 2], ['The seller pays the shipping.', 3]],
    },
    {
        name: 'Some leave', kinds: [4, 5], year: 3,
        words: [['How much'], ['leave is left', 0], ['if I'], ['fly in December,', 1], ['under'], ['this year’s rules?', 2]],
        miss: ['fly in December', 'travel booking window'],
        answer: [['What you have not used carries on', 1], ['until the year closes.', 2], ['Book December four weeks ahead.', 3]],
    },
    {
        name: 'A lost laptop', kinds: [6, 2], year: 1,
        words: [['I'], ['lost my laptop.', 0], ['Is it'], ['covered,', 1], ['and what changed'], ['since last year?', 2]],
        miss: ['is it covered', 'accidental loss cover'],
        answer: [['Report it the same day,', 1], ['so it can be locked.', 2], ['Loss is covered now. It was not before.', 3]],
    },
];
const PAGES = Array.from({ length: 240 }, (_, i) => ({ kind: (i * 7 + Math.floor(i / 9) * 3) % 8, year: (i * 5 + Math.floor(i / 13)) % 4, score: ((i * 7919) % 997) / 997, w: 40 + ((i * 31) % 60) }));

const Search = () => {
    const [p, again] = useRun(9);
    const [n, setN] = useState(0);
    const [near, setNear] = useState<number | null>(null);
    const ask = ASKS[n];
    /* Real narrowing on the invented library: by kind, by date, by fit. */
    const cut = useMemo(() => {
        const byKind = PAGES.map((x, i) => ({ ...x, i })).filter((x) => ask.kinds.includes(x.kind));
        const byYear = byKind.filter((x) => x.year === ask.year);
        const best = [...byYear].sort((a, b) => b.score - a.score).slice(0, 3).map((x) => x.i);
        return { kind: new Set(byKind.map((x) => x.i)), year: new Set(byYear.map((x) => x.i)), best };
    }, [ask]);

    const step = [0.12, 0.27, 0.4, 0.52, 0.66, 0.78].filter((v) => p >= v).length;
    const left = step < 2 ? PAGES.length : step < 3 ? cut.kind.size : step < 4 ? cut.year.size : step < 5 ? 2 : 3;
    const says = ['Someone asks one question.', 'It is really three. So it is taken apart.', 'Each part is sent only where its answer could be.', 'Then only what is current.', 'One part found nothing. So it asks again, in better words.', 'A few pages are left, out of all of them.', 'One answer, and where every piece of it came from.'][step];
    const stateOf = (i: number) => {
        const rank = cut.best.indexOf(i);
        if (step < 2) return 'on';
        if (step === 2) return cut.kind.has(i) ? 'on' : 'off';
        if (step === 3) return cut.year.has(i) ? 'on' : 'off';
        if (rank >= 0 && (rank < 2 || step > 4)) return 'best';
        return 'off';
    };
    return (
        <Frame className="max-w-6xl pt-[15vh] md:pt-[9vh]">
            <p className="mx-auto min-h-[1.5em] max-w-[56ch] text-balance text-base text-muted-foreground md:text-xl">{says}</p>
            <p className="isolate mx-auto mt-3 max-w-[30ch] text-balance text-[clamp(1.35rem,min(3.2vw,5.4vh),3rem)] font-medium leading-[1.22] tracking-[-0.035em]">
                {ask.words.map(([w, part], i) => {
                    const lit = part !== undefined && step >= 1;
                    return <span key={i}><span className={`relative inline-block rounded-full transition-[padding,color] duration-500 ${lit ? 'px-[0.38em] text-[#0a0a0c]' : ''}`}>{part !== undefined && <span aria-hidden="true" className={`absolute inset-0 -z-10 origin-left rounded-full transition-transform duration-500 ${HUES[part]} ${lit ? 'scale-x-100' : 'scale-x-0'}`} style={{ transitionDelay: `${part * 110}ms` }} />}{w}</span> </span>;
                })}
            </p>
            <div className="mt-[2.4vh] flex items-end justify-between gap-4 text-left">
                <p className="text-[clamp(2.2rem,min(6vw,9vh),5rem)] font-medium leading-[0.9] tracking-[-0.055em] tabular-nums">{left}<span className="ml-3 align-baseline text-base font-normal tracking-normal text-muted-foreground md:text-lg">{left === 1 ? 'page' : 'pages'}</span></p>
                <p className={`max-w-[24ch] text-right text-base leading-tight transition-opacity duration-500 md:max-w-none md:text-lg ${step >= 2 ? 'opacity-100' : 'opacity-0'}`}>
                    {step >= 4 ? <><s className="text-muted-foreground">{ask.miss[0]}</s> <span className="font-medium">{ask.miss[1]}</span></> : <>only <span className="font-medium">{ask.kinds.map((k) => KINDS[k]).join(' and ')}</span>{step >= 3 && ', and current'}</>}
                </p>
            </div>
            <div aria-hidden="true" className="mt-3 grid grid-cols-[repeat(24,1fr)] gap-x-[3px] gap-y-[4px] md:grid-cols-[repeat(30,1fr)] md:gap-x-2 md:gap-y-[min(0.55rem,1vh)]">
                {PAGES.map((x, i) => {
                    const s = stateOf(i);
                    const rank = cut.best.indexOf(i) + 1;
                    return (
                        <span key={i} className={`relative h-[min(1.05rem,1.9vh)] transition-[opacity,transform] duration-700 ${s === 'off' ? 'scale-[0.55] opacity-[0.13]' : s === 'best' ? 'z-10 scale-[1.9]' : 'opacity-70'}`} style={{ transitionDelay: `${((i * 13) % 30) * 9}ms` }}>
                            <span className={`absolute inset-0 rounded-[2px] ${s === 'best' ? (near === rank ? 'bg-ember' : 'bg-foreground') : 'bg-foreground/25'}`} />
                            {s === 'best'
                                ? <span className="absolute inset-0 flex items-center justify-center text-[0.6rem] font-semibold leading-none text-[#0a0a0c]">{rank}</span>
                                : <span className="absolute left-[18%] top-[26%] h-px bg-foreground/60 shadow-[0_4px_0_rgb(244_244_246/0.45)]" style={{ width: `${x.w * 0.64}%` }} />}
                        </span>
                    );
                })}
            </div>
            <p className={`mx-auto mt-[2.6vh] min-h-[4.2em] max-w-[44ch] text-balance text-[clamp(1.1rem,min(2vw,3.3vh),1.75rem)] font-medium leading-[1.3] tracking-[-0.02em] transition-opacity duration-700 sm:min-h-[2.6em] ${step >= 6 ? 'opacity-100' : 'opacity-0'}`}>
                {ask.answer.map(([t, from]) => (
                    <span key={t} onPointerEnter={() => setNear(from ?? null)} onPointerLeave={() => setNear(null)} className={`transition-colors duration-200 ${near === from ? 'text-ember' : ''}`}>{t}<sup className="ml-0.5 text-[0.62em]">{from}</sup> </span>
                ))}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5 md:gap-2.5">
                {ASKS.map((a, i) => <button key={a.name} type="button" aria-pressed={i === n} onClick={() => { setN(i); setNear(null); again(); }} className={`min-h-11 whitespace-nowrap rounded-full border px-3 text-[0.9rem] font-medium transition-colors duration-200 md:px-5 md:text-base ${i === n ? 'border-foreground bg-foreground text-background' : 'border-foreground/25 hover:border-foreground'}`}>{a.name}</button>)}
            </div>
        </Frame>
    );
};

export default Search;
