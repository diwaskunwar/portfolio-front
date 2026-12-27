import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { RESUME_DOWNLOAD_URL } from '@/lib/links';

const LINKS = [
    { href: '#about', label: 'About' },
    { href: '#story', label: 'Story' },
    { href: '#work', label: 'Work' },
    { href: '#skills', label: 'Skills' },
    { href: '#contact', label: 'Contact' },
];

const Header = () => {
    const [open, setOpen] = useState(false);
    const button = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            setOpen(false);
            button.current?.focus();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    return (
        <header className="bar fixed inset-x-0 top-0 z-30">
            <div className="shell flex h-16 items-center justify-between gap-6">
                <a href="#top" className="-my-2 py-2 font-bold tracking-[-0.02em]">Diwas Kunwar</a>
                <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
                    {LINKS.map((l) => (
                        <a key={l.href} href={l.href} className="py-2 text-base font-medium text-ink">
                            {l.label}
                        </a>
                    ))}
                    <a href={RESUME_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer" className="py-2 text-base font-bold underline decoration-2 underline-offset-[0.35em]">
                        Résumé
                    </a>
                </nav>
                <button
                    ref={button}
                    type="button"
                    aria-expanded={open}
                    aria-controls="menu"
                    aria-label={open ? 'Close menu' : 'Open menu'}
                    onClick={() => setOpen((o) => !o)}
                    className="-mr-3 flex h-12 w-12 items-center justify-center md:hidden"
                >
                    {open ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>
            {open && (
                <nav id="menu" aria-label="Main" className="shell flex flex-col bg-ground pb-6 md:hidden">
                    {LINKS.map((l) => (
                        <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="border-b border-line py-4 text-xl font-semibold">
                            {l.label}
                        </a>
                    ))}
                </nav>
            )}
        </header>
    );
};

export default Header;
