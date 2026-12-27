import { ArrowUpRight } from 'lucide-react';
import Decode from '@/components/common/Decode';
import Scene from '@/components/common/Scene';
import { cue } from '@/lib/cue';
import { ALL } from '@/data/products';
import type { SceneName } from '@/tokens/scenes';

/* What the tokens build for each product. */
const SCENE: Record<string, SceneName> = {
    Dolpo: 'dolpo',
    LEX: 'lex',
    EKO: 'eko',
    Napp: 'napp',
    AROMA: 'aroma',
    'PP-Size Validation': 'ppsize',
};

const Work = () => (
    <div id="work">
        <h2 className="sr-only">Products in production</h2>
        {ALL.map((p) => (
            <Scene key={p.name} at={SCENE[p.name]} label={p.name}>
                <div className="lg:w-[50%]">
                    <h3 className={`-ml-[0.04em] font-extrabold leading-[0.88] tracking-[-0.045em] ${p.name.length > 8 ? 'text-[clamp(2.75rem,min(6.4vw,11vh),7rem)]' : 'text-[clamp(4.5rem,min(11.6vw,21vh),13rem)]'}`}>
                        <Decode>{p.name}</Decode>
                    </h3>
                    <p className="cue mt-4 text-lg font-semibold" style={cue(3)}>{p.domain}, built at {p.org}</p>
                    <p className="cue mt-5 max-w-[42ch] text-[clamp(1.2rem,1.7vw,1.625rem)] font-medium leading-[1.3]" style={cue(5)}>{p.summary}</p>
                    {p.detail && <p className="cue mt-4 max-w-[56ch] text-soft" style={cue(7)}>{p.detail}</p>}
                    <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 font-semibold">
                        {p.stack.map((s, i) => <li key={s} className="cue" style={cue(9 + i)}>{s}</li>)}
                    </ul>
                    {p.url && (
                        <div className="cue mt-7" style={cue(13)}>
                            <a href={p.url} target="_blank" rel="noopener noreferrer" className="button button-solid">
                                Visit {p.name} <ArrowUpRight size={18} aria-hidden="true" />
                            </a>
                        </div>
                    )}
                </div>
            </Scene>
        ))}
    </div>
);

export default Work;
