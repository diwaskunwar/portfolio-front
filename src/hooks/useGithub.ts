import { useCallback, useEffect, useState } from 'react';

const USER = 'diwaskunwar';
const API = 'https://api.github.com';

export interface GithubProfile {
    public_repos: number;
    followers: number;
}

export interface GithubRepo {
    name: string;
    description: string;
    url: string;
    stars: number;
    forks: number;
    language: string;
    updated_at: string;
    topics: string[];
}

/** The fields of GitHub's repository payload this site reads. */
interface RepoPayload {
    name: string;
    description: string | null;
    html_url: string;
    stargazers_count?: number;
    forks_count?: number;
    language: string | null;
    updated_at: string;
    topics?: string[];
}

/*
 * Unauthenticated, public endpoints only: a token must never ship to the
 * browser. The unauthenticated budget is sixty requests an hour per IP, so
 * each endpoint is requested once per visit and the promise is shared by
 * every component that asks. A failure clears the entry so "Try again" can
 * make a fresh request.
 */
const pending = new Map<string, Promise<unknown>>();

const get = <T,>(path: string): Promise<T> => {
    const hit = pending.get(path) as Promise<T> | undefined;
    if (hit) return hit;
    const request = fetch(`${API}${path}`, {
        headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    })
        .then((res) => {
            if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
            return res.json() as Promise<T>;
        })
        .catch((err: unknown) => {
            pending.delete(path);
            throw err;
        });
    pending.set(path, request);
    return request;
};

const fetchRepos = async (): Promise<GithubRepo[]> => {
    const repos = await get<RepoPayload[]>(`/users/${USER}/repos?sort=updated&per_page=100&type=owner`);
    return repos.map((r) => ({
        name: r.name,
        description: r.description ?? '',
        url: r.html_url,
        stars: r.stargazers_count ?? 0,
        forks: r.forks_count ?? 0,
        language: r.language ?? '',
        updated_at: r.updated_at,
        topics: r.topics ?? [],
    }));
};

/** Python first, in the order GitHub returned them (most recently updated). */
export const pythonFirst = (repos: GithubRepo[]) => [
    ...repos.filter((r) => r.language === 'Python'),
    ...repos.filter((r) => r.language !== 'Python'),
];

/**
 * A short, varied selection: the most-starred Python repositories, then the
 * most-starred repository of each other language.
 */
export const featured = (repos: GithubRepo[], limit = 6) => {
    const byStars = [...repos].sort((a, b) => b.stars - a.stars);
    const python = byStars.filter((r) => r.language === 'Python').slice(0, Math.min(4, Math.floor(limit / 2)));
    const others: GithubRepo[] = [];
    const seen = new Set<string>();
    for (const r of byStars) {
        if (others.length >= limit - python.length) break;
        if (!r.language || r.language === 'Python' || seen.has(r.language)) continue;
        seen.add(r.language);
        others.push(r);
    }
    return [...python, ...others];
};

interface Remote<T> {
    data: T | null;
    loading: boolean;
    error: boolean;
    /** Request again. Used by the "Try again" buttons. */
    retry: () => void;
}

const useRemote = <T,>(load: () => Promise<T>): Remote<T> => {
    const [state, setState] = useState<{ data: T | null; loading: boolean; error: boolean }>({
        data: null,
        loading: true,
        error: false,
    });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let live = true;
        setState((s) => ({ ...s, loading: true, error: false }));
        load().then(
            (data) => live && setState({ data, loading: false, error: false }),
            () => live && setState((s) => ({ ...s, loading: false, error: true })),
        );
        return () => {
            live = false;
        };
    }, [load, attempt]);

    const retry = useCallback(() => setAttempt((n) => n + 1), []);
    return { ...state, retry };
};

const loadProfile = () => get<GithubProfile>(`/users/${USER}`);

/** Account totals: public repositories and followers. */
export const useGithubProfile = () => useRemote(loadProfile);

/** Every public repository the account owns. */
export const useGithubRepos = () => useRemote(fetchRepos);
