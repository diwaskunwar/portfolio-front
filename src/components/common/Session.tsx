import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface SessionProps {
    command: string;
    /** null where the listing is source rather than shell. */
    prefix?: string | null;
    output: string[];
    /** Prints its output for ever, until someone stops it. */
    endless?: boolean;
    /** The job is still running: the caret stays. */
    running?: boolean;
}

/**
 * A chapter's command, typed and run when the reader gets to it. The box
 * holds its final size from the start, so nothing below it moves.
 */
const Session = ({ command, prefix = '$', output, endless = false, running = false }: SessionProps) => {
    const box = useRef<HTMLDivElement>(null);
    const [typed, setTyped] = useState(0);
    const [lines, setLines] = useState(0);
    const [stopped, setStopped] = useState(false);
    const timer = useRef(0);

    const run = useCallback(() => {
        window.clearTimeout(timer.current);
        setTyped(0);
        setLines(0);
        setStopped(false);
        let n = 0;
        const type = () => {
            n += 1;
            setTyped(n);
            timer.current = window.setTimeout(n < command.length ? type : print, n < command.length ? 22 : 380);
        };
        let l = 0;
        const print = () => {
            l += 1;
            setLines(l);
            if (endless || l < output.length) timer.current = window.setTimeout(print, endless ? 130 : 420);
        };
        type();
    }, [command, endless, output.length]);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setTyped(command.length);
            setLines(output.length);
            setStopped(true);
            return;
        }
        /* An endless program only runs while it is being watched. */
        const watch = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) {
                run();
                if (!endless) watch.disconnect();
            } else if (endless) window.clearTimeout(timer.current);
        }, { threshold: 0.6 });
        watch.observe(box.current!);
        return () => {
            watch.disconnect();
            window.clearTimeout(timer.current);
        };
    }, [command.length, endless, output.length, run]);

    const halt = () => {
        window.clearTimeout(timer.current);
        setStopped(true);
    };
    const printing = endless && lines > 0 && !stopped;
    const finished = !endless && lines >= output.length;
    const last = Array.from({ length: Math.min(5, lines) }, (_, i) => lines - Math.min(5, lines) + i);

    return (
        <div ref={box} className="rounded-lg border border-border bg-surface/85 px-5 py-5 font-mono text-[13px] leading-[1.85] text-muted-foreground md:px-7 md:py-6 md:text-[15px]">
            <p className="sr-only">{`${command}. ${output.join('. ')}`}</p>
            <div aria-hidden="true" className="grid">
                {/* The whole session, unseen, to hold the size. */}
                <div className="invisible col-start-1 row-start-1 whitespace-pre-wrap break-words">
                    {prefix && `${prefix} `}{command}
                    {(endless ? Array(5).fill(output[0]) : output).map((l, i) => <div key={i}>{l}</div>)}
                </div>
                <div className="col-start-1 row-start-1 whitespace-pre-wrap break-words">
                    {prefix && <span className="text-foreground/50">{prefix} </span>}
                    <span className="text-foreground">{command.slice(0, typed)}</span>
                    {typed > 0 && typed < command.length && <span className="animate-caret">█</span>}
                    {endless
                        ? last.map((i) => <div key={i}>{stopped && i === lines - 1 ? 'BREAK IN 20. READY.' : output[0]}</div>)
                        : output.slice(0, lines).map((l, i) => (
                            <div key={i}>
                                {l}
                                {running && i === output.length - 1 && <span className="ml-2 animate-caret text-foreground">█</span>}
                            </div>
                        ))}
                </div>
            </div>
            <div className="mt-4 h-9">
            {(printing || finished || stopped) && (
                <button
                    type="button"
                    onClick={printing ? halt : run}
                    className="inline-flex min-h-9 items-center gap-2 rounded-md border border-border bg-background px-3 text-[13px] text-foreground transition-colors duration-200 hover:border-foreground/50"
                >
                    {printing ? 'Press Break' : <><RotateCcw size={13} aria-hidden="true" /> Run again</>}
                </button>
            )}
            </div>
        </div>
    );
};

export default Session;
