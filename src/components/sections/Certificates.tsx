import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import Section from '@/components/common/Section';
import Container from '@/components/common/Container';
import SectionHeader from '@/components/common/SectionHeader';
import Reveal from '@/components/common/Reveal';
import { PROFILE } from '@/data/profile';
import { LaurelBranch } from '@/components/film/Laurel';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const formatIssued = (issued?: { month?: number; year?: number }) => {
  if (!issued?.year) return '';
  const month = issued.month ? MONTHS[issued.month - 1] : undefined;
  return month ? `${month} ${issued.year}` : `${issued.year}`;
};

const Certificates = () => {
  const certificates = PROFILE.certifications;

  return (
    <Section id="certificates" className="py-10 sm:py-12 md:py-14 xl:py-16">
      <Container className="w-full">
        <SectionHeader chapter="certificates" command="gpg --verify credential.sig" title="Laurels">
          The festival circuit. Every credential links to its record, so none of
          these are just for the poster.
        </SectionHeader>

        {certificates.length === 0 ? (
          <div className="rounded-lg border border-border p-10">
            <p className="text-muted-foreground">No certificates to show yet.</p>
          </div>
        ) : (
          /* Each credential as a festival laurel: the issuer is the festival,
             the year sits in the wreath, the course is the film it honours. */
          <ul className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {certificates.map((cert, i) => {
              const Card = cert.url ? 'a' : 'div';
              return (
                <Reveal as="li" key={cert.credentialId ?? cert.name} delay={i * 0.08} amount={0.3} className="bg-background">
                  <Card
                    {...(cert.url ? { href: cert.url, target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="group relative flex h-full flex-col items-center px-6 py-10 text-center transition-colors duration-300 hover:bg-surface md:px-8 md:py-12"
                  >
                    <div className="flex items-center gap-2 transition-transform duration-500 ease-swift group-hover:scale-105">
                      <LaurelBranch grow className="h-24 w-12 md:h-28 md:w-14" />
                      <div className="flex w-36 flex-col items-center">
                        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-ember">Official selection</span>
                        <span className="mt-2 text-[13px] font-medium uppercase leading-snug tracking-[0.08em] text-foreground">
                          {cert.authority}
                        </span>
                        <span className="mt-2 font-mono text-[11px] tracking-[0.16em] text-muted-foreground">
                          {cert.issueDate?.year ?? ''}
                        </span>
                      </div>
                      <LaurelBranch grow flip className="h-24 w-12 md:h-28 md:w-14" />
                    </div>

                    <h3 className="mt-8 text-xl font-medium leading-snug tracking-[-0.02em] text-foreground md:text-2xl">
                      {cert.name}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">{formatIssued(cert.issueDate)}</p>
                    {cert.credentialId && (
                      // The ID is what makes the claim checkable, so it is
                      // printed rather than hidden behind the link.
                      <p className="mt-4 font-mono text-[11px] tracking-[0.08em] text-faint">
                        Credential {cert.credentialId}
                      </p>
                    )}
                    {cert.url && (
                      <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground transition-colors duration-300 group-hover:text-ember">
                        Verify
                        <ArrowUpRight size={14} strokeWidth={1.5} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    )}
                  </Card>
                </Reveal>
              );
            })}
          </ul>
        )}
      </Container>
    </Section>
  );
};

export default Certificates;
