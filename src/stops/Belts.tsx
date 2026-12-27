import { useState } from 'react';
import {
    siDocker, siFastapi, siGit, siGithubactions, siHuggingface, siJavascript, siJenkins, siKubernetes, siLangchain, siLanggraph, siLaravel, siMediapipe,
    siMinio, siMongodb, siMysql, siOpencv, siPandas, siPhp, siPython, siPytorch, siQdrant, siRay, siReact, siRedis, siScrapy, siSelenium,
} from 'simple-icons';
import { SKILL_GROUPS, usedAt } from '@/data/graph';
import { useStop } from '@/flight/state';

const MARK: Record<string, { path: string }> = {
    Docker: siDocker, FastAPI: siFastapi, Git: siGit, 'CI/CD': siGithubactions, 'Hugging Face': siHuggingface, JavaScript: siJavascript, Jenkins: siJenkins,
    Kubernetes: siKubernetes, LangChain: siLangchain, LangGraph: siLanggraph, Laravel: siLaravel, MediaPipe: siMediapipe, MinIO: siMinio, MongoDB: siMongodb,
    MySQL: siMysql, OpenCV: siOpencv, Pandas: siPandas, PHP: siPhp, Python: siPython, PyTorch: siPytorch, Qdrant: siQdrant, Ray: siRay, React: siReact,
    Redis: siRedis, Scrapy: siScrapy, Selenium: siSelenium,
};
/* Two groups to a belt, so every belt is long enough to go round. */
const BELTS = [[0, 1], [2, 3], [4, 5]].map((pair) => pair.flatMap((k) => SKILL_GROUPS[k].skills));

const places = (skill: string) => {
    const at = usedAt(skill).filter((u) => u !== 'Self-taught');
    return at.length ? `Used at ${at.join(', ')}` : 'Learned on my own';
};

/** The tools, going by on three belts. Stop one to see where it was used. */
const Belts = () => {
    const { active } = useStop();
    const [pick, setPick] = useState<string | null>(null);
    return (
        <div className="w-full text-center">
            <h2 className="text-[clamp(2.6rem,min(8vw,12vh),7.5rem)] font-medium leading-[0.94] tracking-[-0.055em]">Skills</h2>
            <p aria-live="polite" className="mx-auto mt-4 min-h-[2.8em] max-w-[60ch] px-6 text-lg leading-snug text-muted-foreground sm:min-h-[1.5em] md:text-xl">
                {pick ? <><span className="font-medium text-foreground">{pick}.</span> {places(pick)}.</> : 'Touch one to see where I used it.'}
            </p>
            <div className={`belts mt-6 space-y-3 md:mt-9 md:space-y-4 ${active ? '' : 'belts-rest'}`}>
                {BELTS.map((belt, b) => (
                    <div key={b} className="belt" style={{ '--t': `${belt.length * 3.6}s`, '--way': b % 2 ? 'reverse' : 'normal' } as React.CSSProperties}>
                        {[0, 1].map((copy) => (
                            <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0 gap-3 pr-3 md:gap-4 md:pr-4">
                                {belt.map((s) => (
                                    <li key={s}>
                                        <button type="button" tabIndex={copy ? -1 : 0} onPointerEnter={(e) => e.pointerType === 'mouse' && setPick(s)} onFocus={() => setPick(s)} onClick={() => setPick(s)}
                                            className={`flex h-16 items-center gap-3.5 whitespace-nowrap rounded-lg px-5 text-lg font-medium tracking-[-0.02em] transition-colors duration-300 md:h-[5.5rem] md:gap-5 md:px-8 md:text-[1.7rem] ${pick === s ? 'bg-foreground text-background' : 'bg-foreground/[0.07] text-foreground'}`}>
                                            {MARK[s] && <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 fill-current md:h-9 md:w-9"><path d={MARK[s].path} /></svg>}
                                            {s}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Belts;
