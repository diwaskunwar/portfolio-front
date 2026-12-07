import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from 'framer-motion';
import { ArrowUpRight, Layers } from 'lucide-react';
import CommandLine from '@/components/common/CommandLine';
import { trackSpotlight } from '@/lib/spotlight';
import type { Product } from '@/data/products';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Hostname alone, so the card can show proof without a full URL. */
const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, '');

/* Card entrance. The card lifts and settles, its contents run a beat behind
   it, so each one assembles instead of appearing whole. Built per card
   because siblings in a row cross the viewport on the same frame. */
const makeCardVariants = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 34 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.75,
      ease: EASE,
      delay,
      staggerChildren: 0.05,
      delayChildren: delay + 0.16,
    },
  },
});

const partVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

/* The product name rides up from behind its own mask, which is the one piece
   of display type in the card and worth the extra beat. */
const titleVariants: Variants = {
  hidden: { y: '108%' },
  show: { y: '0%', transition: { duration: 0.8, ease: EASE } },
};

/* Drifting index numeral behind the flagship. Its own component so only the
   one card that shows it subscribes to scroll, and motion values carry the
   position, so no scroll frame ever reaches React. */
const Watermark: React.FC<{ target: React.RefObject<HTMLElement> }> = ({ target }) => {
  const { scrollYProgress } = useScroll({
    target,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['22%', '-22%']);

  return (
    <motion.span
      aria-hidden="true"
      style={{ y }}
      className="pointer-events-none absolute -right-4 top-1/2 select-none font-mono text-[12rem] font-medium leading-none tracking-[-0.06em] text-foreground/[0.045] md:text-[18rem]"
    >
      01
    </motion.span>
  );
};

/** Serving traffic right now. The only looping animation on the page. */
const LiveTag: React.FC<{ host: string }> = ({ host }) => (
  <span className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.17em] text-foreground">
    <span className="relative flex h-1.5 w-1.5 shrink-0">
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-ember animate-live-ping motion-reduce:hidden"
      />
      <span className="relative h-1.5 w-1.5 rounded-full bg-ember" />
    </span>
    Live
    <span aria-hidden="true" className="h-3 w-px bg-border" />
    <span className="tracking-[0.06em] text-muted-foreground normal-case">{host}</span>
  </span>
);

const Card: React.FC<{
  product: Product;
  index: number;
  delay?: number;
  featured?: boolean;
  /** Skip the entrance choreography: the card is placed by a parent reel. */
  still?: boolean;
}> = ({ product, index, delay = 0, featured, still }) => {
  const reduceMotion = useReducedMotion();
  /* `reduce` here only governs entrance choreography and the watermark. */
  const reduce = reduceMotion || still;
  const cardRef = useRef<HTMLDivElement>(null);

  return (
    // Always a div. The link is an overlay at the end of the card, so the
    // copy button inside can be a real button: interactive content is not
    // allowed inside an anchor, and nesting it there also swallowed the click.
    <motion.div
      ref={cardRef}
      variants={reduce ? undefined : makeCardVariants(delay)}
      initial={reduce ? false : 'hidden'}
      whileInView={reduce ? undefined : 'show'}
      viewport={{ once: true, amount: 0.2 }}
      // Lift is a spring rather than a duration: a card that answers the
      // cursor with a little weight feels physical, an eased one feels timed.
      whileHover={reduceMotion || !product.url ? undefined : { y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      onPointerMove={trackSpotlight}
      className={[
        'group relative flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface/60 transition-colors duration-300',
        product.url ? 'hover:border-foreground/30 hover:bg-surface-raised' : '',
        featured ? 'p-8 md:p-12' : 'p-7 md:p-8',
      ].join(' ')}
    >
      {/* Hairline that draws itself across the top edge on hover. Cheap,
          transform-only, and it gives the pointer something to answer to. */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-foreground transition-transform duration-700 ease-swift group-hover:scale-x-100 motion-reduce:hidden"
      />

      <span aria-hidden="true" className="spotlight group-hover:opacity-100" />

      {featured && !reduce && <Watermark target={cardRef} />}

      <motion.div
        variants={reduce ? undefined : partVariants}
        className="relative mb-5 flex items-start justify-between gap-4"
      >
        <span className="flex items-baseline gap-3">
          <span className="label-faint">{String(index).padStart(2, '0')}</span>
          <span className="label-mono">{product.domain}</span>
        </span>
        {product.url && (
          <ArrowUpRight
            size={18}
            strokeWidth={1.5}
            className="shrink-0 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none"
          />
        )}
      </motion.div>

      {/* pb reserves room for descenders the mask would otherwise clip */}
      <span className="relative inline-block overflow-hidden pb-[0.08em]">
        <motion.h3
          variants={reduce ? undefined : titleVariants}
          className={[
            'font-medium tracking-[-0.025em] text-foreground',
            featured ? 'text-3xl md:text-5xl' : 'text-2xl',
          ].join(' ')}
        >
          {product.name}
        </motion.h3>
      </span>

      {/* Outcome first: the number is the claim, the prose below backs it. */}
      {product.impact && (
        <motion.p
          variants={reduce ? undefined : partVariants}
          className="relative mt-4 flex items-baseline gap-3"
        >
          <span
            className={[
              'font-mono font-medium leading-none tracking-[-0.04em] text-ember',
              featured ? 'text-5xl md:text-6xl' : 'text-4xl',
            ].join(' ')}
          >
            {product.impact.value}
          </span>
          <span className="label-mono max-w-[22ch] leading-snug">{product.impact.label}</span>
        </motion.p>
      )}

      {/* Who it was built for, and whether it is serving traffic. This is the
          line that separates a shipped product from a weekend repository. */}
      <motion.div
        variants={reduce ? undefined : partVariants}
        className="relative mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"
      >
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.17em] text-muted-foreground">
          Built at {product.org}
        </span>
        {product.url ? (
          <>
            <span aria-hidden="true" className="h-3 w-px bg-border" />
            <LiveTag host={hostOf(product.url)} />
          </>
        ) : (
          <>
            <span aria-hidden="true" className="h-3 w-px bg-border" />
            {/* Not a lesser status. These went out as components of something
                bigger, which is why there is no address to point at. */}
            <span className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.17em] text-muted-foreground">
              <Layers size={12} strokeWidth={1.75} className="shrink-0" />
              Embedded subsystem
            </span>
          </>
        )}
      </motion.div>

      <motion.p
        variants={reduce ? undefined : partVariants}
        className={[
          'relative mt-5 leading-relaxed text-muted-foreground',
          featured ? 'max-w-2xl text-lg' : 'text-[15px]',
        ].join(' ')}
      >
        {product.summary}
      </motion.p>

      {product.detail && (
        <motion.p
          variants={reduce ? undefined : partVariants}
          className="relative mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground"
        >
          {product.detail}
        </motion.p>
      )}

      <motion.p
        variants={reduce ? undefined : partVariants}
        className="relative mt-6 flex items-start gap-3 border-t border-border pt-5 font-mono text-[11px] leading-relaxed tracking-[0.02em] text-muted-foreground"
      >
        <span aria-hidden="true" className="mt-[0.6em] h-px w-4 shrink-0 bg-faint" />
        {product.scope}
      </motion.p>

      {/* How it is actually run. One line of shell says "this is deployed
          software" faster than a paragraph claiming the same thing. */}
      {/* z-10 lifts it clear of the card-wide link overlay below, so the
          copy button stays clickable while the rest of the card navigates. */}
      <motion.div
        variants={reduce ? undefined : partVariants}
        className="relative z-10 mt-4"
      >
        <CommandLine className="bg-background/60">{product.command}</CommandLine>
      </motion.div>

      <motion.ul
        variants={reduce ? undefined : partVariants}
        className="relative mt-auto flex flex-wrap gap-2 pt-6"
      >
        {product.stack.map((tech) => (
          <li
            key={tech}
            className="rounded-full border border-border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground transition-colors duration-300 group-hover:border-foreground/25 group-hover:text-foreground"
          >
            {tech}
          </li>
        ))}
      </motion.ul>

      {/* Last child, so it paints over everything before it and the whole
          card is clickable. The command block opts back out with z-10. */}
      {product.url && (
        <a
          href={product.url}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inset-0 rounded-lg focus-visible:outline-offset-[-3px]"
        >
          <span className="sr-only">{`Open ${product.name} at ${hostOf(product.url)}`}</span>
        </a>
      )}
    </motion.div>
  );
};

export default Card;
