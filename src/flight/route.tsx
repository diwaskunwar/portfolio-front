import { ENTRIES } from '@/data/journey';
import { INTERESTS } from '@/data/interests';
import { ALL } from '@/data/products';
import { Because, Rung, School, Torch, Windows, Year } from '@/stops/Chapters';
import Line from '@/stops/Line';
import Name from '@/stops/Name';
import { Commits, End, Away, Proof, Skills, Work } from '@/stops/Rest';
import { Big, Quote } from '@/stops/parts';
import type { Place } from './Flight';

const chapter = (id: string, title: string, year: string, where: string, rest: Partial<Place>): Place => ({
    id,
    ...rest,
    node: <Quote year={year} where={where}>{ENTRIES.find((e) => e.title === title)!.epigraph!}</Quote>,
});
const HUGE = 'text-[clamp(4.6rem,20vw,19rem)]';

/**
 * The way through, place by place. `to` is where the next thing lies from
 * the last, so each part of the story has its own way of moving: his name is
 * flown through, winter is walked along, the ladder is climbed, the model is
 * dived into, the reasons are backed out of, the products go round.
 */
export const ROUTE: Place[] = [
    { id: 'top', name: 'Start', raw: true, stay: 8, way: 120, node: <Name /> },
    { id: 'line', size: 0.12, stay: 190, node: <Line /> },

    /* Let go, and fall. */
    { id: 'about', name: 'About me', to: [0, 1.5], way: 50, node: <Big sub="AI Engineer at Hulas Infra. Kathmandu, Nepal.">I'm Diwas.</Big> },
    { id: 'six', to: [0, 1.15], way: 50, node: <Big sub="In education, law, pharma and business software.">Six AI products I worked on are out there, working.</Big> },
    { id: 'plan', to: [0, 1.15], node: <Big sub="It started with a page that changed when you clicked it.">None of this was the plan.</Big> },

    /* Along. */
    chapter('school-line', 'High School', 'EARLIER', 'Caspian Valley College, Lalitpur', { name: 'High School', to: [1.1, 0] }),
    { id: 'school', to: [1.1, 0], stay: 60, node: <School /> },

    /* Down into the snow, then through it year by year. */
    chapter('winter-line', 'Bachelor in Computer Application', '2019', 'Bachelor in Computer Application, Tribhuvan University', { name: 'The degree', to: [0.3, 1.25], snow: true }),
    { id: 'y19', to: [1.15, 0.12], snow: true, stay: 14, way: 44, node: <Year year="2019">First day on campus.</Year> },
    { id: 'y20', to: [1, 0], snow: true, stay: 14, way: 44, node: <Year year="2020">Campus shuts. Class moves into a laptop.</Year> },
    { id: 'y21', to: [1, 0], snow: true, stay: 14, way: 44, node: <Year year="2021">The syllabus slows to a crawl.</Year> },
    { id: 'y23', to: [1, 0], snow: true, stay: 14, way: 44, node: <Year year="2023">First job, before the last exam.</Year> },
    { id: 'y24', to: [1, 0], snow: true, stay: 24, node: <Year year="2024">Done. One year late, none of it wasted.</Year> },

    /* Up, rung by rung, none of them level. */
    chapter('ladder-line', 'Learning it in the wrong order', '2020', 'Self-taught, between lockdowns', { name: 'Self-taught', to: [0.25, -1.2], turn: -4 }),
    { id: 'r1', to: [0.32, -0.95], turn: 10, stay: 14, way: 44, node: <Rung word="JavaScript">You click it and it changes. I was gone.</Rung> },
    { id: 'r2', to: [-0.36, -0.95], turn: -14, stay: 14, way: 44, node: <Rung word="React">The same reward, faster.</Rung> },
    { id: 'r3', to: [0.36, -0.95], turn: 15, stay: 14, way: 44, node: <Rung word="PHP">Quieter rewards. Bugs that live longer.</Rung> },
    { id: 'r4', to: [-0.34, -0.95], turn: -13, stay: 14, way: 44, node: <Rung word="Laravel">Where I learned to care how a system runs.</Rung> },
    { id: 'r5', to: [0.2, -1], turn: 6, stay: 26, node: <Rung word="Python">The tab that never got closed.</Rung> },

    /* Back the other way, into the dark. */
    chapter('torch-line', 'Data Science Intern', '2023', 'Data Science Intern, Inspiring Lab', { name: 'Inspiring Lab', to: [-1.15, 0] }),
    { id: 'torch', to: [-1.1, 0], stay: 60, node: <Torch /> },

    /* In, and in again: a model made small enough to serve. */
    chapter('shrink-line', 'Machine Learning Engineer', '2024', 'Machine Learning Engineer, Next AI', { name: 'Next AI', to: [-0.7, 0.95], turn: 6 }),
    { id: 'm1', size: 0.14, stay: 14, way: 50, node: <Big size={HUGE} sub="Take a language model.">LLM</Big> },
    { id: 'm2', to: [0.012, 0.05], size: 0.12, stay: 16, way: 50, node: <Big sub="More than five of them, each on one field.">Tune it</Big> },
    { id: 'm3', size: 0.12, stay: 16, way: 50, node: <Big size={HUGE} sub="more accurate than where it started">~30%</Big> },
    { id: 'm4', size: 0.12, stay: 16, way: 50, node: <Big sub="Smaller, cheaper, quick enough to serve.">Squeeze it to int8</Big> },
    { id: 'm5', size: 0.12, stay: 30, node: <Big size={HUGE} sub="more precise search, once the right page could be found">~35%</Big> },

    /* Right, then out, and out: the reason behind the reason. */
    chapter('why-line', 'Senior AI Engineer', '2026', 'Senior AI Engineer, CantorDust', { name: 'CantorDust', to: [1.15, 0], turn: -6 }),
    { id: 'w1', to: [1.1, 0], stay: 28, way: 56, node: <Because>The number in the report is right.</Because> },
    { id: 'w2', to: [0, -0.9], size: 4.6, stay: 28, way: 56, node: <Because>It was checked against the source.</Because> },
    { id: 'w3', to: [0, 0.9], size: 4.6, stay: 28, way: 56, node: <Because>One agent had only that job.</Because> },
    { id: 'w4', to: [0, -0.9], size: 4.6, stay: 40, node: <Because last>“Probably right” does not pass an audit.</Because> },

    chapter('windows-line', 'AI Engineer', 'NOW', 'AI Engineer, Hulas Infra', { name: 'Hulas Infra', to: [0, -1.25], way: 56 }),
    { id: 'windows', to: [0, -1.1], stay: 60, node: <Windows /> },

    /* Round. */
    { id: 'work', name: 'What I built', to: [1.05, -0.3], turn: 24, node: <Big sub="Six of them. Four have a door you can walk through.">Then people started using it.</Big> },
    ...ALL.map((p, i): Place => ({ id: `work-${i}`, to: [0.98, 0.36], turn: i === ALL.length - 1 ? 36 : 60, stay: 30, node: <Work product={p} /> })),

    { id: 'skills', name: 'Skills', to: [0, 0.2], size: 6, stay: 60, way: 60, node: <Skills /> },
    { id: 'proof', name: 'Certificates', to: [0, 1.2], stay: 40, node: <Proof /> },
    { id: 'commits', name: 'In the open', to: [-1.1, 0], stay: 50, node: <Commits /> },

    /* Drifting off. */
    ...INTERESTS.map((x, i): Place => ({ id: `off-${i}`, name: i ? undefined : 'Off the clock', to: i ? [i % 2 ? 0.55 : -0.55, 0.85] : [-0.5, 0.95], turn: i % 2 ? 7 : -7, stay: 18, way: 48, node: <Away name={x.name}>{x.aside}</Away> })),

    /* And a long way down to the last thing. */
    { id: 'end', name: 'Contact', to: [0, 2.1], stay: 60, node: <End /> },
];
