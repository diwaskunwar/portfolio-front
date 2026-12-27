import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, Check, Copy, X } from 'lucide-react';
import TextResume from '@/components/TextResume';
import { EASE, pilot, useStop } from '@/flight/state';
import { EMAIL, EMAIL_URL, GITHUB_URL, HUGGINGFACE_URL, LINKEDIN_URL, RESUME_DOWNLOAD_URL } from '@/lib/links';
import { Button, Frame } from './parts';

/* The reader's side of the first mail, and what he says to it. */
const OPENERS: { have: string; body: string; struck?: string; reply: string }[] = [
    { have: 'no idea, help', struck: 'I don’t know what it is.', body: 'I need help', reply: 'Perfect brief. Tell me what hurts, we can name it later.' },
    { have: 'a hard problem', body: 'I have a hard problem', reply: 'Good. Tell me what is broken and why it matters.' },
    { have: 'messy data', body: 'I have messy data', reply: 'My favourite kind. Start with the worst file.' },
    { have: 'a job for you', body: 'I have a job for you', reply: 'Tell me the hard part. A pasted description gets a pasted answer.' },
    { have: 'a football opinion', body: 'I have a football opinion', reply: 'Bring expected goals. Feelings are not a metric.' },
    /* Empty: the reader writes it. */
    { have: 'custom', body: '', reply: 'No matter how good it is, someone always needs a custom feature.' },
];

const hour = () => +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', hourCycle: 'h23' }).format(new Date());
const clock = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit' }).format(new Date());

const today = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

/** The last thing: his reader's first mail, already half written. */
const End = () => {
    const { active } = useStop();
    const [i, setI] = useState(0);
    const [chosen, setChosen] = useState(false);
    const [time, setTime] = useState(clock);
    const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
    const [own, setOwn] = useState('');
    const paper = useRef<HTMLTextAreaElement>(null);
    const text = useRef<HTMLDialogElement>(null);
    /* It offers them in turn until one is chosen. */
    useEffect(() => {
        if (!active) return;
        setTime(clock());
        const t = window.setInterval(() => setTime(clock()), 10000);
        const go = chosen || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : window.setInterval(() => setI((k) => (k + 1) % OPENERS.length), 3200);
        return () => { window.clearInterval(t); window.clearInterval(go); };
    }, [active, chosen]);
    const copy = async () => {
        try { await navigator.clipboard.writeText(EMAIL); setState('done'); } catch { setState('failed'); }
        window.setTimeout(() => setState('idle'), 2400);
    };
    const { have, body, struck, reply } = OPENERS[i];
    const custom = !body;
    useEffect(() => { if (custom && chosen) paper.current?.focus({ preventScroll: true }); }, [custom, chosen]);
    const mail = custom
        ? `${EMAIL_URL}?subject=${encodeURIComponent('Hi Diwas')}${own.trim() ? `&body=${encodeURIComponent(`Hi Diwas,\n\n${own.trim()}`)}` : ''}`
        : `${EMAIL_URL}?subject=${encodeURIComponent(`Hi Diwas, ${body}`)}`;
    const late = hour() >= 23 || hour() < 6;
    return (
        <Frame className="pt-12 md:pt-0">
            {/* A one page letter, as it would look on paper. */}
            <div className="mx-auto w-full max-w-[42rem] -rotate-1 rounded-[4px] bg-gradient-to-br from-[#fafafb] to-[#dfdfe3] px-5 pb-3 pt-4 text-left text-background shadow-[0_30px_60px_-18px_rgb(0_0_0/0.9)] md:px-10 md:pb-4 md:pt-6">
                <div className="flex flex-wrap justify-between gap-x-6 border-b border-background/15 pb-2.5 text-[0.8rem] md:pb-3 md:text-[0.95rem]">
                    <span>To: <span data-allow-copy className="font-medium">{EMAIL}</span></span>
                    <span className="hidden text-background/70 sm:inline">{today()}</span>
                </div>
                <h2 className="mt-4 text-[1.55rem] font-medium leading-[1.2] tracking-[-0.035em] md:mt-6 md:text-[clamp(1.9rem,5vh,2.7rem)]">
                    Hi Diwas,
                    <span className="relative mt-2 block h-[2.5em] overflow-hidden md:mt-3">
                        <AnimatePresence initial={false}>
                            <m.span key={have} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="absolute inset-0 block">
                                {struck && <span className="block"><s className="relative inline-block whitespace-nowrap text-background/60 no-underline">{struck}<m.span aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, ease: EASE, delay: 0.7 }} className="absolute -right-[0.15em] left-0 top-[54%] h-[0.08em] origin-left bg-ember" /></s></span>}
                                {custom
                                    ? <textarea ref={paper} value={own} onChange={(e) => setOwn(e.target.value)} onFocus={() => setChosen(true)} maxLength={600} rows={2} aria-label="Your own message" placeholder="Write it your way" className="block h-full w-full resize-none bg-transparent leading-[1.2] tracking-[inherit] caret-ember outline-none placeholder:text-background/55" />
                                    : `${body}.`}
                            </m.span>
                        </AnimatePresence>
                    </span>
                </h2>
                <p aria-hidden="true" className="mt-3 flex justify-between text-[0.75rem] text-background/65 md:mt-4 md:text-[0.85rem]"><span>hi-diwas.pdf</span><span>Page 1 of 1</span></p>
            </div>
            <div className="mt-5 flex flex-wrap justify-center gap-1.5 md:mt-9 md:[@media(max-height:700px)]:mt-6 md:gap-3">
                {OPENERS.map((o, k) => (
                    <button key={o.have} type="button" aria-pressed={k === i} onClick={() => { setI(k); setChosen(true); }} className={`min-h-10 rounded-full border px-2.5 md:min-h-11 text-[0.84rem] transition-colors duration-300 md:px-5 md:text-base ${k === i ? 'border-foreground bg-foreground text-background' : 'border-foreground/25 hover:border-foreground'}`}>{o.have}</button>
                ))}
            </div>
            <p className="mx-auto mt-3 flex min-h-[2.8em] max-w-[40ch] items-center justify-center text-balance text-lg leading-snug md:mt-7 md:[@media(max-height:700px)]:mt-3 md:min-h-[2em] md:max-w-none md:text-[1.6rem] md:font-medium md:tracking-[-0.025em]">{reply}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-3 md:mt-6 md:[@media(max-height:700px)]:mt-4">
                <a href={mail} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-6 font-medium text-background transition-colors duration-200 hover:bg-foreground/85">Send it <ArrowUpRight size={17} aria-hidden="true" /></a>
                <Button quiet onClick={copy}>{state === 'done' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}<span aria-live="polite">{state === 'done' ? 'Copied' : state === 'failed' ? 'Could not copy' : 'Copy email'}</span></Button>
            </div>
            <p className="mt-6 hidden text-muted-foreground md:block md:[@media(max-height:700px)]:hidden">It is <time className="tabular-nums">{time}</time> in Kathmandu. {late ? 'I should be asleep.' : 'I am probably awake.'}</p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-0 border-t border-foreground/15 pt-2 text-[0.95rem] md:gap-x-6 md:text-base text-muted-foreground md:mt-6 md:pt-4">
                <a className="py-1.5 hover:text-foreground" href={RESUME_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">Résumé</a>
                <button type="button" onClick={() => text.current?.showModal()} className="py-1.5 hover:text-foreground">Plain text version</button>
                <a className="py-1.5 hover:text-foreground" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                <a className="py-1.5 hover:text-foreground" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub</a>
                <a className="py-1.5 hover:text-foreground" href={HUGGINGFACE_URL} target="_blank" rel="noopener noreferrer">Hugging Face</a>
                <button type="button" onClick={() => pilot.flyTo('top')} className="py-1.5 hover:text-foreground">Back to the start</button>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Designed and developed by <s>Claude</s> Diwas Kunwar</p>
            <dialog ref={text} aria-label="Plain text version" onClick={(e) => e.target === text.current && text.current.close()} className="more"><form method="dialog" className="sticky top-0 flex justify-end p-4"><button aria-label="Close" className="flex h-11 w-11 items-center justify-center rounded-full border border-foreground/25 bg-background"><X size={18} /></button></form><div className="-mt-20 text-left"><TextResume /></div></dialog>
        </Frame>
    );
};

export default End;
