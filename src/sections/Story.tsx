import Decode from '@/components/common/Decode';
import Scene from '@/components/common/Scene';
import { ENTRIES } from '@/data/journey';
import { cue } from '@/lib/cue';
import type { SceneName } from '@/tokens/scenes';

/* One scene per chapter, in the order it happened, with its name on the
   route along the foot of the frame. */
const CHAPTERS: Record<string, { at: SceneName; name: string }> = {
    'High School': { at: 'school', name: 'High School' },
    'Bachelor in Computer Application': { at: 'winter', name: 'The degree' },
    'Learning it in the wrong order': { at: 'self', name: 'Self-taught' },
    'Data Science Intern': { at: 'lab', name: 'Inspiring Lab' },
    'Machine Learning Engineer': { at: 'nextai', name: 'Next AI' },
    'Senior AI Engineer': { at: 'cantordust', name: 'CantorDust' },
    'AI Engineer': { at: 'hulas', name: 'Hulas Infra' },
};

/**
 * School to now. Every chapter opens on its joke, alone on the screen; keep
 * scrolling and the joke steps aside for what actually happened.
 */
const Story = () => (
    <div id="story">
        <h2 className="sr-only">My story, from school to now</h2>
        {ENTRIES.map((e) => {
            const { at, name } = CHAPTERS[e.title];
            const work = e.kind === 'work';
            return (
                <Scene key={e.title} at={at} id={`story-${at}`} label={name} className="scene-story">
                    <p className="opening text-[clamp(2.25rem,min(5.4vw,9.5vh),6.25rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
                        <Decode>{e.joke}</Decode>
                    </p>
                    <div className="facts mt-10 lg:mt-0 lg:w-[50%]">
                        <p aria-hidden="true" className="reprise cue mb-6 text-lg font-semibold text-hot" style={cue(0)}>{e.joke}</p>
                        <p className={`cue text-lg tabular-nums ${e.current ? 'font-bold text-hot' : 'font-medium'}`} style={cue(1)}>{e.period}</p>
                        <h3 className="mt-1 text-[clamp(1.875rem,min(4.2vw,7.4vh),4.5rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
                            <Decode on="beat">{work ? e.org : e.title}</Decode>
                        </h3>
                        <p className="cue mt-3 text-[clamp(1.15rem,1.5vw,1.4rem)] font-semibold leading-snug" style={cue(3)}>
                            {work ? e.title : e.org}
                            {e.location && <span className="font-normal text-soft">, {e.location}</span>}
                        </p>
                        {e.note && <p className="cue mt-1 text-soft" style={cue(4)}>{e.note}.</p>}
                        <ul className="mt-5 max-w-[60ch] space-y-2.5">
                            {e.description.map((d, i) => <li key={d} className="cue" style={cue(5 + i * 2)}>{d}</li>)}
                        </ul>
                        {e.skills && (
                            <ul className="mt-5 flex max-w-[60ch] flex-wrap gap-x-5 gap-y-1 font-semibold">
                                {e.skills.map((s, i) => <li key={s} className="cue" style={cue(10 + i)}>{s}</li>)}
                            </ul>
                        )}
                    </div>
                    <ol className="route absolute bottom-7 gap-x-7 text-[0.9375rem]">
                        {ENTRIES.map((o) => {
                            const c = CHAPTERS[o.title];
                            return (
                                <li key={c.at} className="cue" style={cue(2)}>
                                    <a
                                        href={`#story-${c.at}`}
                                        aria-current={c.at === at ? 'step' : undefined}
                                        className="block border-t-2 border-line py-2 font-medium text-soft hover:text-ink aria-[current]:border-ink aria-[current]:font-bold aria-[current]:text-ink"
                                    >
                                        {c.name}
                                    </a>
                                </li>
                            );
                        })}
                    </ol>
                </Scene>
            );
        })}
    </div>
);

export default Story;
