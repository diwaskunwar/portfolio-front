import { useRef } from 'react';
import { Menu as Lines, X } from 'lucide-react';
import { RESUME_DOWNLOAD_URL } from '@/lib/links';
import { ROUTE } from './route';
import { pilot } from './state';

const Menu = () => {
    const box = useRef<HTMLDialogElement>(null);
    return (
        <>
            <button type="button" aria-label="Open menu" onClick={() => box.current?.showModal()} className="fixed right-4 top-4 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-foreground/25 bg-background/80 transition-colors duration-200 hover:border-foreground sm:right-6 sm:top-6">
                <Lines size={19} strokeWidth={1.75} />
            </button>
            <dialog ref={box} aria-label="Menu" className="more more-full">
                <button type="button" aria-label="Close menu" onClick={() => box.current?.close()} className="fixed right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full border border-foreground/25 bg-background hover:border-foreground sm:right-6 sm:top-6"><X size={19} /></button>
                <ul className="mx-auto grid min-h-full max-w-4xl content-center gap-x-12 px-6 py-20 sm:grid-cols-2">
                    {ROUTE.filter((l) => l.name).map((l) => (
                        <li key={l.id}><button type="button" onClick={() => { box.current?.close(); pilot.flyTo(l.id); }} className="py-1.5 text-left text-3xl font-medium tracking-[-0.035em] text-foreground/60 transition-colors duration-200 hover:text-foreground md:text-4xl">{l.name}</button></li>
                    ))}
                    <li><a href={RESUME_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer" className="inline-block py-1.5 text-3xl font-medium tracking-[-0.035em] text-foreground/60 hover:text-foreground md:text-4xl">Download résumé</a></li>
                </ul>
            </dialog>
        </>
    );
};

export default Menu;
