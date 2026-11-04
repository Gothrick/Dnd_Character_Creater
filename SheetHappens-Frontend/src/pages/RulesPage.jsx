import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const ruleSections = [
  { id: 'the-game', key: 'theGame' },
  { id: 'the-d20', key: 'theD20' },
  { id: 'combat', key: 'combat' },
  { id: 'your-character', key: 'yourCharacter' },
  { id: 'leveling-up', key: 'levelingUp' },
];

/**
 * Public page (/rules) summarising the D&D basics, one section per topic, with a table of contents.
 *
 * @returns {JSX.Element} The rules page.
 */
export default function RulesPage() {
  const { t } = useLanguage();

  return (
    <div className="rules-page">
      <header className="rules-hero">
        <div>
          <span className="eyebrow">{t('rules.hero.eyebrow')}</span>
          <h1>{t('rules.hero.title')}</h1>
          <p>{t('rules.hero.description')}</p>
        </div>
        <div className="rules-hero-die" aria-hidden="true">
          <span>d</span>
          <strong>20</strong>
        </div>
      </header>

      <div className="rules-layout">
        <aside className="rules-toc" aria-label={t('rules.contents')}>
          <span className="rules-toc-title">{t('rules.contents')}</span>
          <nav>
            {ruleSections.map((section, index) => (
              <a href={`#${section.id}`} key={section.id}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                {t(`rules.sections.${section.key}.title`)}
              </a>
            ))}
          </nav>
        </aside>

        <main className="rules-content">
          <section className="rules-intro card">
            <span className="rules-section-kicker">{t('rules.intro.kicker')}</span>
            <h2>{t('rules.intro.title')}</h2>
            <p>{t('rules.intro.description')}</p>
            <div className="rules-pill-row">
              {t('rules.intro.pills').map((pill) => (
                <span className="rules-pill" key={pill}>
                  {pill}
                </span>
              ))}
            </div>
          </section>

          {ruleSections.map((section) => {
            const content = t(`rules.sections.${section.key}`);

            return (
              <section className="rules-section" id={section.id} key={section.id}>
                <div className="rules-section-heading">
                  <div>
                    <span className="rules-section-kicker">{content.kicker}</span>
                    <h2>{content.title}</h2>
                  </div>
                </div>
                <p className="rules-lead">{content.description}</p>

                <div className="rules-card-grid">
                  {content.cards.map((card) => (
                    <article className="card rules-card" key={card.title}>
                      <span className="rules-card-icon" aria-hidden="true">
                        {card.icon}
                      </span>
                      <h3>{card.title}</h3>
                      <p>{card.description}</p>
                    </article>
                  ))}
                </div>

                {content.steps && (
                  <ol className="rules-steps">
                    {content.steps.map((step, index) => (
                      <li key={step.title}>
                        <span>{index + 1}</span>
                        <div>
                          <h3>{step.title}</h3>
                          <p>{step.description}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            );
          })}

          <section className="rules-next card">
            <div>
              <span className="rules-section-kicker">{t('rules.next.kicker')}</span>
              <h2>{t('rules.next.title')}</h2>
              <p>{t('rules.next.description')}</p>
            </div>
            <div className="rules-next-actions">
              <Link to="/create" className="btn btn-primary">
                {t('rules.next.cta')}
              </Link>
              <a
                className="rules-source"
                href="https://www.dndbeyond.com/sources/dnd/free-rules"
                target="_blank"
                rel="noreferrer"
              >
                {t('rules.next.source')}
              </a>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
