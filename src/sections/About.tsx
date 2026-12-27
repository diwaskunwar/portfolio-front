import Decode from '@/components/common/Decode';
import Scene from '@/components/common/Scene';
import { PROFILE } from '@/data/profile';
import { cue } from '@/lib/cue';
import { EMAIL, EMAIL_URL, GITHUB_URL, HUGGINGFACE_URL, LINKEDIN_URL } from '@/lib/links';

/** Who, what, where and how to reach him, before the story starts. */
const About = () => (
    <Scene at="about" id="about" label="About">
        <div className="lg:w-[52%]">
            <h2 className="title"><Decode>I'm Diwas</Decode></h2>
            <p className="cue mt-6 max-w-[34ch] text-[clamp(1.25rem,1.9vw,1.875rem)] font-semibold leading-[1.22] tracking-[-0.015em]" style={cue(4)}>
                I tune language models, build agents that finish the job, and make search that shows its sources.
            </p>
            <p className="cue mt-5 max-w-[52ch] text-lg text-soft" style={cue(6)}>
                Six AI products in production so far. More than five language models tuned and deployed. Search made
                roughly 35% more precise.
            </p>
            <dl className="mt-8 grid max-w-xl gap-x-10 gap-y-5 sm:grid-cols-2">
                <div className="cue" style={cue(8)}>
                    <dt className="text-soft">Now</dt>
                    <dd className="mt-0.5 font-bold">{PROFILE.role.title}, {PROFILE.role.company}</dd>
                </div>
                <div className="cue" style={cue(10)}>
                    <dt className="text-soft">From</dt>
                    <dd className="mt-0.5 font-bold">Kathmandu, Nepal</dd>
                </div>
                <div className="cue" style={cue(12)}>
                    <dt className="text-soft">Email</dt>
                    <dd data-allow-copy className="mt-0.5 font-bold"><a href={EMAIL_URL} className="link">{EMAIL}</a></dd>
                </div>
                <div className="cue" style={cue(14)}>
                    <dt className="text-soft">Elsewhere</dt>
                    <dd className="mt-0.5 flex flex-wrap gap-x-5 gap-y-1 font-bold">
                        <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="link">LinkedIn</a>
                        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="link">GitHub</a>
                        <a href={HUGGINGFACE_URL} target="_blank" rel="noopener noreferrer" className="link">Hugging Face</a>
                    </dd>
                </div>
            </dl>
        </div>
    </Scene>
);

export default About;
