import type { FC } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { AgencyFilm, type AgencyFilmProps } from '@/components/atelier/agency-film';
import { getLocalizedPath } from '@/lib/i18n/locale';

const ProcessVideo: FC<AgencyFilmProps> = (props) => {
  const { dictionary: t, lang } = props;
  return (
    <section aria-labelledby="process-video-title">
      <h2 id="process-video-title" className="home-heading">{t.title}</h2>
      <p className="mt-4 text-base text-[var(--at-ink-2)]">{t.description}</p>
      <AgencyFilm {...props} />
      <a href={getLocalizedPath(lang, '/portfolio')} data-testid="process-video-fallback" className="home-work-link mt-2 w-fit">
        {t.portfolioLink} <ArrowUpRight size={18} aria-hidden="true" />
      </a>
    </section>
  );
};

export default ProcessVideo;
