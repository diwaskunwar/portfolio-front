import { ENTRIES } from '@/data/journey';
import { ALL } from '@/data/products';
import { Results, Rung, School, Torch, Year } from '@/stops/Chapters';
import Hello from '@/stops/Hello';
import Line from '@/stops/Line';
import { Commits, Work } from '@/stops/Rest';
import { Big, Opening, Phase } from '@/stops/parts';
import { Amv, Away, Belts, Chat, End, Papers, Pv, Research, Search, Sorted, Steel, Trace, Taught } from './late';
import type { Place } from './Flight';

/** A chapter's first place. Its name then stays at the top to the end. */
const chapter = (id: string, entry: string, title: string, what: string, when: string, rest: Partial<Place>): Place => ({
    id,
    name: title,
    title,
    meta: `${what}, ${when}`,
    ...rest,
    node: <Opening title={title} what={what} when={when}>{ENTRIES.find((e) => e.title === entry)!.epigraph!}</Opening>,
});

/**
 * The way through, place by place. `to` is where the next thing lies from
 * the last, so each part of the story has its own way of moving: the full
 * stop after his name is flown through, winter is walked along, the ladder is climbed, the model is
 * dived into, the numbers are backed out to, the products go round.
 */
export const ROUTE: Place[] = [
    { id: 'top', name: 'About me', raw: true, stay: 132, way: 74, least: 2.6, node: <Hello /> },
    { id: 'line', size: 0.12, stay: 105, least: 1.7, node: <Line /> },

    /* Fall to where it began. */
    {
        id: 'education', name: 'Education', open: true, to: [0, 1.3], stay: 30,
        node: <Phase title="Education" rows={[
            ['Caspian Valley College', 'High School', 'Lalitpur'],
            ['Tribhuvan University', 'Bachelor in Computer Application', '2019 to 2024'],
            ['Self-taught', 'JavaScript to Python', '2020 to 2023'],
        ]} />,
    },

    /* Along. */
    chapter('school-line', 'High School', 'Caspian Valley College', 'High School, Management with Computer Science', 'Lalitpur, Nepal', { to: [1.1, 0] }),
    { id: 'school', to: [1, 0.1], stay: 36, node: <School /> },

    /* Down into the snow, and on through it year by year. */
    chapter('winter-line', 'Bachelor in Computer Application', 'Kathmandu College of Technology', 'Bachelor in Computer Application, Tribhuvan University', 'Sep 2019 to Jun 2024', { to: [0.3, 1.2], snow: true }),
    { id: 'y19', to: [1, 0.06], run: true, snow: true, stay: 5, way: 27, node: <Year year="2019">First day on campus.</Year> },
    { id: 'y20', to: [0.74, 0], run: true, snow: true, stay: 5, way: 27, node: <Year year="2020">COVID shuts the campus. Class moves into a laptop.</Year> },
    { id: 'y21', to: [0.74, 0], run: true, snow: true, stay: 5, way: 27, node: <Year year="2021">The syllabus slows to a crawl. I teach myself instead.</Year> },
    { id: 'y23', to: [0.74, 0], run: true, snow: true, stay: 5, way: 27, node: <Year year="2023">First job, before the last exam.</Year> },
    { id: 'y24', to: [0.74, 0], run: true, snow: true, stay: 16, node: <Year year="2024">Done. Five years, not four, none of it wasted.</Year> },

    /* Up, rung by rung, none of them level. */
    chapter('ladder-line', 'Learning it in the wrong order', 'Self-taught', 'The part nobody puts on a résumé', '2020 to 2023', { to: [0.25, -1.2], turn: -4 }),
    { id: 'r1', to: [0.24, -0.95], turn: 9, run: true, stay: 5, way: 27, node: <Rung word="JavaScript">You click it and it changes. I was gone.</Rung> },
    { id: 'r2', to: [-0.3, -0.62], turn: -12, run: true, stay: 5, way: 27, node: <Rung word="React">The same reward, faster.</Rung> },
    { id: 'r3', to: [0.3, -0.62], turn: 12, run: true, stay: 5, way: 27, node: <Rung word="Backend">Where I learned to care how a system runs.</Rung> },
    { id: 'r5', to: [-0.18, -0.64], turn: -5, run: true, stay: 16, node: <Rung word="Python">The tab that never got closed. It became the job.</Rung> },

    {
        id: 'jobs', name: 'Work', open: true, to: [-0.4, -1.25], stay: 32,
        node: <Phase title="Work" rows={[
            ['Hulas Infra', 'AI Engineer', 'Nov 2026 to now'],
            ['CantorDust', 'Senior AI Engineer', 'Apr 2026 to Oct 2026'],
            ['Next AI', 'Machine Learning Engineer', 'Jun 2024 to Mar 2026'],
            ['Inspiring Lab', 'Data Science Intern', 'Nov 2023 to Mar 2024'],
        ]} />,
    },

    /* Back the other way, into the dark. */
    chapter('torch-line', 'Data Science Intern', 'Inspiring Lab', 'Data Science Intern', 'Nov 2023 to Mar 2024', { to: [-1.15, 0] }),
    { id: 'torch', to: [-1.05, 0], stay: 36, node: <Torch /> },

    /* In, and in again: a model made small enough to serve. */
    chapter('shrink-line', 'Machine Learning Engineer', 'Next AI', 'Machine Learning Engineer', 'Jun 2024 to Mar 2026', { to: [-0.7, 0.95], turn: 6 }),
    { id: 'taught', size: 0.14, stay: 112, least: 4.5, node: <Taught /> },
    { id: 'search', to: [0, 1.1], stay: 125, least: 3.4, node: <Search /> },
    { id: 'chat', to: [-1.05, 0], stay: 105, least: 2.7, node: <Chat /> },
    {
        id: 'results', size: 0.12, stay: 24,
        node: <Results rows={[
            ['5+', 'language models tuned on one field each, squeezed to int8 and served'],
            ['~30%', 'more accurate than the models they started from'],
            ['~35%', 'more precise search'],
            ['2×', 'promoted in 21 months, trainee to L1 to L2'],
        ]} />,
    },

    /* Right, then out: the reason behind the numbers. */
    chapter('why-line', 'Senior AI Engineer', 'CantorDust', 'Senior AI Engineer', 'Apr 2026 to Oct 2026', { to: [1.15, 0], turn: -6 }),
    { id: 'sorted', to: [1.05, 0], stay: 65, least: 1.5, node: <Sorted /> },
    { id: 'trace', to: [0, 1.1], stay: 70, least: 2, node: <Trace /> },
    { id: 'amv', to: [1.05, 0], size: 4.6, stay: 130, least: 4.2, node: <Amv /> },
    { id: 'pv', to: [0, -1.05], stay: 120, least: 4, node: <Pv /> },

    chapter('steel-line', 'AI Engineer', 'Hulas Infra', 'AI Engineer', 'Nov 2026 to now', { to: [1.15, 0] }),
    { id: 'steel', to: [0, -1.05], stay: 95, least: 1.7, node: <Steel /> },

    /* Round. */
    { id: 'built', name: 'What I built', open: true, to: [1.05, -0.3], turn: 24, stay: 16, node: <Big sub="Six products in real use. Four of them you can open right now.">What I built</Big> },
    ...ALL.map((p, i): Place => ({ id: `work-${i}`, to: [0.98, 0.36], turn: i === ALL.length - 1 ? 36 : 60, stay: 22, way: 40, node: <Work product={p} /> })),

    { id: 'skills', name: 'Skills', to: [0, 0.2], size: 6, stay: 40, node: <Belts /> },
    { id: 'proof', name: 'Certificates', to: [0, 1.15], stay: 34, node: <Papers /> },
    { id: 'papers', name: 'Papers', to: [-1.1, 0], turn: 5, stay: 34, node: <Research /> },
    { id: 'commits', name: 'Open source', to: [0, -1.1], turn: -5, stay: 30, node: <Commits /> },
    { id: 'off', name: 'Off the clock', to: [-1.05, 0.35], turn: -5, stay: 165, least: 5.9, land: 0.05, node: <Away /> },

    /* And a long way down to the last thing. */
    { id: 'end', name: 'Contact', to: [0, 1.9], turn: 5, way: 50, stay: 40, node: <End /> },
];
