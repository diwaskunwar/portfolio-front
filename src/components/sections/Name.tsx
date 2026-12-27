import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { scrollToSection } from '@/lib/scrollToSection';

/** The cover: his name, and nothing else but the way down. */
const Name = () => {
    const canvas = useRef<HTMLCanvasElement>(null);
    const [state, setState] = useState<'waiting' | 'ready' | 'flat'>('waiting');

    useEffect(() => {
        let live = true;
        let stop = () => {};
        import('@/components/name/scene')
            .then(({ createName }) => {
                if (live && canvas.current) stop = createName(canvas.current, () => setState('ready'));
            })
            .catch(() => live && setState('flat'));
        return () => {
            live = false;
            stop();
        };
    }, []);

    return (
        <section id="hero" className="relative h-[100svh] min-h-[420px] w-full overflow-hidden">
            <h1
                className={
                    state === 'flat'
                        ? 'flex h-full items-center justify-center text-center text-[clamp(3.5rem,13vw,13rem)] font-semibold leading-[0.95] tracking-[-0.045em]'
                        : 'sr-only'
                }
            >
                {PROFILE.name}
            </h1>
            <canvas
                ref={canvas}
                aria-hidden="true"
                className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${state === 'ready' ? 'opacity-100' : 'opacity-0'}`}
            />
            <button
                type="button"
                aria-label="Start"
                onClick={() => scrollToSection('about')}
                className="absolute bottom-[5vh] left-1/2 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border border-foreground/25 text-foreground transition-colors duration-200 hover:border-foreground"
            >
                <ArrowDown size={20} strokeWidth={1.5} />
            </button>
        </section>
    );
};

export default Name;
