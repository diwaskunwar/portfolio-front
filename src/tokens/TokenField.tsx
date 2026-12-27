import { useEffect, useRef } from 'react';
import { handle } from './handle';
import { SCENES, type SceneName } from './scenes';

/* Matches the media query for `.stage` in index.css. */
const STAGED = '(min-width: 1180px) and (min-height: 740px) and (prefers-reduced-motion: no-preference)';

/**
 * The fixed layer behind the page, and the one that calls the cuts.
 *
 * On a wide screen every scene is stacked on the same stage. Whichever one
 * holds the middle of the page is on (`data-on`), and its words, the
 * tokens' shape and the page's colours all change together. On a phone the
 * scenes are in the normal flow, and each comes on once as it arrives.
 */
const TokenField = () => {
    const canvas = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const root = document.documentElement;
        const scenes = [...document.querySelectorAll<HTMLElement>('[data-at]')];
        const staged = window.matchMedia(STAGED);
        let live = true;
        let on = scenes[0];

        const onScroll = () => {
            if (!staged.matches) return;
            const box = on.getBoundingClientRect();
            const at = Math.min(1, Math.max(0, (window.innerHeight / 2 - box.top) / box.height));
            handle.engine?.travel(at);
            /* A story scene opens on its line, then turns to the facts. */
            const facts = at > 0.42;
            if (facts === on.hasAttribute('data-beat')) return;
            on.toggleAttribute('data-beat', facts);
            if (facts) {
                on.dispatchEvent(new Event('beat'));
                if (on.classList.contains('scene-story')) handle.engine?.burst();
            }
        };
        const enter = (el: HTMLElement) => {
            if (el.hasAttribute('data-on')) return;
            el.setAttribute('data-on', '');
            el.dispatchEvent(new Event('scene'));
            if (!staged.matches) el.dispatchEvent(new Event('beat'));
        };
        const cut = (el: HTMLElement) => {
            on = el;
            if (staged.matches) scenes.forEach((s) => {
                if (s === el) return;
                s.removeAttribute('data-on');
                s.removeAttribute('data-beat');
            });
            enter(el);
            const name = el.dataset.at as SceneName;
            root.dataset.scene = name;
            handle.engine?.show(SCENES[name]);
            onScroll();
        };
        const middle = new IntersectionObserver((hits) => {
            const hit = hits.find((h) => h.isIntersecting);
            if (hit) cut(hit.target as HTMLElement);
        }, { rootMargin: '-50% 0px -49.5% 0px' });
        const arriving = new IntersectionObserver((hits) => {
            if (!staged.matches) hits.forEach((h) => h.isIntersecting && enter(h.target.closest<HTMLElement>('[data-at]')!));
        }, { rootMargin: '0px 0px -18% 0px' });
        scenes.forEach((s) => {
            middle.observe(s);
            if (s.firstElementChild?.firstElementChild) arriving.observe(s.firstElementChild.firstElementChild);
        });

        /* Tabbing into a scene that is off brings the page to it. */
        const onFocus = (e: FocusEvent) => {
            const s = (e.target as Element).closest<HTMLElement>('[data-at]');
            if (s && s !== on && staged.matches) s.scrollIntoView({ behavior: 'instant' });
        };
        const onMode = () => cut(on);
        window.addEventListener('scroll', onScroll, { passive: true });
        document.addEventListener('focusin', onFocus);
        staged.addEventListener('change', onMode);
        requestAnimationFrame(() => cut(on));

        (async () => {
            try {
                const [{ createEngine }] = await Promise.all([
                    import('./engine'),
                    document.fonts.load('800 58px "Archivo Variable"', 'A§@{'),
                ]);
                if (!live || !canvas.current) return;
                handle.engine = createEngine(canvas.current, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
                cut(on);
                canvas.current.dataset.ready = '';
            } catch {
                /* No WebGL2: the words, the colours and the cuts all stand. */
            }
        })();

        return () => {
            live = false;
            middle.disconnect();
            arriving.disconnect();
            window.removeEventListener('scroll', onScroll);
            document.removeEventListener('focusin', onFocus);
            staged.removeEventListener('change', onMode);
            handle.engine?.destroy();
            handle.engine = undefined;
            delete root.dataset.scene;
        };
    }, []);

    return <canvas ref={canvas} aria-hidden="true" className="tokens" />;
};

export default TokenField;
