import { useEffect, useRef } from 'react';

const GUESSES = 'ABCDEFGHKLMNRSTXYZ0123456789{}[]<>/=+*#%&$@?कखगतनमरल';

/**
 * A title that is worked out letter by letter when its scene comes on, the
 * way a model settles on its tokens. Assistive technology gets the plain
 * words, once.
 */
const Decode = ({ children, on = 'scene' }: { children: string; on?: 'scene' | 'beat' }) => {
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const el = ref.current!;
        const scene = el.closest('[data-at]');
        if (!scene || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const letters = [...el.querySelectorAll<HTMLElement>('.letter')];
        let timer = 0;
        const run = () => {
            window.clearInterval(timer);
            const start = performance.now();
            const each = Math.min(70, 620 / letters.length);
            const step = () => {
                const t = performance.now() - start - 240;
                let left = 0;
                letters.forEach((l, i) => {
                    if (t > i * each + 170) l.removeAttribute('data-guess');
                    else { l.dataset.guess = GUESSES[Math.floor(Math.random() * GUESSES.length)]; left++; }
                });
                if (!left) window.clearInterval(timer);
            };
            step();
            timer = window.setInterval(step, 45);
        };
        scene.addEventListener(on, run);
        return () => {
            window.clearInterval(timer);
            scene.removeEventListener(on, run);
        };
    }, [on]);

    return (
        <>
            <span className="sr-only">{children}</span>
            <span ref={ref} aria-hidden="true" className="letters">
                {children.split(' ').map((word, w) => (
                    <span key={w}>
                        {w > 0 && ' '}
                        <span className="inline-block whitespace-nowrap">
                            {Array.from(word, (c, i) => <span key={i} className="letter">{c}</span>)}
                        </span>
                    </span>
                ))}
            </span>
        </>
    );
};

export default Decode;
