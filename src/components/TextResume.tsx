import { SKILL_GROUPS } from '@/data/graph';
import { INTERESTS } from '@/data/interests';
import { ENTRIES } from '@/data/journey';
import { ALL } from '@/data/products';
import { PROFILE } from '@/data/profile';
import { usePapers, when } from '@/hooks/usePapers';
import { EMAIL, EMAIL_URL, GITHUB_URL, HUGGINGFACE_URL, LINKEDIN_URL, RESUME_DOWNLOAD_URL } from '@/lib/links';

/** The same résumé, in full, as plain reading. */
const TextResume = () => {
    const papers = usePapers();
    return (
    <article className="mx-auto w-full max-w-[46rem] px-5 pb-24 pt-24 text-[1.0625rem] leading-relaxed">
        <h2 className="text-5xl font-extrabold tracking-[-0.035em]">{PROFILE.name}</h2>
        <p className="mt-3 text-xl">{PROFILE.role.title} at {PROFILE.role.company}. Kathmandu, Nepal.</p>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-semibold underline decoration-2 underline-offset-4">
            <a data-allow-copy href={EMAIL_URL}>{EMAIL}</a>
            <a href={RESUME_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">Download résumé</a>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={HUGGINGFACE_URL} target="_blank" rel="noopener noreferrer">Hugging Face</a>
        </p>

        <h3 className="mt-16 text-3xl font-extrabold tracking-[-0.03em]">School to now</h3>
        {ENTRIES.map((e) => (
            <section key={e.title} className="mt-9">
                <p className="font-semibold text-foreground">{e.epigraph}</p>
                <h4 className="mt-1 text-xl font-bold">{e.title}, {e.org}</h4>
                <p className="text-muted-foreground">{e.period}{e.note && `. ${e.note}`}</p>
                {e.description.map((d) => <p key={d} className="mt-3">{d}</p>)}
                {e.skills && <p className="mt-3 text-muted-foreground">{e.skills.join(', ')}</p>}
            </section>
        ))}

        <h3 className="mt-16 text-3xl font-extrabold tracking-[-0.03em]">Products in production</h3>
        {ALL.map((p) => (
            <section key={p.name} className="mt-8">
                <h4 className="text-xl font-bold">{p.url ? <a className="underline decoration-2 underline-offset-4" href={p.url} target="_blank" rel="noopener noreferrer">{p.name}</a> : p.name}</h4>
                <p className="text-muted-foreground">{p.domain}, built at {p.org}</p>
                <p className="mt-2">{p.summary} {p.detail}</p>
                <p className="mt-2 text-muted-foreground">{p.stack.join(', ')}</p>
            </section>
        ))}

        <h3 className="mt-16 text-3xl font-extrabold tracking-[-0.03em]">Skills</h3>
        {SKILL_GROUPS.map((g) => <p key={g.name} className="mt-4"><strong>{g.name}.</strong> {g.skills.join(', ')}</p>)}

        <h3 className="mt-16 text-3xl font-extrabold tracking-[-0.03em]">Certificates</h3>
        <ul className="mt-4 space-y-3">
            {PROFILE.certifications.map((c) => (
                <li key={c.credentialId}><a className="font-semibold underline decoration-2 underline-offset-4" href={c.url} target="_blank" rel="noopener noreferrer">{c.name}</a>, {c.authority}, {c.issueDate.year}</li>
            ))}
        </ul>

        <h3 className="mt-16 text-3xl font-extrabold tracking-[-0.03em]">Papers</h3>
        <ul className="mt-4 space-y-3">
            {papers.map((p) => (
                <li key={p.title}>{p.url ? <a className="font-semibold underline decoration-2 underline-offset-4" href={p.url} target="_blank" rel="noopener noreferrer">{p.title}</a> : <strong>{p.title}</strong>}, {[p.kind, p.journal, when(p.date)].filter(Boolean).join(', ')}</li>
            ))}
        </ul>

        <h3 className="mt-16 text-3xl font-extrabold tracking-[-0.03em]">Off the clock</h3>
        {INTERESTS.map((i) => <p key={i.name} className="mt-4"><strong>{i.name}.</strong> {i.detail} {i.aside}</p>)}
        <p className="mt-16 text-muted-foreground">Designed and developed by <s>Claude</s> Diwas Kunwar</p>
    </article>
    );
};

export default TextResume;
