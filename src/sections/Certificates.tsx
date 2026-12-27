import { ArrowUpRight } from 'lucide-react';
import Decode from '@/components/common/Decode';
import Scene from '@/components/common/Scene';
import { PROFILE } from '@/data/profile';
import { cue } from '@/lib/cue';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const Certificates = () => (
    <Scene at="certificates" label="Certificates">
        <div className="lg:w-[52%]">
            <h2 className="title"><Decode>Certificates</Decode></h2>
            <ul className="mt-6 divide-y divide-line">
                {PROFILE.certifications.map((c, i) => (
                    <li key={c.credentialId} className="cue" style={cue(4 + i * 2)}>
                        <a href={c.url} target="_blank" rel="noopener noreferrer" className="group flex items-start justify-between gap-6 py-5">
                            <span>
                                <span className="block text-xl font-bold leading-snug tracking-[-0.015em] transition-colors duration-200 group-hover:text-hot">{c.name}</span>
                                <span className="mt-1 block text-soft">{c.authority}, {MONTHS[c.issueDate.month - 1]} {c.issueDate.year}</span>
                            </span>
                            <ArrowUpRight size={20} aria-hidden="true" className="mt-1 shrink-0" />
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    </Scene>
);

export default Certificates;
