export interface Interest {
    name: string;
    /** The straight line. */
    detail: string;
    /** The engineer's aside. Dry, not zany. */
    aside: string;
}

export const INTERESTS: Interest[] = [
    {
        name: 'Football',
        detail: 'Ninety minutes, twenty two agents, no central orchestrator.',
        aside: 'Expected goals and actual goals are two very different distributions. The residuals are the fun part.',
    },
    {
        name: 'Travelling',
        detail: 'Mountains, mostly. Nepal makes that easy.',
        aside: 'High exploration rate, low exploitation. The view is worth the regret bound.',
    },
    {
        name: 'Movies',
        detail: 'Long ones. Slow ones. Subtitles welcome.',
        aside: 'A three hour sequence model with no early stopping, and I am watching every epoch.',
    },
    {
        name: 'Music',
        detail: 'Whatever is on while the training run finishes.',
        aside: 'My playlist is badly overfit. Forty tracks, zero generalization.',
    },
    {
        name: 'Tea',
        detail: 'Poured hot, forgotten, finished cold.',
        aside: 'High temperature, many ideas. By the third commit it is near zero, and I say the same thing every time.',
    },
    {
        name: 'Sleep',
        detail: 'Eight hours on paper.',
        aside: 'Quantized from eight to four. It runs, but the loss in accuracy is noticeable.',
    },
];
