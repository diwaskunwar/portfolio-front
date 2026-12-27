import { useCallback, useState } from 'react';

export interface ContributionDay {
    date: string;
    count: number;
    level: number;
}

interface ContributionsPayload {
    total: number;
    days: ContributionDay[];
}

interface State {
    data: ContributionsPayload | null;
    loading: boolean;
    error: string | null;
}

/* Public contribution calendar for the profile, straight from the browser.
   No token and no backend: the service reads the public GitHub profile
   calendar and allows cross-origin requests. Public contributions only. */
const USERNAME = 'diwaskunwar';
const SOURCE = `https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`;

interface SourcePayload {
    total: { lastYear: number };
    contributions: ContributionDay[];
}

/* Module scope, so it survives a remount — StrictMode's double-invoke in
   dev, or the reader scrolling away from this section and back — without a
   second network round trip. */
let cached: ContributionsPayload | null = null;
let cachedAt = 0;
const CLIENT_CACHE_MS = 5 * 60 * 1000;

/**
 * Fetches the public contribution calendar directly in the browser. Nothing
 * here is authenticated, so there is no token to leak: never add one here,
 * since anything the browser sends is readable by every visitor.
 */
export const useContributionCalendar = () => {
    const [state, setState] = useState<State>(() =>
        cached ? { data: cached, loading: false, error: null } : { data: null, loading: false, error: null }
    );

    const fetchContributions = useCallback(async (force = false) => {
        if (!force && cached && Date.now() - cachedAt < CLIENT_CACHE_MS) {
            setState({ data: cached, loading: false, error: null });
            return;
        }

        setState((s) => ({ ...s, loading: true, error: null }));
        try {
            const res = await fetch(SOURCE);
            if (!res.ok) throw new Error(`Request failed (${res.status})`);
            const body = (await res.json()) as SourcePayload;
            if (!Array.isArray(body?.contributions)) throw new Error('Unexpected response.');
            cached = { total: body.total?.lastYear ?? 0, days: body.contributions };
            cachedAt = Date.now();
            setState({ data: cached, loading: false, error: null });
        } catch (error) {
            setState({
                data: null,
                loading: false,
                error: error instanceof Error ? error.message : 'Could not load contributions.',
            });
        }
    }, []);

    return { ...state, fetchContributions };
};
