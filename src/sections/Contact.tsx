import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import Decode from '@/components/common/Decode';
import Scene from '@/components/common/Scene';
import { cue } from '@/lib/cue';
import { EMAIL, EMAIL_URL, GITHUB_URL, HUGGINGFACE_URL, LINKEDIN_URL, RESUME_DOWNLOAD_URL } from '@/lib/links';

const LABEL = { idle: 'Copy email', done: 'Copied', failed: 'Could not copy' } as const;

const Contact = () => {
    const [state, setState] = useState<keyof typeof LABEL>('idle');
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(EMAIL);
            setState('done');
        } catch {
            setState('failed');
        }
        window.setTimeout(() => setState('idle'), 2500);
    };

    return (
        <Scene at="contact" id="contact" label="Contact" className="scene-foot">
            <h2 className="title max-w-[11ch]"><Decode>Have something that needs AI?</Decode></h2>
            <p data-allow-copy className="cue mt-7 text-[clamp(1.35rem,4vw,3.75rem)] font-bold leading-tight tracking-[-0.03em] text-hot" style={cue(5)}>
                <a href={EMAIL_URL}>{EMAIL}</a>
            </p>
            <div className="cue mt-7 flex flex-wrap gap-2.5" style={cue(8)}>
                <button type="button" onClick={copy} className="button button-solid">
                    {state === 'done' ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
                    <span aria-live="polite">{LABEL[state]}</span>
                </button>
                <a href={RESUME_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer" className="button button-line">
                    <Download size={18} aria-hidden="true" /> Download résumé
                </a>
            </div>
            <footer className="cue mt-14 flex flex-wrap justify-between gap-x-10 gap-y-6 border-t border-line pt-7" style={cue(11)}>
                <ul className="flex flex-wrap gap-x-7 gap-y-2 font-semibold">
                    <li><a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="link">LinkedIn</a></li>
                    <li><a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="link">GitHub</a></li>
                    <li><a href={HUGGINGFACE_URL} target="_blank" rel="noopener noreferrer" className="link">Hugging Face</a></li>
                </ul>
                {/* The strike is the joke, and the name left standing
                    answers for the work. */}
                <p className="text-soft">
                    Designed and developed by <s>Claude</s> <span className="font-semibold text-ink">Diwas Kunwar</span>
                </p>
            </footer>
        </Scene>
    );
};

export default Contact;
