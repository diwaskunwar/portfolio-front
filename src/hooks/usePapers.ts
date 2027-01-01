import { useEffect, useState } from 'react';
import { ORCID_ID } from '@/lib/links';

export interface Paper {
    title: string;
    /** What it is: preprint, journal article and so on. */
    kind: string;
    /** As exact as ORCID has it: year, year and month, or the full date. */
    date: string;
    journal?: string;
    url?: string;
}

/* What ORCID had on 2027-01-01. Shown until it answers, and if it does not. */
const KNOWN: Paper[] = [
    {
        title: 'Bridging the QC–QA Cognitive Handoff: An Agentic Verification Harness for Error Detection, Specification Cross-Checking and Quality Documentation Assembly in Pharmaceutical Quality Assurance',
        kind: 'Preprint',
        date: '2026-11-04',
        url: 'https://doi.org/10.21203/rs.3.rs-11344126/v1',
    },
];

/* Only the fields read here. ORCID sends null for whatever is not filled in. */
interface Value { value?: string | null }
interface Summary {
    title?: { title?: Value | null } | null;
    type?: string | null;
    url?: Value | null;
    'journal-title'?: Value | null;
    'publication-date'?: { year?: Value | null; month?: Value | null; day?: Value | null } | null;
    'external-ids'?: { 'external-id'?: { 'external-id-type'?: string; 'external-id-url'?: Value | null }[] | null } | null;
}

const web = (url?: string | null) => (url && /^https?:\/\//i.test(url) ? url : undefined);

const toPaper = (w: Summary): Paper | null => {
    const title = w.title?.title?.value?.trim();
    if (!title) return null;
    const on = w['publication-date'];
    const kind = (w.type ?? 'paper').replace(/-/g, ' ');
    const doi = w['external-ids']?.['external-id']?.find((x) => x['external-id-type'] === 'doi');
    return {
        title,
        kind: kind[0].toUpperCase() + kind.slice(1),
        date: [on?.year?.value, on?.month?.value, on?.day?.value].filter(Boolean).join('-'),
        journal: w['journal-title']?.value?.trim() || undefined,
        url: web(doi?.['external-id-url']?.value) ?? web(w.url?.value),
    };
};

let asked: Promise<Paper[]> | null = null;

/* The public record, straight from the browser: no key, and nothing to leak.
   Asked once a visit, and again only if it failed. */
const ask = () => (asked ??= fetch(`https://pub.orcid.org/v3.0/${ORCID_ID}/works`, { headers: { Accept: 'application/json' } })
    .then(async (res) => {
        if (!res.ok) throw new Error(`ORCID answered ${res.status}`);
        const body = (await res.json()) as { group?: { 'work-summary'?: Summary[] }[] };
        if (!Array.isArray(body?.group)) throw new Error('Unexpected response.');
        const seen = new Set<string>();
        return body.group
            .flatMap((g) => { const p = g['work-summary']?.[0] && toPaper(g['work-summary'][0]); return p ? [p] : []; })
            .sort((a, b) => b.date.localeCompare(a.date))
            /* A preprint that is later published is listed twice. Keep the later one. */
            .filter((p) => { const key = p.title.toLowerCase(); return !seen.has(key) && !!seen.add(key); });
    })
    .catch((e) => { asked = null; throw e; }));

/** His papers, newest first. */
export const usePapers = () => {
    const [papers, setPapers] = useState(KNOWN);
    useEffect(() => {
        let gone = false;
        ask().then((found) => { if (!gone && found.length) setPapers(found); }).catch(() => {});
        return () => { gone = true; };
    }, []);
    return papers;
};

/** "4 November 2026", or as much of it as is known. */
export const when = (date: string) => {
    const [y, mo, d] = date.split('-').map(Number);
    if (!y) return '';
    return new Date(Date.UTC(y, (mo || 1) - 1, d || 1)).toLocaleDateString('en-GB', { year: 'numeric', month: mo ? 'long' : undefined, day: d ? 'numeric' : undefined, timeZone: 'UTC' });
};
