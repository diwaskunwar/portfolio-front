import { useState } from 'react';
import Decode from '@/components/common/Decode';
import Scene from '@/components/common/Scene';
import { cue } from '@/lib/cue';
import { SKILL_GROUPS, usedAt } from '@/data/graph';
import { burst } from '@/tokens/handle';

/* "A", "A and B", "A, B and C". */
const sentence = (names: string[]) =>
    names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

/** Pick a skill, and the line under the title says where it was used. */
const Skills = () => {
    const [picked, setPicked] = useState<string | null>(null);
    const pick = (skill: string) => {
        setPicked(picked === skill ? null : skill);
        burst();
    };

    return (
        <Scene at="skills" id="skills" label="Skills">
            <div className="lg:w-[56%]">
                <h2 className="title"><Decode>Skills</Decode></h2>
                <p aria-live="polite" className="cue sticky top-16 z-10 mt-4 flex min-h-16 items-center bg-ground py-2 text-lg lg:static lg:bg-transparent" style={cue(3)}>
                    {picked ? (
                        <span><strong className="font-bold text-hot">{picked}</strong>, used at {sentence(usedAt(picked))}</span>
                    ) : (
                        <span className="text-soft">Choose a skill to see where I used it.</span>
                    )}
                </p>
                <div className="grid gap-x-10 gap-y-5 lg:grid-cols-2">
                    {SKILL_GROUPS.map((g, k) => (
                        <div key={g.name} className="cue" style={cue(5 + k * 2)}>
                            <h3 className="text-soft">{g.name}</h3>
                            <ul className="flex flex-wrap gap-x-4">
                                {g.skills.map((s) => (
                                    <li key={s}>
                                        <button
                                            type="button"
                                            aria-pressed={picked === s}
                                            onClick={() => pick(s)}
                                            className="min-h-11 text-xl font-bold tracking-[-0.02em] lg:text-[1.05rem] xl:text-xl transition-colors duration-200 hover:text-hot aria-pressed:text-hot lg:min-h-9"
                                        >
                                            {s}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </Scene>
    );
};

export default Skills;
