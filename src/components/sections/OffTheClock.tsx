import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useWide } from '@/lib/useWide';
import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
import SectionHeader from '@/components/common/SectionHeader';
import Reveal from '@/components/common/Reveal';

interface Interest {
  name: string;
  /** Mono tag, so each row has a marker before the eye reaches the words. */
  tag: string;
  /** The straight line. */
  detail: string;
  /** The engineer's aside. Dry, not zany. */
  aside: string;
}

const INTERESTS: Interest[] = [
  {
    name: 'Football',
    tag: 'Multi-agent',
    detail: 'Ninety minutes, twenty two agents, no central orchestrator.',
    aside: 'Expected goals and actual goals are two very different distributions. The residuals are the fun part.',
  },
  {
    name: 'Travelling',
    tag: 'Exploration',
    detail: 'Mountains, mostly. Nepal makes that easy.',
    aside: 'High exploration rate, low exploitation. The view is worth the regret bound.',
  },
  {
    name: 'Movies',
    tag: 'Long context',
    detail: 'Long ones. Slow ones. Subtitles welcome.',
    aside: 'A three hour sequence model with no early stopping, and I am watching every epoch.',
  },
  {
    name: 'Music',
    tag: 'Overfitting',
    detail: 'Whatever is on while the training run finishes.',
    aside: 'My playlist is badly overfit. Forty tracks, zero generalization.',
  },
];

/* Sprocket holes along the edge of the stock. */
const Sprockets = () => (
  <div
    aria-hidden="true"
    className="h-3 w-full"
    style={{
      backgroundImage: 'linear-gradient(90deg, hsl(240 5% 16%) 0 55%, transparent 55%)',
      backgroundSize: '26px 100%',
    }}
  />
);

/** One frame of the strip. */
const Frame: React.FC<{ interest: Interest; i: number }> = ({ interest, i }) => (
  <article className="theme-dark group relative flex aspect-[4/3] w-[min(560px,82vw)] shrink-0 flex-col justify-between overflow-hidden rounded-[6px] border border-foreground/10 bg-[hsl(240_6%_7%)] p-7 md:p-9">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_30%_20%,hsl(var(--ember)/0.10),transparent_70%)] opacity-60 transition-opacity duration-500 group-hover:opacity-100"
    />
    <div className="relative flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-faint md:text-[11px]">
      <span>Frame {String(i + 1).padStart(2, '0')} · 35mm</span>
      <span className="text-ember">{interest.tag}</span>
    </div>
    <div className="relative">
      <h3 className="text-[clamp(2.5rem,5vw,4.25rem)] font-medium leading-none tracking-[-0.04em] text-foreground">
        {interest.name}
      </h3>
      <p className="mt-4 text-lg leading-relaxed text-foreground/85">{interest.detail}</p>
      <p className="mt-4 flex items-start gap-3 font-mono text-[13px] leading-relaxed text-muted-foreground">
        <span aria-hidden="true" className="mt-[0.6em] h-px w-4 shrink-0 bg-ember/70" />
        {interest.aside}
      </p>
    </div>
    <span aria-hidden="true" className="relative font-mono text-[9px] tracking-[0.3em] text-foreground/25">
      KTM ▸ {String(12 + i * 7).padStart(2, '0')}A · BTS · TAKE {i + 1}
    </span>
  </article>
);

/**
 * Behind the scenes, as a strip of 35mm stock. The section pins and the
 * strip runs sideways past the gate as the reader scrolls down, one frame
 * per interest. Phones get the frames stacked.
 */
const Strip = () => {
  const reduce = useReducedMotion();
  const wide = useWide();
  const ref = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -travel]);

  useLayoutEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      if (track) setTravel(Math.max(0, track.scrollWidth - window.innerWidth + 48));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [wide]);

  if (reduce || !wide) {
    return (
      <Container className="w-full">
        <div className="flex flex-col items-center gap-4">
          {INTERESTS.map((interest, i) => (
            <Reveal key={interest.name} delay={i * 0.05} className="w-full">
              <Frame interest={interest} i={i} />
            </Reveal>
          ))}
        </div>
      </Container>
    );
  }

  return (
    <div ref={ref} style={{ height: `calc(100svh + ${travel}px)` }} className="relative">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="theme-dark bg-black py-3">
          <Sprockets />
          <motion.div ref={trackRef} style={{ x }} className="flex w-max gap-3 px-6 py-3 will-change-transform">
            {INTERESTS.map((interest, i) => (
              <Frame key={interest.name} interest={interest} i={i} />
            ))}
            {/* End slate. */}
            <div className="flex aspect-[4/3] w-[min(420px,70vw)] shrink-0 flex-col items-center justify-center rounded-[6px] border border-dashed border-foreground/15 text-center">
              <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-faint">End of roll</span>
              <span className="mt-3 text-2xl font-medium text-foreground/70">That&rsquo;s a wrap.</span>
            </div>
          </motion.div>
          <Sprockets />
        </div>
      </div>
    </div>
  );
};

const OffTheClock = () => (
  <Section id="off-the-clock" className="py-10 sm:py-12 md:py-14 xl:py-16">
    <Container className="w-full">
      <SectionHeader
        chapter="off-the-clock"
        command="sudo systemctl stop training.service"
        title="Behind the scenes"
      >
        A training run takes hours, and nobody improves it by watching the
        loss curve. This is where the rest of the time goes, one frame at a time.
      </SectionHeader>
    </Container>
    <Strip />
  </Section>
);

export default OffTheClock;
