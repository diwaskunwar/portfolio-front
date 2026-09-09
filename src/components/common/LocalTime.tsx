import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

/** Nepal is UTC+05:45 — the only country on a 45-minute offset. */
export const TIME_ZONE = 'Asia/Kathmandu';

interface LocalTimeProps {
    /** Adds a ticking seconds field. Off where the minute is enough. */
    seconds?: boolean;
    className?: string;
}

/**
 * Diwas's current local time, ticking.
 *
 * Writes straight to the node on an interval rather than through state, the
 * same way StatusTicker and CountUp do, so a clock that updates every second
 * does not re-render its whole section for the life of the page.
 *
 * Lived inside GetInTouch until the hero masthead wanted one too. One
 * implementation rather than two that drift — and the timezone constant
 * lives here with it, so a single string decides what "local" means.
 */
const LocalTime: React.FC<LocalTimeProps> = ({ seconds = false, className }) => {
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const node = ref.current;
        if (!node) return;

        const format = new Intl.DateTimeFormat('en-GB', {
            timeZone: TIME_ZONE,
            hour: '2-digit',
            minute: '2-digit',
            ...(seconds ? { second: '2-digit' } : {}),
            hour12: false,
        });

        const write = () => {
            node.textContent = format.format(new Date());
        };

        write();
        const timer = window.setInterval(write, 1000);
        return () => window.clearInterval(timer);
    }, [seconds]);

    return (
        <span ref={ref} className={cn('tabular-nums', className)}>
            {seconds ? '--:--:--' : '--:--'}
        </span>
    );
};

export default LocalTime;
