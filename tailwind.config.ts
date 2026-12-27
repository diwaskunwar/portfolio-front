import type { Config } from 'tailwindcss';

export default {
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            fontFamily: { sans: ['"Archivo Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
            /* Whole colours, not channels: they are animated between scenes. */
            colors: { ground: 'var(--ground)', ink: 'var(--ink)', soft: 'var(--soft)', line: 'var(--line)', hot: 'var(--hot)' },
        },
    },
    /* Compiles every `hover:` inside `@media (hover: hover)`, so a tap does
       not leave a control stuck in its hover state. */
    future: { hoverOnlyWhenSupported: true },
} satisfies Config;
