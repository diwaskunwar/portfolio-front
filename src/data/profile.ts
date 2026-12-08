export interface Certification {
    name: string;
    authority: string;
    issueDate?: { month?: number; year?: number };
    credentialId?: string;
    url?: string;
}

/**
 * The profile facts the page prints, and only those. They ship with the
 * bundle, so they are there on the first render: no request, no loading
 * state, no provider.
 *
 * Written out here rather than imported from the full profile record
 * (response.json): importing that file put every field of it into the public
 * bundle, including ones the page never shows.
 */
export const PROFILE = {
    name: 'Diwas Kunwar',
    /** Current role, shown on the first line of the cover. */
    role: { title: 'AI Engineer', company: 'Hulas Infra' },
    /* Every field is off the real record, and each link resolves to the
       issuer's public verification page. */
    certifications: [
        {
            name: 'Supervised Machine Learning: Regression and Classification',
            authority: 'DeepLearning.AI and Stanford University',
            issueDate: { month: 5, year: 2024 },
            credentialId: '8HFWUFCXZS8C',
            url: 'https://www.coursera.org/account/accomplishments/verify/8HFWUFCXZS8C',
        },
        {
            name: 'AI For Everyone',
            authority: 'DeepLearning.AI',
            issueDate: { month: 5, year: 2024 },
            credentialId: 'U45YPW6HD4J2',
            url: 'https://www.coursera.org/account/accomplishments/records/U45YPW6HD4J2',
        },
        {
            name: 'Network Security',
            authority: 'Coursera',
            issueDate: { month: 11, year: 2023 },
            credentialId: 'VK4P4JTWES9R',
            url: 'https://www.coursera.org/account/accomplishments/certificate/VK4P4JTWES9R',
        },
        {
            name: 'Responsive Website Basics: Code with HTML, CSS, and JavaScript',
            authority: 'Coursera',
            issueDate: { month: 3, year: 2019 },
            credentialId: 'KUDKDXA8GKXS',
            url: 'https://www.coursera.org/account/accomplishments/certificate/KUDKDXA8GKXS',
        },
    ] satisfies Certification[],
} as const;
