import { useEffect, useState } from 'react';

/** True from the given width up. Pinned reels need room; phones get a list. */
export const useWide = (query = '(min-width: 1024px)') => {
    const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
    useEffect(() => {
        const mq = window.matchMedia(query);
        const on = () => setWide(mq.matches);
        mq.addEventListener('change', on);
        return () => mq.removeEventListener('change', on);
    }, [query]);
    return wide;
};
