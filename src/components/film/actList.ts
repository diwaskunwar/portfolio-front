/* Section ids and labels for the film, in screen order. Kept apart from
   Acts.tsx so the scrubber and the nav can read it without pulling every
   act into the first bundle. */
export const ACTS = [
    { id: 'what-i-do', label: 'What I do' },
    { id: 'manifesto', label: 'Logline' },
    { id: 'act-1', label: 'Act I · Origin' },
    { id: 'act-2', label: 'Act II · The turn' },
    { id: 'act-3', label: 'Act III · Production' },
    { id: 'act-4', label: 'Act IV · Scale' },
    { id: 'now-showing', label: 'Now showing' },
    { id: 'credits', label: 'Credits' },
    { id: 'bonus', label: 'Bonus features' },
    { id: 'projects', label: 'Extras · Deleted scenes' },
    { id: 'github-activity', label: 'Extras · Dailies' },
    { id: 'certificates', label: 'Extras · Laurels' },
    { id: 'how-i-brew', label: "Extras · Director's commentary" },
    { id: 'off-the-clock', label: 'Extras · Behind the scenes' },
    { id: 'post-credits', label: 'Post-credits scene' },
    { id: 'get-in-touch', label: 'Get in touch' },
] as const;
