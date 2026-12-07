import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const FOCUS_MS = 1400; // auto focus moves to the next token this often
const HOVER_HOLD_MS = 4000; // a hover keeps control this long after leaving

/*
 * The tagline as a transformer sees it. Each sentence is tokenised, and the
 * hand-set links say which words attend to which: the verb to its object,
 * the pronoun to its noun, the determiner to what it determines. Weights add
 * a small recency term and some self-attention, then normalise per row, so
 * every row of the matrix is a real distribution.
 */
interface Sentence {
    tokens: string[];
    links: [string, string, number][];
}

const SENTENCES: Sentence[] = [
    {
        tokens: ['I', 'build', 'LLMs', 'that', 'know', 'your', 'business', '.'],
        links: [['I', 'build', 0.7], ['build', 'LLMs', 0.9], ['that', 'LLMs', 0.8], ['LLMs', 'know', 0.7], ['know', 'business', 0.8], ['your', 'business', 0.9], ['.', 'business', 0.5]],
    },
    {
        tokens: ['I', 'build', 'agents', 'that', 'do', 'the', 'work', '.'],
        links: [['I', 'build', 0.7], ['build', 'agents', 0.9], ['that', 'agents', 0.8], ['agents', 'do', 0.7], ['do', 'work', 0.8], ['the', 'work', 0.9], ['.', 'work', 0.5]],
    },
    {
        tokens: ['I', 'build', 'search', 'that', 'cites', 'its', 'sources', '.'],
        links: [['I', 'build', 0.7], ['build', 'search', 0.9], ['that', 'search', 0.8], ['search', 'cites', 0.7], ['cites', 'sources', 0.9], ['its', 'search', 0.6], ['its', 'sources', 0.8], ['.', 'sources', 0.5]],
    },
    {
        tokens: ['I', 'build', 'models', 'small', 'enough', 'to', 'ship', '.'],
        links: [['I', 'build', 0.7], ['build', 'models', 0.9], ['models', 'small', 0.8], ['small', 'enough', 0.7], ['enough', 'ship', 0.6], ['to', 'ship', 0.9], ['ship', 'models', 0.6], ['.', 'ship', 0.5]],
    },
];

const weightsOf = (s: Sentence): number[][] => {
    const n = s.tokens.length;
    return s.tokens.map((qi, i) => {
        const row = s.tokens.map((kj, j) => {
            let w = 0.12 * Math.exp(-Math.abs(i - j)) + (i === j ? 0.18 : 0);
            for (const [a, b, v] of s.links) if ((a === qi && b === kj) || (b === qi && a === kj)) w += v;
            return w;
        });
        const sum = row.reduce((x, y) => x + y, 0) || 1;
        return row.map((w) => w / sum);
    }).slice(0, n);
};

/** Stable fake token id, so the same word always shows the same id. */
export const tokenId = (t: string) => {
    let h = 7;
    for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 50257;
    return h;
};

/**
 * Shared state for the attention line and its matrix: which sentence is on,
 * which token is the query, and the weights. Focus walks the tokens on its
 * own; a hover takes over for a few seconds; after a full pass the next
 * sentence comes in.
 */
export const useAttention = () => {
    const reduce = useReducedMotion();
    const [sentence, setSentence] = useState(0);
    const [focus, setFocus] = useState(1);
    const held = useRef(0);
    const s = SENTENCES[sentence];
    const weights = useMemo(() => weightsOf(s), [s]);

    useEffect(() => {
        if (reduce) return;
        const id = window.setInterval(() => {
            if (Date.now() < held.current) return;
            setFocus((f) => {
                if (f + 1 < s.tokens.length - 1) return f + 1;
                setSentence((x) => (x + 1) % SENTENCES.length);
                return 1;
            });
        }, FOCUS_MS);
        return () => window.clearInterval(id);
    }, [reduce, s.tokens.length]);

    const hover = useCallback((i: number) => {
        held.current = Date.now() + HOVER_HOLD_MS;
        setFocus(i);
    }, []);

    return { tokens: s.tokens, sentence, focus, weights, hover };
};
