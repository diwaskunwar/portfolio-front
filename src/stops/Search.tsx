import { useState } from 'react';
import { useRun } from './useRun';
import { Frame } from './parts';

/*
 * Many searches for one message. Only the way of working is shown: the
 * subjects, the books, the shelves and the answers are invented for this
 * page and have nothing to do with any real system or its content.
 */
interface Look { source: number; shelf: number; words: string; picks: number[] }
interface Ask { name: string; join: string; parts: [string, string]; sources: { name: string; shelves: string[] }[]; looks: [Look[], Look[]]; answers: [string, string] }
const ASKS: Ask[] = [
    {
        name: 'In a kitchen', join: 'and',
        parts: ['Can I freeze fresh pasta,', 'what if the oven catches fire?'],
        sources: [
            { name: 'Recipes', shelves: ['Bread', 'Pasta', 'Soup', 'Fish', 'Cakes', 'Sauces'] },
            { name: 'Mistakes', shelves: ['Timing', 'Storage', 'Salt', 'Knives', 'Fires', 'Burns'] },
            { name: 'Basics', shelves: ['Cold', 'Water', 'Heat', 'Yeast', 'Fat', 'Acid'] },
            { name: 'Manuals', shelves: ['Hob', 'Mixer', 'Kettle', 'Oven', 'Scales', 'Freezer'] },
        ],
        looks: [
            [{ source: 0, shelf: 1, words: 'keeping fresh egg pasta', picks: [3, 7] }, { source: 1, shelf: 1, words: 'pasta stuck together, frozen', picks: [5] }, { source: 2, shelf: 0, words: 'what cold does to dough', picks: [2] }, { source: 3, shelf: 5, words: 'how cold, how long', picks: [8] }],
            [{ source: 1, shelf: 4, words: 'opened the door on a fire', picks: [1, 6] }, { source: 2, shelf: 2, words: 'fire needs air', picks: [4] }, { source: 3, shelf: 3, words: 'flames inside, first step', picks: [2] }],
        ],
        answers: ['Yes. Dust it, freeze it flat, use it within a month.', 'Keep the door shut and turn it off. If it spreads, get out and call for help.'],
    },
    {
        name: 'On a trip', join: 'and',
        parts: ['Can my cat come on the train,', 'what if I lose my passport?'],
        sources: [
            { name: 'Tickets', shelves: ['Seats', 'Refunds', 'Animals', 'Luggage', 'Groups', 'Night'] },
            { name: 'Stories', shelves: ['Delays', 'Pets', 'Food', 'Lost', 'Weather', 'Borders'] },
            { name: 'Basics', shelves: ['Money', 'Health', 'Papers', 'Phones', 'Tipping', 'Comfort'] },
            { name: 'Contacts', shelves: ['Hotels', 'Police', 'Taxis', 'Embassies', 'Banks', 'Stations'] },
        ],
        looks: [
            [{ source: 0, shelf: 2, words: 'small animal, in a carrier', picks: [1, 4] }, { source: 1, shelf: 1, words: 'a cat on a long journey', picks: [6] }, { source: 2, shelf: 5, words: 'keeping a pet calm', picks: [3] }, { source: 3, shelf: 5, words: 'ask before you board', picks: [9] }],
            [{ source: 1, shelf: 3, words: 'passport gone, what helped', picks: [2, 7] }, { source: 2, shelf: 2, words: 'copies and proof of who you are', picks: [5] }, { source: 3, shelf: 3, words: 'nearest one, open today', picks: [0] }],
        ],
        answers: ['Usually, in a closed carrier. Check with the train company first.', 'Report it, then go to your embassy with a copy and a photo.'],
    },
];
const FILL = ['bg-sky-400', 'bg-ember'];
const DEEP = 10;

const Search = () => {
    const [p, again] = useRun(10);
    const [n, setN] = useState(0);
    const [only, setOnly] = useState<number | null>(null);
    const ask = ASKS[n];
    const step = [0.1, 0.23, 0.36, 0.5, 0.65, 0.8].filter((v) => p >= v).length;
    const looks = ask.looks.flatMap((l, q) => l.map((x) => ({ ...x, q })));
    const picks = looks.reduce((s, l) => s + l.picks.length, 0);
    const left = step < 3 ? 240 : step < 5 ? looks.length * DEEP : picks;
    const says = [
        'One message comes in.',
        'It is two questions, and they have nothing to do with each other.',
        'Each goes to every kind of source that might know, and skips the rest.',
        'Inside each source, only the right shelf is opened.',
        'Then many searches run at once, each asking in its own words.',
        'Every search keeps only what fits.',
        'What they found comes back together. Two questions, two answers.',
    ][step];
    const dim = (q: number) => (only !== null && only !== q ? 'opacity-20' : '');

    return (
        <Frame className="max-w-6xl pt-[15vh] md:pt-[11vh]">
            <p className="mx-auto min-h-[2.6em] max-w-[62ch] text-balance text-base leading-snug text-muted-foreground sm:min-h-[1.4em] md:text-xl">{says}</p>
            <p className="isolate mx-auto mt-2 max-w-[34ch] text-balance text-[clamp(1.2rem,min(2.9vw,5vh),2.7rem)] font-medium leading-[1.24] tracking-[-0.035em]">
                {ask.parts.map((t, q) => (
                    <span key={t}>
                        {q === 1 && `${ask.join} `}
                        <button type="button" aria-pressed={only === q} onClick={() => setOnly(only === q ? null : q)} className={`relative inline rounded-full transition-[padding,color,opacity] duration-500 ${step >= 1 ? 'px-[0.4em] text-[#0a0a0c]' : 'text-inherit'} ${dim(q)}`}>
                            <span aria-hidden="true" className={`absolute inset-0 -z-10 origin-left rounded-full transition-transform duration-500 ${FILL[q]} ${step >= 1 ? 'scale-x-100' : 'scale-x-0'}`} />{t}
                        </button>{' '}
                    </span>
                ))}
            </p>
            <div aria-hidden="true" className="mt-[2.2vh] grid grid-cols-4 gap-x-3 text-left md:gap-x-9">
                {ask.sources.map((s, i) => {
                    const mine = looks.filter((l) => l.source === i);
                    return (
                        <div key={s.name}>
                            <div className="flex h-7 items-center justify-between border-b border-foreground/20 md:h-9">
                                <span className="text-[0.85rem] font-medium tracking-[-0.02em] md:text-xl">{s.name}</span>
                                <span className="flex gap-1">{[0, 1].map((q) => { const asked = mine.some((l) => l.q === q); return <span key={q} className={`h-2 w-2 rounded-full transition-[transform,opacity] duration-500 md:h-2.5 md:w-2.5 ${asked ? FILL[q] : 'border border-foreground/40'} ${step >= 2 ? 'scale-100' : 'scale-0'} ${dim(q)}`} style={{ transitionDelay: `${i * 90}ms` }} />; })}</span>
                            </div>
                            <ul className="mt-2 space-y-[0.7vh]">
                                {s.shelves.map((shelf, r) => {
                                    const look = mine.find((l) => l.shelf === r);
                                    const shut = step >= 3 && !look;
                                    return (
                                        <li key={shelf} className={`flex items-center gap-2 transition-opacity duration-500 ${shut ? 'opacity-[0.16]' : look ? dim(look.q) : ''}`} style={{ transitionDelay: `${((i * 5 + r * 3) % 9) * 40}ms` }}>
                                            <span className={`hidden w-[4.6rem] shrink-0 text-[0.95rem] leading-none md:block ${step >= 3 && look ? 'font-medium' : 'text-muted-foreground'}`}>{shelf}</span>
                                            <span className="flex h-[min(1.35rem,2.4vh)] flex-1 items-end gap-[2px]">
                                                {Array.from({ length: DEEP }, (_, b) => {
                                                    const kept = look && look.picks.includes(b);
                                                    const gone = step >= 5 && look && !kept;
                                                    const tall = 58 + ((i * 17 + r * 29 + b * 41) % 42);
                                                    return <span key={b} className={`flex-1 rounded-[1px] transition-[transform,opacity,background-color] duration-500 ${step >= 3 && look ? FILL[look.q] : 'bg-foreground/35'} ${gone ? 'opacity-[0.16]' : ''} ${step >= 5 && kept ? 'scale-x-[1.35] scale-y-[1.25]' : ''}`} style={{ height: `${tall}%`, transformOrigin: 'bottom', transitionDelay: `${b * 28}ms` }} />;
                                                })}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                            <ul className="mt-[1.6vh] hidden min-h-[5.4rem] space-y-1.5 text-[1.02rem] leading-[1.2] md:block">
                                {mine.map((l, k) => <li key={l.words} className={`flex gap-2 transition-[opacity,transform] duration-500 ${step >= 4 ? '' : 'translate-y-3 opacity-0'} ${dim(l.q)}`} style={{ transitionDelay: `${(i * 2 + k) * 80}ms` }}><span className={`mt-[0.42em] h-2 w-2 shrink-0 rounded-full ${FILL[l.q]}`} />{l.words}</li>)}
                            </ul>
                        </div>
                    );
                })}
            </div>
            {/* A phone has no room under each source, so the words are a list. */}
            <div className="relative mt-3 h-[8.4rem] md:mt-0 md:h-[min(6.4rem,12vh)]">
                <ul aria-hidden="true" className={`absolute inset-0 grid grid-cols-2 content-start gap-x-4 gap-y-1 text-left text-[0.85rem] leading-[1.2] transition-opacity duration-500 md:hidden ${step === 4 || step === 5 ? '' : 'opacity-0'}`}>
                    {looks.map((l) => <li key={l.words} className={`flex gap-1.5 ${dim(l.q)}`}><span className={`mt-[0.35em] h-1.5 w-1.5 shrink-0 rounded-full ${FILL[l.q]}`} />{l.words}</li>)}
                </ul>
                <div className={`absolute inset-0 grid content-center gap-3 text-left transition-[opacity,transform] duration-700 md:grid-cols-2 md:gap-10 ${step >= 6 ? '' : 'translate-y-4 opacity-0'}`}>
                    {ask.answers.map((a, q) => <p key={a} className={`flex gap-3 text-[1rem] font-medium leading-[1.25] tracking-[-0.02em] transition-opacity duration-300 md:text-[1.4rem] ${dim(q)}`}><span aria-hidden="true" className={`mt-[0.3em] h-3 w-3 shrink-0 rounded-full ${FILL[q]}`} /><span>{a} <span className="whitespace-nowrap font-normal text-muted-foreground">{ask.looks[q].reduce((s, l) => s + l.picks.length, 0)} pages</span></span></p>)}
                </div>
                <p className={`absolute inset-0 hidden items-center justify-center text-[clamp(2.4rem,5vw,4.6rem)] font-medium tracking-[-0.055em] tabular-nums transition-opacity duration-500 md:flex ${step < 6 ? '' : 'opacity-0'}`}>{left}<span className="ml-3 mt-4 text-lg font-normal tracking-normal text-muted-foreground">pages left to read</span></p>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 md:gap-2.5">
                {ASKS.map((a, i) => <button key={a.name} type="button" aria-pressed={i === n} onClick={() => { setN(i); setOnly(null); again(); }} className={`min-h-11 whitespace-nowrap rounded-full border px-4 text-[0.95rem] font-medium transition-colors duration-200 md:px-5 md:text-base ${i === n ? 'border-foreground bg-foreground text-background' : 'border-foreground/25 hover:border-foreground'}`}>{a.name}</button>)}
            </div>
        </Frame>
    );
};

export default Search;
