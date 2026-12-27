import type { Scene } from './engine';

/* One entry per scene: the shape the tokens take, how it is held, and its
   colours. The page's own colours for the same names are in index.css. */
const INK = { ink: '#f3efe6', hot: '#ffb01f' };

export const SCENES = {
    cover: { shape: 'terrain', yaw: 0, pitch: 0.2, x: 0, y: 0.06, size: 0.92, ...INK },
    about: { shape: 'layers', yaw: -0.85, pitch: 0.3, x: 0.54, size: 0.6, ink: '#dfe3ff', hot: '#ffb01f' },
    hulas: { shape: 'city', yaw: -0.6, pitch: 0.42, x: 0.58, y: 0.06, size: 0.6, ink: '#fff0e6', hot: '#ffd34d' },
    cantordust: { shape: 'cantor', yaw: -0.55, pitch: 0.42, x: 0.56, size: 0.56, ink: '#eadfff', hot: '#ff8a5c' },
    nextai: { shape: 'quant', yaw: -0.5, pitch: 0.3, x: 0.5, size: 0.5, ink: '#e6f5ff', hot: '#ffcf4d' },
    lab: { shape: 'bars', yaw: -0.55, pitch: 0.38, x: 0.54, size: 0.66, ink: '#dfe8ff', hot: '#ffcf4d' },
    self: { shape: 'ladder', yaw: -0.4, pitch: 0.12, x: 0.5, size: 0.82, ink: '#fff3ea', hot: '#ffb01f' },
    dolpo: { shape: 'dossier', yaw: -0.5, pitch: 0.16, x: 0.44, size: 0.74, ink: '#1a1206', hot: '#b3122f' },
    lex: { shape: 'section', yaw: 0.35, pitch: 0.05, x: 0.48, size: 0.86, ink: '#fff1ea', hot: '#ffb01f' },
    eko: { shape: 'bubble', yaw: -0.35, pitch: 0.08, x: 0.48, size: 0.74, ink: '#f1f3ff', hot: '#ffcf4d' },
    napp: { shape: 'wave', yaw: -0.4, pitch: 0.2, x: 0.46, size: 0.6, ink: '#e9fffb', hot: '#ffcf4d' },
    aroma: { shape: 'braces', yaw: 0.3, pitch: 0.05, x: 0.5, size: 0.78, ink: '#f5efff', hot: '#ffb01f' },
    ppsize: { shape: 'scan', yaw: 0.35, pitch: 0.06, x: 0.48, size: 0.8, ...INK },
    skills: { shape: 'chip', yaw: -0.45, pitch: -0.75, x: 0.54, size: 0.66, ...INK },
    school: { shape: 'monitor', yaw: -0.4, pitch: 0.08, x: 0.5, size: 0.72, ink: '#e4ffe9', hot: '#9dff6e' },
    winter: { shape: 'winter', yaw: -0.3, pitch: 0.1, x: 0.5, size: 0.82, ink: '#f2faff', hot: '#ffffff' },
    certificates: { shape: 'seal', yaw: -0.4, pitch: 0.06, x: 0.52, size: 0.8, ink: '#ffeaf6', hot: '#ffcf4d' },
    opensource: { shape: 'field', yaw: 0, pitch: 0, x: 0, size: 1, ...INK },
    offclock: { shape: 'ball', yaw: 0.4, pitch: 0.25, x: 0.62, size: 0.62, ...INK },
    contact: { shape: 'at', yaw: -0.35, pitch: 0.08, x: 0.5, y: 0.06, size: 0.74, ...INK },
} as const satisfies Record<string, Scene>;

export type SceneName = keyof typeof SCENES;
