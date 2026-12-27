/**
 * True on phones and tablets: a touch pointer, or a narrow window. These get
 * a lighter page: no per-frame canvas work, no scripted scroll,
 * a shorter loader. Read once per call, outside render.
 */
export const isLite = () =>
    typeof window !== 'undefined' &&
    (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768);
