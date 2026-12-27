import type { Config } from "tailwindcss";

export default {
	content: ["./index.html", "./src/**/*.{ts,tsx}"],
	theme: {
		extend: {
			fontFamily: {
				sans: ['"Geist Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
				mono: ['"Geist Mono Variable"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
			},
			colors: {
				ember: '#f07a35',
				border: 'hsl(var(--border))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				muted: { foreground: 'hsl(var(--muted-foreground))' },
			},
			borderRadius: {
				lg: '14px',
				md: '10px',
			},
		},
	},
	future: {
		/* Compiles every `hover:` utility inside `@media (hover: hover)`.
		   Without it a tap on a touch screen leaves the element stuck in its
		   hover state until you tap elsewhere. */
		hoverOnlyWhenSupported: true,
	},
} satisfies Config;
