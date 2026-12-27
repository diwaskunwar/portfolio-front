import type { ReactNode } from 'react';
import type { SceneName } from '@/tokens/scenes';

interface SceneProps {
    at: SceneName;
    id?: string;
    label?: string;
    /** `foot` stands at the bottom of the frame; `full` has no shape to clear on a phone. */
    className?: string;
    children: ReactNode;
}

/** One item, one screen, one shape. TokenField decides when it is on. */
const Scene = ({ at, id, label, className = '', children }: SceneProps) => (
    <section id={id} data-at={at} aria-label={label} className={`scene ${className}`}>
        <div className="stage">
            <div className="shell">{children}</div>
        </div>
    </section>
);

export default Scene;
