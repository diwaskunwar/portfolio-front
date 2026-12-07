import Container from '@/components/common/Container';
import { ENTRIES, type Entry } from '@/data/journey';
import { ALL, FLAGSHIP, MAJOR, SUPPORTING, type Product } from '@/data/products';
import ActCard from './ActCard';
import ProductCard from './ProductCard';
import { AgentStage, ProductReel, RagStage, SceneReel } from './Stages';

/* The career, cut into acts. Each act is a section with its own id so the
   nav and the scrubber can find it. Entries are picked by org or kind rather
   than by index, so reordering journey.ts cannot put a scene in the wrong act.

   The career is also framed as a training run: each act is an epoch, and the
   loss falls as the story goes on. */
const byOrg = (...orgs: string[]) => ENTRIES.filter((e) => orgs.some((o) => e.org.startsWith(o)));
const byKind = (kind: Entry['kind']) => ENTRIES.filter((e) => e.kind === kind);
const indexOf = (p: Product) => ALL.indexOf(p) + 1;

/* Scene palette. Each act has its own light, so moving between acts reads as
   a cut to a new set rather than more of the same page. */
const TINT = {
    origin: '38 80% 62%',
    turn: '190 85% 60%',
    production: '20 92% 58%',
    scale: '220 90% 65%',
    now: '20 92% 58%',
} as const;

/** Scenes slide up over the pinned card's last stretch: the blur cut. */
const Over: React.FC<{ tint: string; children: React.ReactNode }> = ({ tint, children }) => (
    <div className="relative z-10 -mt-[25svh]">
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[40svh]"
            style={{ background: `linear-gradient(to bottom, transparent, hsl(240 6% 4% / 0.92) 45%)` }}
        />
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            style={{ background: `radial-gradient(ellipse 70% 40% at 80% 30%, hsl(${tint} / 0.07), transparent 70%)` }}
        />
        <div className="relative">{children}</div>
    </div>
);

const Acts = () => {
    const origin = [...byKind('study'), ...byKind('detour')];
    const turn = byOrg('Inspiring Lab');
    const production = byOrg('Next AI');
    const scale = byOrg('CantorDust');
    const now = ENTRIES.filter((e) => e.current);

    return (
        <>
            <section id="act-1" aria-label="Act I, Origin">
                <ActCard
                    act="Act I"
                    title="Origin"
                    slug="EXT. KATHMANDU VALLEY — BEFORE IT WAS A JOB"
                    logline="A BASIC prompt, a loop that never ended, and a lockdown that taught more than the syllabus."
                    log="epoch 01/05 · loss 2.41"
                    tint={TINT.origin}
                />
                <Over tint={TINT.origin}>
                    <SceneReel entries={origin} />
                </Over>
            </section>

            <section id="act-2" aria-label="Act II, The turn">
                <ActCard
                    act="Act II"
                    title="The turn"
                    slug="INT. INSPIRING LAB — 2023"
                    logline="The background tab becomes the main window. Data first, then the models that learn from it."
                    log="epoch 02/05 · loss 1.37"
                    tint={TINT.turn}
                />
                <Over tint={TINT.turn}>
                    <SceneReel entries={turn} />
                </Over>
            </section>

            <section id="act-3" aria-label="Act III, Production">
                <ActCard
                    act="Act III"
                    title="Production"
                    slug="INT. NEXT AI — 2024"
                    logline="Finetuned, quantized, retrieved, deployed. The models had to work on Monday. Every Monday."
                    log="epoch 03/05 · loss 0.68"
                    tint={TINT.production}
                />
                <Over tint={TINT.production}>
                    <SceneReel entries={production} />
                    <RagStage />
                    <ProductReel products={[...MAJOR, ...SUPPORTING]} indexOf={indexOf} />
                </Over>
            </section>

            <section id="act-4" aria-label="Act IV, Scale">
                <ActCard
                    act="Act IV"
                    title="Scale"
                    slug="INT. CANTORDUST — 2026"
                    logline="Many agents. One audit trail. No invented numbers."
                    log="epoch 04/05 · loss 0.31"
                    tint={TINT.scale}
                />
                <Over tint={TINT.scale}>
                    <SceneReel entries={scale} />
                    <AgentStage />
                    <Container className="w-full pb-20">
                        <p className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-ember">
                            <span className="h-px w-8 bg-ember/70" />
                            The flagship
                        </p>
                        <ProductCard product={FLAGSHIP} index={indexOf(FLAGSHIP)} featured />
                    </Container>
                </Over>
            </section>

            <section id="now-showing" aria-label="Now showing">
                <ActCard
                    act="Now showing"
                    title="Hulas Infra"
                    slug="INT. HULAS INFRA — NOV 2026"
                    logline="A large company, and every part of it wants an AI. Inference is running."
                    log="epoch 05/05 · still training"
                    tint={TINT.now}
                />
                <Over tint={TINT.now}>
                    <SceneReel entries={now} />
                </Over>
            </section>
        </>
    );
};

export default Acts;
