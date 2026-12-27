import { useMemo, useState, type PointerEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { useStop } from '@/flight/state';
import { Frame } from './parts';

/* The fine turned lines printed on anything meant to be hard to copy: one
   wave round a circle, drawn again and again a little further on. */
const rosette = (n: number, turn: number) => {
    let d = '';
    for (let i = 0; i <= 360; i++) {
        const t = (i / 360) * Math.PI * 2;
        const r = 62 + 26 * Math.sin(n * t + turn) * Math.cos(t * 2 - turn * 0.5);
        d += `${i ? 'L' : 'M'}${(100 + Math.cos(t) * r).toFixed(1)} ${(100 + Math.sin(t) * r).toFixed(1)}`;
    }
    return d;
};

const FAN = [[-31, 5, -9], [-10.5, 0, -3], [10.5, 0, 3], [31, 5, 9]];

/** Four certificates, fanned. The one in front opens its proof. */
const Papers = () => {
    const { active } = useStop();
    const certs = PROFILE.certifications;
    const [front, setFront] = useState(0);
    const art = useMemo(() => certs.map((_, i) => Array.from({ length: 14 }, (_, k) => rosette(5 + i, (k / 14) * Math.PI))), [certs]);
    const tilt = (e: PointerEvent<HTMLElement>) => {
        if (e.pointerType !== 'mouse') return;
        const b = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--ry', `${((e.clientX - b.left) / b.width - 0.5) * 16}deg`);
        e.currentTarget.style.setProperty('--rx', `${((e.clientY - b.top) / b.height - 0.5) * -14}deg`);
        e.currentTarget.style.setProperty('--gx', `${((e.clientX - b.left) / b.width) * 100}%`);
    };
    return (
        <Frame className="max-w-7xl">
            <h2 className="text-[clamp(2.6rem,min(8vw,12vh),7.5rem)] font-medium leading-[0.94] tracking-[-0.055em]">Certificates</h2>
            <div className="papers relative mx-auto mt-8 h-[30.5rem] md:mt-12 md:h-[min(52svh,25rem)]">
                {certs.map((c, i) => {
                    const [x, y, r] = FAN[i];
                    const on = i === front;
                    return (
                        <article key={c.credentialId} onPointerEnter={(e) => e.pointerType === 'mouse' && setFront(i)} onClick={() => setFront(i)} onPointerMove={tilt} onPointerLeave={(e) => { e.currentTarget.style.setProperty('--ry', '0deg'); e.currentTarget.style.setProperty('--rx', '0deg'); }}
                            style={{ '--x': active ? x : 0, '--y': active ? y : 30, '--r': `${active ? r : 0}deg`, '--i': i, '--after': i > front ? 1 : 0, zIndex: on ? 9 : i } as React.CSSProperties} className={`paper ${on ? 'paper-front' : ''}`}>
                            <svg viewBox="0 0 200 200" aria-hidden="true" className="pointer-events-none absolute -right-[16%] -top-[30%] h-[125%] opacity-[0.26]">{art[i].map((d, k) => <path key={k} d={d} fill="none" stroke="#0a0a0c" strokeWidth="0.3" />)}</svg>
                            <span aria-hidden="true" className="paper-light" />
                            <div className="relative flex h-full flex-col justify-between border border-[#0a0a0c]/45 p-4 text-left md:p-6">
                                <h3 className="max-w-[19ch] text-[1.2rem] font-medium leading-[1.05] tracking-[-0.035em] md:text-[1.75rem]">{c.name}<span className="mt-2 block text-sm font-medium leading-snug tracking-normal md:text-base">{c.authority}</span></h3>
                                <div className="flex items-end justify-between gap-3">
                                    <p className="text-sm leading-tight">{c.issueDate.year}<span className="block font-mono text-[0.8rem]">{c.credentialId}</span></p>
                                    <a href={c.url} target="_blank" rel="noopener noreferrer" onFocus={() => setFront(i)} aria-label={`Verify ${c.name}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#0a0a0c] px-4 text-sm font-medium text-white transition-transform duration-200 hover:scale-[1.04]">Verify <ArrowUpRight size={15} aria-hidden="true" /></a>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
        </Frame>
    );
};

export default Papers;
