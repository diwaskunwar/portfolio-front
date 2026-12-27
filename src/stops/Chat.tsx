import { useState } from 'react';
import { Check } from 'lucide-react';
import { useRun } from './useRun';
import { Frame } from './parts';

/*
 * What a good chat system does before it answers: it looks at what it
 * already has. The customer, the order and the numbers are invented.
 */
type Field = 'who' | 'what' | 'state' | 'place' | 'phone';
const LABEL: Record<Field, string> = { who: 'Customer', what: 'Order', state: 'Status', place: 'Address', phone: 'Number' };
const FIELDS = Object.keys(LABEL) as Field[];
const HUE: Record<Field, string> = { who: 'bg-foreground', what: 'bg-sky-400', state: 'bg-lime-300', place: 'bg-violet-400', phone: 'bg-ember' };
const TRACK = ['Placed', 'Being prepared', 'On its way', 'With you'];

type Bits = (string | Field)[];
const TALKS = ['Is my order ready?', 'I want to order'];
const PLACES = ['your home', 'your work'];
const PHONES = ['•• 42', '•• 87'];

const Chat = () => {
    const [p, again] = useRun(7);
    const [n, setN] = useState(0);
    /* The first customer is on file. The second is not: nothing is known of
       them but what they said, so two places stand empty until they answer. */
    const [place, setPlace] = useState<string | null>(PLACES[0]);
    const [phone, setPhone] = useState<string | null>(PHONES[0]);
    const [done, setDone] = useState(false);
    const fresh = n === 1;
    const at = (v: number) => p >= v;
    const missing = [place, phone].filter((v) => !v).length;
    const value: Record<Field, string> = {
        who: fresh ? 'New here' : 'Maya',
        what: 'blue lamp',
        state: !fresh ? 'being prepared' : done ? 'ordered' : missing ? `needs ${missing} ${missing > 1 ? 'things' : 'thing'}` : 'ready to order',
        place: place ?? '',
        phone: phone ?? '',
    };
    const was: Partial<Record<Field, string>> = fresh ? {} : { place: place === PLACES[0] ? undefined : PLACES[0], phone: phone === PHONES[0] ? undefined : PHONES[0] };
    const changed = !!(was.place || was.phone);
    const asking: Field | null = !fresh ? null : !place ? 'place' : !phone ? 'phone' : null;
    const found = (i: number) => at(0.24 + i * 0.065);

    const says = !at(0.18) ? 'A message comes in.'
        : !at(0.6) ? 'Before it answers, it looks at what it already knows.'
        : fresh ? (done ? 'Two questions, not a form.' : asking === 'place' ? 'Two things are missing. It asks for those, and nothing else.' : asking ? 'One left.' : 'Nothing missing any more.')
        : done ? 'One message in, one answer out.'
        : changed ? 'Changed once, and it remembers from now on.'
        : 'It has everything, so it does not ask. It tells.';
    const reply: Bits = !fresh
        ? done ? ['Perfect. We will call', 'phone', 'when it is at the door.'] : ['Hi', 'who', '. Your', 'what', 'is', 'state', 'right now. It comes to', 'place', 'on Friday, and we will call you on', 'phone', '.']
        : done ? ['Ordered. It goes to', 'place', ', and we will call', 'phone', 'before it leaves.']
        : asking === 'place' ? ['One', 'what', ', good choice. Where should it go?']
        : asking ? ['To', 'place', ', got it. Which number can we call?']
        : ['One', 'what', ', to', 'place', ', and we call', 'phone', '. Shall I order it?'];
    const line = (bits: Bits) => bits.map((b, i) => {
        const field = (FIELDS as string[]).includes(b) ? (b as Field) : null;
        const gap = i > 0 && !/^[.,]/.test(b) ? ' ' : '';
        if (!field || field === 'who') return <span key={i}>{gap}{field ? value.who : b}</span>;
        return <span key={i}>{gap}<span key={value[field]} className={`inline-block rounded-full px-[0.42em] text-[#0a0a0c] chat-new ${HUE[field]}`}>{value[field]}</span></span>;
    });
    const row = (on: boolean) => `transition-[opacity,transform] duration-500 ease-out ${on ? 'opacity-100' : 'pointer-events-none translate-y-5 opacity-0'}`;
    const small = 'min-h-11 whitespace-nowrap rounded-full px-3.5 text-[0.95rem] font-medium transition-[transform,background-color,border-color] duration-200 active:scale-[0.97] md:px-6 md:text-lg';
    const pick = (i: number) => { setN(i); setPlace(i ? null : PLACES[0]); setPhone(i ? null : PHONES[0]); setDone(false); again(); };
    const act = at(0.76) ? 0 : -1;
    const plain = `${small} border border-foreground/30 hover:border-foreground`;

    return (
        <Frame className="max-w-5xl pt-[15vh] md:pt-[10vh]">
            <p className="mx-auto min-h-[2.6em] max-w-[62ch] text-balance text-base leading-snug text-muted-foreground sm:min-h-[1.4em] md:text-xl">{says}</p>
            <div className="mt-[2vh] text-left">
                <p className={`ml-auto w-fit max-w-[90%] rounded-[1.6rem] rounded-br-[5px] bg-foreground px-5 py-3 text-[clamp(1.2rem,min(2.6vw,4.4vh),2.3rem)] font-medium leading-tight tracking-[-0.03em] text-[#0a0a0c] md:px-8 md:py-4 ${row(at(0.05))}`}>{fresh ? 'I want to order the blue lamp.' : 'Hey, is my order ready?'}</p>

                <dl className={`my-[2.4vh] grid grid-cols-3 gap-x-3 gap-y-1 md:grid-cols-5 md:gap-x-6 ${row(at(0.18))}`}>
                    {FIELDS.map((f, i) => (
                        <div key={f} className={`relative border-t border-foreground/20 py-1.5 md:col-span-1 md:py-3 ${f === 'phone' ? 'col-span-2' : ''}`}>
                            <span aria-hidden="true" className={`absolute inset-x-0 -top-px h-[2px] origin-left transition-transform duration-500 ${HUE[f]} ${found(i) && value[f] ? 'scale-x-100' : 'scale-x-0'}`} />
                            <dt className="text-[0.85rem] leading-tight text-muted-foreground md:text-base">{LABEL[f]}</dt>
                            <dd className={`whitespace-nowrap font-medium leading-tight tracking-[-0.03em] transition-opacity duration-500 first-letter:uppercase md:mt-1 md:text-[1.35rem] ${found(i) ? 'opacity-100' : 'opacity-0'}`}>
                                {was[f] && <s className="mr-2 font-normal text-muted-foreground md:mr-0 md:block md:text-base">{was[f]}</s>}{value[f] || <span className={`inline-block rounded-md border border-dashed px-2 text-[0.9rem] font-normal normal-case tracking-normal transition-colors duration-300 md:px-3 md:py-0.5 md:text-lg ${asking === f && at(0.6) ? 'chat-ask border-ember text-ember' : 'border-foreground/40 text-muted-foreground'}`}>{asking === f && at(0.6) ? 'asking' : 'we don’t have it'}</span>}
                            </dd>
                        </div>
                    ))}
                </dl>

                {n === 0 && (
                    <ol aria-label="Where the order is" className={`mb-[2.4vh] hidden grid-cols-4 gap-2 md:grid ${row(at(0.5))}`}>
                        {TRACK.map((s, i) => <li key={s} className={`text-base ${i <= 1 ? '' : 'text-muted-foreground'}`}><span className={`relative mb-2 block h-1.5 overflow-hidden rounded-full ${i < 1 ? 'bg-lime-300' : 'bg-foreground/15'}`}>{i === 1 && <span className="chat-working absolute inset-0 rounded-full bg-lime-300" />}</span>{s}</li>)}
                    </ol>
                )}

                <div className={`w-fit max-w-[94%] rounded-[1.6rem] rounded-bl-[5px] bg-[#1b1b1e] px-5 py-3.5 text-[clamp(1.08rem,min(2.1vw,3.6vh),1.8rem)] font-medium leading-[1.42] tracking-[-0.025em] md:px-8 md:py-5 ${row(at(0.6))}`} aria-live="polite">
                    {line(reply)}
                </div>
                <div className={`mt-[1.6vh] flex gap-1.5 md:gap-3 ${row(at(0.76))}`}>
                    {asking === 'place' && PLACES.map((v) => <button key={v} type="button" tabIndex={act} onClick={() => setPlace(v)} className={plain}>{v === PLACES[0] ? 'To my home' : 'To my work'}</button>)}
                    {asking === 'phone' && PHONES.map((v) => <button key={v} type="button" tabIndex={act} onClick={() => setPhone(v)} className={plain}>Call {v}</button>)}
                    {!asking && <button type="button" tabIndex={act} disabled={done} onClick={() => setDone(true)} className={`${small} inline-flex items-center gap-2 text-[#0a0a0c] ${done ? 'bg-lime-300' : 'bg-foreground hover:bg-foreground/85'}`}>{done ? <>Done <Check size={17} aria-hidden="true" /></> : fresh ? 'Yes, order it' : 'All correct'}</button>}
                    {!asking && !fresh && <>
                        <button type="button" tabIndex={act} onClick={() => { setPhone(phone === PHONES[0] ? PHONES[1] : PHONES[0]); setDone(false); }} className={plain}>{phone === PHONES[0] ? 'New number' : 'Old number'}</button>
                        <button type="button" tabIndex={act} onClick={() => { setPlace(place === PLACES[0] ? PLACES[1] : PLACES[0]); setDone(false); }} className={plain}>{place === PLACES[0] ? 'To work' : 'To home'}</button>
                    </>}
                    {fresh && !asking && <button type="button" tabIndex={act} onClick={() => { setPlace(null); setPhone(null); setDone(false); }} className={plain}>Start again</button>}
                </div>
            </div>
            <div className="mt-[2.6vh] flex justify-center gap-1.5 md:gap-2.5">
                {TALKS.map((a, i) => <button key={a} type="button" aria-pressed={i === n} onClick={() => pick(i)} className={`min-h-11 whitespace-nowrap border-b-2 px-3 text-[0.95rem] font-medium transition-colors duration-200 md:px-5 md:text-lg ${i === n ? 'border-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>{a}</button>)}
            </div>
        </Frame>
    );
};

export default Chat;
