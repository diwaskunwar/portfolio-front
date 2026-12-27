import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { pilot, useStop } from '@/flight/state';

/** His name, and the way in is between its two words. */
const Name = () => {
    const canvas = useRef<HTMLCanvasElement>(null);
    const { progress } = useStop();
    const [state, setState] = useState<'waiting' | 'ready' | 'flat'>('waiting');

    useEffect(() => {
        let live = true;
        let stop = () => {};
        import('@/components/name/scene')
            .then(({ createName }) => {
                if (live && canvas.current) stop = createName(canvas.current, () => setState('ready'), () => progress.get());
            })
            .catch(() => live && setState('flat'));
        return () => {
            live = false;
            stop();
        };
    }, [progress]);

    return (
        <>
            <h1 className={state === 'flat' ? 'text-center text-[clamp(3.5rem,13vw,13rem)] font-semibold leading-[0.95] tracking-[-0.045em]' : 'sr-only'}>{PROFILE.name}</h1>
            <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${state === 'ready' ? 'opacity-100' : 'opacity-0'}`} />
            <button type="button" aria-label="Start" onClick={() => pilot.on()} className="absolute bottom-[6vh] left-1/2 -ml-6 flex h-12 w-12 items-center justify-center rounded-full border border-foreground/25 transition-colors duration-200 hover:border-foreground">
                <ArrowDown size={20} strokeWidth={1.5} />
            </button>
        </>
    );
};

export default Name;
