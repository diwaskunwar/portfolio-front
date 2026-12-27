import { useEffect, useRef } from 'react';
import { useContributionCalendar, type ContributionDay } from '@/hooks/useContributionCalendar';
import { featured, useGithubRepos } from '@/hooks/useGithub';
import Decode from '@/components/common/Decode';
import Scene from '@/components/common/Scene';
import { cue } from '@/lib/cue';
import { GITHUB_URL } from '@/lib/links';

const LEVEL = ['bg-[#1d1d23]', 'bg-[#5d4313]', 'bg-[#946718]', 'bg-[#cc8d1b]', 'bg-[#ffb01f]'];

const Calendar = ({ days }: { days: ContributionDay[] }) => {
    const strip = useRef<HTMLDivElement>(null);
    /* The latest weeks are the ones worth seeing first on a narrow screen. */
    useEffect(() => {
        if (strip.current) strip.current.scrollLeft = strip.current.scrollWidth;
    }, [days]);
    return (
        <div ref={strip} role="img" aria-label="Contributions per day over the last year" className="overflow-x-auto pb-2">
            <div className="grid min-w-[760px] auto-cols-fr grid-flow-col grid-rows-7 gap-[3px]">
                {days.map((d, i) => (
                    <div key={d.date} title={`${d.count} on ${d.date}`} style={cue(Math.floor(i / 7) * 0.32 + 4)} className={`cue aspect-square rounded-[2px] ${LEVEL[d.level] ?? LEVEL[0]}`} />
                ))}
            </div>
        </div>
    );
};

/** Live from GitHub's public data. */
const OpenSource = () => {
    const { data, loading, error, fetchContributions } = useContributionCalendar();
    const repos = useGithubRepos();
    const root = useRef<HTMLDivElement>(null);
    /* Asked for when the reader is two screens away, not on arrival. */
    useEffect(() => {
        const watch = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return;
            void fetchContributions();
            watch.disconnect();
        }, { rootMargin: '200% 0px' });
        watch.observe(root.current!.closest('section')!);
        return () => watch.disconnect();
    }, [fetchContributions]);

    return (
        <Scene at="opensource" id="open-source" label="Open source" className="scene-full">
            <div ref={root} className="pt-28 lg:pt-0">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
                <h2 className="title"><Decode>Open source</Decode></h2>
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" style={cue(4)} className="cue link py-2 text-lg font-semibold">github.com/diwaskunwar</a>
            </div>
            <div className="mt-8 min-h-40">
                {data && (
                    <>
                        <Calendar days={data.days} />
                        <p style={cue(20)} className="cue mt-3 text-soft">{data.total.toLocaleString('en')} public contributions in the last year</p>
                    </>
                )}
                {loading && <p style={cue(4)} className="cue text-soft">Loading contributions…</p>}
                {error && (
                    <p style={cue(4)} className="cue text-soft">
                        GitHub activity did not load.{' '}
                        <button type="button" onClick={() => fetchContributions(true)} className="link font-semibold text-ink">Try again</button>
                    </p>
                )}
            </div>
            <div className="mt-6 min-h-48">
                {repos.data && (
                    <ul className="grid gap-x-12 lg:grid-cols-3">
                        {featured(repos.data).map((r, i) => (
                            <li key={r.name} className="cue border-t border-line" style={cue(12 + i * 2)}>
                                <a href={r.url} target="_blank" rel="noopener noreferrer" className="group block py-4">
                                    <span className="block break-words text-xl font-bold tracking-[-0.01em] transition-colors duration-200 group-hover:text-hot">{r.name}</span>
                                    {r.description && <span className="mt-1.5 line-clamp-2 text-soft">{r.description}</span>}
                                    <span className="mt-2 block text-soft">{r.language}{r.stars > 0 && `, ${r.stars} ${r.stars === 1 ? 'star' : 'stars'}`}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                )}
                {repos.loading && <p style={cue(4)} className="cue text-soft">Loading repositories…</p>}
                {repos.error && (
                    <p style={cue(4)} className="cue text-soft">
                        The repositories did not load.{' '}
                        <button type="button" onClick={repos.retry} className="link font-semibold text-ink">Try again</button>
                    </p>
                )}
            </div>
            </div>
        </Scene>
    );
};

export default OpenSource;
