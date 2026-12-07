import type { Entry } from '@/data/journey';

/*
 * A scene is cut into beats, played one per stretch of scroll:
 *
 *   epigraph   the line alone on black, set like a subtitle
 *   slate      slug line, set number, title, studio
 *   command    the scene as a developer would type it
 *   story…     one beat per line of the description
 *   wrap       the cast (skills) and any badge
 */
export type Beat =
    | { kind: 'epigraph' }
    | { kind: 'slate' }
    | { kind: 'command' }
    | { kind: 'story'; line: number }
    | { kind: 'wrap' };

export const beatsOf = (e: Entry): Beat[] => [
    ...(e.epigraph ? [{ kind: 'epigraph' } as const] : []),
    { kind: 'slate' },
    { kind: 'command' },
    ...e.description.map((_, line) => ({ kind: 'story', line }) as const),
    ...(e.skills || e.badge || e.current ? [{ kind: 'wrap' } as const] : []),
];
