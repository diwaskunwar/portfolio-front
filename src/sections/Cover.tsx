import { Download, Mail } from 'lucide-react';
import Decode from '@/components/common/Decode';
import Scene from '@/components/common/Scene';
import { cue } from '@/lib/cue';
import { PROFILE } from '@/data/profile';
import { EMAIL_URL, RESUME_DOWNLOAD_URL } from '@/lib/links';

/** The range behind, the claim in its sky, the name along its foot. */
const Cover = () => (
    <Scene at="cover" id="top" className="scene-full">
        <div className="flex min-h-[100svh] flex-col justify-between pb-[5vh] pt-28 lg:min-h-0 lg:h-[calc(100vh-4.5rem-2rem)] lg:pb-0 lg:pt-[4vh]">
            <div>
                <p className="cue max-w-[24ch] text-[clamp(1.75rem,3.2vw,3.5rem)] font-bold leading-[1.04] tracking-[-0.03em]" style={cue(5)}>
                    {PROFILE.role.title} at {PROFILE.role.company}. I build AI that businesses actually use.
                </p>
                <div className="cue mt-6 flex flex-wrap gap-2.5 lg:mt-8" style={cue(8)}>
                    <a href={RESUME_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer" className="button button-solid">
                        <Download size={18} aria-hidden="true" /> Download résumé
                    </a>
                    <a href={EMAIL_URL} className="button button-line">
                        <Mail size={18} aria-hidden="true" /> Email me
                    </a>
                </div>
            </div>
            <div className="name-box">
                <h1 className="name -ml-[0.055em] whitespace-nowrap pb-[0.05em] font-extrabold"><Decode>{PROFILE.name}</Decode></h1>
            </div>
        </div>
    </Scene>
);

export default Cover;
