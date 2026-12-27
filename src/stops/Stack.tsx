import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useStop } from '@/flight/state';
import { Button, Frame } from './parts';

/* The system at Next AI, from what people touch down to what holds it up.
   Kinds of parts only: no client, no internal name, no size. */
const LAYERS: { name: string; parts: string[]; says: string }[] = [
    { name: 'People use', parts: ['Chat systems', 'Voice systems', 'Bots', 'Document search'], says: 'Someone asks a question, typed or spoken.' },
    { name: 'Answers', parts: ['RAG systems', 'Tuned LLMs', 'Speech', 'Vision'], says: 'The right passages are found, and a model answers from them.' },
    { name: 'Backend', parts: ['FastAPI', 'Microservices', 'Queues', 'Webhooks'], says: 'Services I designed carry it, and plug into what a business already runs.' },
    { name: 'Memory', parts: ['Qdrant', 'MongoDB', 'MinIO', 'Redis'], says: 'Meaning, records and files each have their own place.' },
    { name: 'Holds it up', parts: ['Docker', 'Kubernetes', 'Ray', 'Jenkins'], says: 'Backend and models are built, shipped, scaled and kept alive.' },
];
/* The part each request leans on, layer by layer. */
const TRIPS = [[1, 2, 0, 2, 2], [3, 0, 1, 0, 1], [0, 1, 0, 1, 0], [2, 3, 3, 3, 3]];

/** The whole stack, and a request going down through it. */
const Stack = () => {
    const { active } = useStop();
    const reduce = useReducedMotion();
    const [step, setStep] = useState(0);
    const [trip, setTrip] = useState(0);
    const [held, setHeld] = useState<number | null>(null);
    const timer = useRef(0);

    useEffect(() => {
        if (!active || reduce) return;
        timer.current = window.setInterval(() => setStep((s) => {
            if (s < LAYERS.length) return s + 1;
            setTrip((t) => (t + 1) % TRIPS.length);
            return 0;
        }), 1050);
        return () => window.clearInterval(timer.current);
    }, [active, reduce, trip]);

    const at = held ?? Math.min(step, LAYERS.length - 1);
    return (
        <Frame className="pt-[11vh] md:pt-[9vh]">
            <p className="mx-auto max-w-[24ch] text-balance text-[clamp(1.45rem,min(3.6vw,6vh),3.3rem)] font-medium leading-[1.04] tracking-[-0.04em]">I designed the system, built it, and kept it running.</p>
            <ul className="mx-auto mt-4 max-w-5xl text-left md:mt-[3.4vh]" onPointerLeave={() => setHeld(null)}>
                {LAYERS.map((l, i) => {
                    const on = held === null ? i <= step : i === held;
                    return (
                        <li key={l.name} onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(i)} onClick={() => setHeld(held === i ? null : i)} className="relative grid items-center gap-x-5 border-t border-foreground/15 py-1.5 last:border-b sm:grid-cols-[8.5rem_1fr] md:py-[1.1vh]">
                            <span aria-hidden="true" className={`absolute inset-x-0 -top-px h-px origin-left bg-foreground transition-transform duration-700 ${i <= step && held === null ? 'scale-x-100' : 'scale-x-0'}`} />
                            <span className={`text-sm transition-colors duration-500 md:text-base ${on ? 'text-foreground' : 'text-muted-foreground'}`}>{l.name}</span>
                            <span className="grid grid-cols-4 gap-1.5 md:gap-3">
                                {l.parts.map((p, k) => {
                                    const lit = held === i || (held === null && i <= step && TRIPS[trip][i] === k);
                                    return <span key={p} className={`flex min-h-9 items-center justify-center rounded-md px-1 text-center text-[0.8rem] font-medium leading-[1.05] tracking-[-0.01em] transition-colors duration-500 md:min-h-[min(3rem,6vh)] md:text-lg ${lit ? 'bg-foreground text-background' : 'bg-foreground/[0.07] text-foreground/75'}`}>{p}</span>;
                                })}
                            </span>
                        </li>
                    );
                })}
            </ul>
            <p className="mx-auto mt-5 min-h-[2.7em] max-w-[52ch] text-balance text-base leading-snug text-muted-foreground sm:min-h-[1.4em] md:text-lg">{LAYERS[at].says}</p>
            <div className="mt-4 hidden [@media(min-width:768px)_and_(min-height:720px)]:block"><Button onClick={() => { setHeld(null); setTrip((t) => (t + 1) % TRIPS.length); setStep(0); }}>Send another request</Button></div>
        </Frame>
    );
};

export default Stack;
