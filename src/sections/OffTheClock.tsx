import Decode from '@/components/common/Decode';
import Scene from '@/components/common/Scene';
import { INTERESTS } from '@/data/interests';
import { cue } from '@/lib/cue';

const OffTheClock = () => (
    <Scene at="offclock" id="off-the-clock" label="Off the clock">
        <div className="lg:w-[56%]">
            <h2 className="title"><Decode>Off the clock</Decode></h2>
            <ul className="mt-9 grid gap-x-10 gap-y-8 sm:grid-cols-2">
                {INTERESTS.map((i, k) => (
                    <li key={i.name} className="cue" style={cue(4 + k * 3)}>
                        <h3 className="text-[clamp(1.5rem,2.2vw,2.125rem)] font-extrabold leading-tight tracking-[-0.03em]">{i.name}</h3>
                        <p className="mt-2 font-medium">{i.detail}</p>
                        <p className="mt-1.5 text-soft">{i.aside}</p>
                    </li>
                ))}
            </ul>
        </div>
    </Scene>
);

export default OffTheClock;
