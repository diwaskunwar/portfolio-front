# diwas-kunwar.com.np

The portfolio of Diwas Kunwar, AI engineer in Kathmandu.

It is one continuous journey. Scrolling moves a camera over a single piece of ground: along, down, up, into something small, back out of it, round. There are no sections and no cuts.

## Run it

```sh
npm install
npx vite --port 5179 --strictPort     # while working
npm run build                         # production build
npx wrangler dev --port 5182          # the build, with the real headers
```

Checks: `npx tsc -p tsconfig.app.json --noEmit` and `npx eslint src`. Cloudflare Workers builds and deploys every merge to `main`.

## How it is made

| Part | What it does |
| --- | --- |
| `src/flight/route.tsx` | The whole page, in order. Each place says where it lies from the last, how large it is beside it, and how much scroll it gets |
| `src/flight/Flight.tsx` | The camera, and the limit on how fast it can be made to go |
| `src/flight/Air.tsx` | The dashes, which follow the way the camera is going |
| `src/flight/late.ts` | Places whose code arrives after the first screen |
| `src/stops/` | What stands at each place |
| `src/data/` | The facts: jobs, products, skills, certificates |
| `worker/`, `public/_headers` | Licence notice, security headers, page fallback |

Vite, React, TypeScript, Tailwind CSS, Motion and Geist. No 3D library: the steel building is drawn as SVG with its own small perspective sum.

## Where the design ideas came from

Sites studied for how they feel. Nothing was copied from them: no code, pictures or text.

- [konrad.design](https://konrad.design/): a small name that opens the page
- [deckerj.com](https://www.deckerj.com/), [andreizagainov.com](https://andreizagainov.com/), [slxmanagement.com](https://slxmanagement.com/fr), [craigjamieson.com](https://craigjamieson.com/), [divithchhajed.com](https://divithchhajed.com/): references for pace, scrolling and large type

The rest came from the work itself:

- **The camera** from wanting the page to feel like one ride, not a stack of sections
- **The winter and the quotes** from Game of Thrones
- **The steel building** from pre-engineered buildings: tapered frames, purlins, bracing, then sheeting, one bay at a time
- **The two graphs an AI reads** from two old questions about any result: is the measuring right, and does it work every time? All data is made up

Rules it keeps: near-black and white, colour only where it means something, one idea on screen at a time, and nothing decorative that could be shown working instead.

## Skills and tools used

Built with [Claude Code](https://claude.com/claude-code). Project notes live in `.claude/`, which stays out of the repository.

- `frontend-design` skill: direction, type and self-critique
- Playwright: screenshots, frame times and scroll tests

## Speed

- The first screen is in the HTML, so the name shows before any script runs
- The first three places are built at once, the rest while the browser is idle
- Only places next to the camera are drawn, and only those get a layer of their own
- A hard scroll cannot outrun the camera, so nothing is skipped

## Licence

All rights reserved. The design, code and text are not licensed for reuse. See [LICENSE](LICENSE).
