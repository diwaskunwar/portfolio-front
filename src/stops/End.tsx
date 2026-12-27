import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, Check, Copy, X } from 'lucide-react';
import TextResume from '@/components/TextResume';
import { EASE, pilot, useStop } from '@/flight/state';
import { EMAIL, EMAIL_URL, GITHUB_URL, HUGGINGFACE_URL, LINKEDIN_URL, RESUME_DOWNLOAD_URL } from '@/lib/links';
import { Button, Frame } from './parts';

/* The reader's side of the first mail, and what he says to it. */
const OPENERS: { have: string; reply: string; start?: string; struck?: string; says?: string; subject?: string }[] = [
    { have: 'no idea, help', start: 'Hi Diwas, I don’t know', struck: 'what it is', says: 'need help.', subject: 'Hi Diwas, I need help', reply: 'Perfect brief. Tell me what hurts, we can name it later.' },
    { have: 'a hard problem', reply: 'Good. Tell me what is broken and why it matters.' },
    { have: 'messy data', reply: 'My favourite kind. Start with the worst file.' },
    { have: 'a job for you', reply: 'Tell me the hard part. A copied and pasted description gets whatever it deserves.' },
    { have: 'a football opinion', reply: 'Bring expected goals. Feelings are not a metric.' },
];

const hour = () => +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', hourCycle: 'h23' }).format(new Date());
const clock = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit' }).format(new Date());

/** The last thing: his reader's first mail, already half written. */
const End = () => {
    const { active } = useStop();
    const [i, setI] = useState(0);
    const [chosen, setChosen] = useState(false);
    const [time, setTime] = useState(clock);
    const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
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
    const { have, reply, start = 'Hi Diwas, I have', struck, says = `${have}.`, subject = `Hi Diwas, I have ${have}` } = OPENERS[i];
    const late = hour() >= 23 || hour() < 6;
    return (
        <Frame className="pt-8 md:pt-0">
            <h2 className="text-[clamp(2.05rem,min(7.6vw,11.5vh),7rem)] font-medium leading-[1.02] tracking-[-0.05em]">
                <span className="block whitespace-nowrap text-muted-foreground">{start}</span>
                <span className="relative block h-[1.2em] overflow-hidden whitespace-nowrap">
                    <AnimatePresence initial={false}>
                        <m.span key={have} initial={{ y: '105%' }} animate={{ y: 0 }} exit={{ y: '-105%' }} transition={{ duration: 0.6, ease: EASE }} className="absolute inset-x-0">{struck && <><s className="relative text-muted-foreground no-underline">{struck}<m.span aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.45, ease: EASE, delay: 0.75 }} className="absolute -inset-x-[0.04em] top-[58%] h-[0.07em] origin-left bg-ember" /></s>{' '}</>}{says}</m.span>
                    </AnimatePresence>
                </span>
            </h2>
            <div className="mt-5 flex flex-wrap justify-center gap-1.5 md:mt-8 md:gap-3">
                {OPENERS.map((o, k) => (
                    <button key={o.have} type="button" aria-pressed={k === i} onClick={() => { setI(k); setChosen(true); }} className={`min-h-11 rounded-full border px-2.5 text-[0.84rem] transition-colors duration-300 md:px-5 md:text-base ${k === i ? 'border-foreground bg-foreground text-background' : 'border-foreground/25 hover:border-foreground'}`}>{o.have}</button>
                ))}
            </div>
            <p className="mx-auto mt-5 flex min-h-[3.2em] max-w-[40ch] items-center justify-center text-balance text-lg leading-snug md:mt-7 md:min-h-[2em] md:max-w-none md:text-[1.6rem] md:font-medium md:tracking-[-0.025em]">{reply}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3 md:mt-6">
                <a href={`${EMAIL_URL}?subject=${encodeURIComponent(subject)}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-6 font-medium text-background transition-colors duration-200 hover:bg-foreground/85">Send it <ArrowUpRight size={17} aria-hidden="true" /></a>
                <Button quiet onClick={copy}>{state === 'done' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}<span aria-live="polite">{state === 'done' ? 'Copied' : state === 'failed' ? 'Could not copy' : 'Copy email'}</span></Button>
            </div>
            <p className="mt-5 text-balance text-muted-foreground md:mt-6"><span data-allow-copy className="text-foreground">{EMAIL}</span><span className="block text-balance md:mt-1">It is <time className="tabular-nums">{time}</time> in Kathmandu. {late ? 'I should be asleep.' : 'I am probably awake.'}</span></p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 border-t border-foreground/15 pt-4 text-muted-foreground md:mt-6 md:pt-4">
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
