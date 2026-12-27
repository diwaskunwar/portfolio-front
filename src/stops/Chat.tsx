import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useRun } from './useRun';
import { Frame } from './parts';

/* What a good chat system does with a message. Invented conversations. */
const HUES = ['bg-sky-400/90', 'bg-ember', 'bg-violet-400/90'];
type Bit = [string, number?];
interface Talk { name: string; first: Bit[]; ask: string; second: Bit[]; story: Bit[]; reply: string; act: string; done: string }
const TALKS: Talk[] = [
    {
        name: 'A late parcel',
        first: [['Hey, my'], ['order still isn’t here', 0]],
        ask: 'Sorry about that. Which one is it?',
        second: [['The'], ['blue lamp.', 1], ['It’s a gift, for'], ['Friday', 2]],
        story: [['A'], ['late order,', 0], ['the'], ['blue lamp,', 1], ['wanted by'], ['Friday.', 2]],
        reply: 'Found it. I can have it with you on Thursday.', act: 'Send it express', done: 'On its way',
    },
    {
        name: 'An appointment',
        first: [['I need to'], ['move my appointment', 0]],
        ask: 'Of course. Which day is better?',
        second: [['Saturday morning,', 1], ['but with the'], ['same doctor', 2]],
        story: [['An'], ['appointment to move,', 0], ['to'], ['Saturday morning,', 1], ['with the'], ['same doctor.', 2]],
        reply: 'The same doctor is free at ten.', act: 'Take Saturday, 10:00', done: 'Booked',
    },
    {
        name: 'New shoes',
        first: [['Do you have these in a'], ['42', 0], ['?']],
        ask: 'We do. For running, or for every day?',
        second: [['Running.', 1], ['And nothing'], ['too expensive', 2]],
        story: [['A size'], ['42,', 0], ['for'], ['running,', 1], ['and'], ['not too expensive.', 2]],
        reply: 'Two pairs fit all of that.', act: 'Show me both', done: 'Here they are',
    },
];

const Said = ({ bits, seen }: { bits: Bit[]; seen: boolean }) => (
    <>{bits.map(([t, k], i) => <span key={i}><span className={k === undefined ? '' : 'relative isolate inline-block rounded-full px-[0.3em] -mx-[0.15em]'}>{k !== undefined && <span aria-hidden="true" className={`absolute inset-0 -z-10 origin-left rounded-full transition-transform duration-500 ${HUES[k]} ${seen ? 'scale-x-100' : 'scale-x-0'}`} />}{t}</span>{i < bits.length - 1 && bits[i + 1][0] !== '?' ? ' ' : ''}</span>)}</>
);

const Chat = () => {
    const [p, again] = useRun(9);
    const [n, setN] = useState(0);
    const [done, setDone] = useState(false);
    const t = TALKS[n];
    const at = (v: number) => p >= v;
    const says = !at(0.2) ? 'A message is never just a message.' : !at(0.36) ? 'It listens for the parts that matter.' : !at(0.7) ? 'It asks only for what is missing, and remembers the rest.' : !at(0.86) ? 'Now it knows the story.' : 'And a story should end in something you can do.';
    const known = [at(0.26), at(0.6), at(0.66)];
    const row = (on: boolean) => `transition-[opacity,transform] duration-500 ease-out ${on ? 'opacity-100' : 'translate-y-5 opacity-0'}`;
    const theirs = 'ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-[4px] bg-foreground px-4 py-2.5 text-left text-[#0a0a0c] md:px-6 md:py-3.5';
    const ours = 'mr-auto w-fit max-w-[88%] rounded-2xl rounded-bl-[4px] bg-[#1d1d20] px-4 py-2.5 text-left md:px-6 md:py-3.5';
    return (
        <Frame className="max-w-4xl pt-[15vh] md:pt-[9vh]">
            <p className="mx-auto min-h-[1.5em] max-w-[56ch] text-balance text-base text-muted-foreground md:text-xl">{says}</p>
            <p className="isolate mx-auto mt-3 min-h-[2.5em] max-w-[25ch] text-balance text-[clamp(1.5rem,min(3.9vw,6.4vh),3.5rem)] font-medium leading-[1.2] tracking-[-0.04em]">
                {t.story.map(([w, k], i) => {
                    if (k === undefined) return <span key={i} className={`transition-opacity duration-500 ${known[(t.story[i + 1]?.[1] ?? 0)] ? 'opacity-100' : 'opacity-20'}`}>{w} </span>;
                    const on = known[k];
                    return <span key={i}><span className="relative inline-block rounded-full px-[0.32em]"><span aria-hidden="true" className={`absolute inset-0 -z-10 origin-left rounded-full transition-[transform,background-color] duration-500 ${on ? HUES[k] : 'bg-foreground/10'}`} /><span className={`transition-opacity duration-500 ${on ? 'text-[#0a0a0c]' : 'opacity-0'}`}>{w}</span></span> </span>;
                })}
            </p>
            <div className="mx-auto mt-[3vh] max-w-2xl space-y-[1.1vh] text-base leading-snug md:text-[1.3rem]">
                <p className={`${theirs} ${row(at(0.06))}`}><Said bits={t.first} seen={at(0.22)} /></p>
                <p className={`${ours} ${row(at(0.38))}`}>{t.ask}</p>
                <p className={`${theirs} ${row(at(0.5))}`}><Said bits={t.second} seen={at(0.59)} /></p>
                <div className={`${ours} ${row(at(0.8))}`}>
                    <p>{t.reply}</p>
                    <button type="button" tabIndex={at(0.86) ? 0 : -1} onClick={() => setDone(true)} className={`mt-2.5 inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-base font-medium transition-[transform,opacity,background-color] duration-500 ease-out active:scale-[0.97] md:text-lg ${at(0.86) ? '' : 'scale-90 opacity-0'} ${done ? 'bg-lime-300 text-[#0a0a0c]' : 'bg-foreground text-[#0a0a0c]'}`}>
                        {done ? t.done : t.act} {done ? <Check size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
                    </button>
                </div>
            </div>
            <div className="mt-[2.6vh] flex flex-wrap justify-center gap-1.5 md:gap-2.5">
                {TALKS.map((a, i) => <button key={a.name} type="button" aria-pressed={i === n} onClick={() => { setN(i); setDone(false); again(); }} className={`min-h-11 whitespace-nowrap rounded-full border px-3 text-[0.9rem] font-medium transition-colors duration-200 md:px-5 md:text-base ${i === n ? 'border-foreground bg-foreground text-background' : 'border-foreground/25 hover:border-foreground'}`}>{a.name}</button>)}
            </div>
        </Frame>
    );
};

export default Chat;
