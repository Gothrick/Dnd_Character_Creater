// Public marketing page — adapted from design/maquette/html/sheet-happens.html
// (#page-landing). Both CTAs point at the dashboard: signed-in visitors
// land there directly, everyone else gets bounced to /login first by
// <ProtectedRoute>.
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Emblem from '../components/layout/Emblem';

/**
 * Public home page (/) presenting the app, with links to the dashboard and the sample characters.
 *
 * @returns {JSX.Element} The landing page.
 */
export default function LandingPage() {
  const { t } = useLanguage();

  return (
    <div className="landing-page">
      <section className="hero-banner">
        <div className="hero-inner">
          <Emblem size={120} className="hero-emblem" />
          <span className="eyebrow hero-eyebrow">{t('landing.hero.eyebrow')}</span>
          <h1>
            <span className="hero-wordmark">Sheet Happens.</span>
            <span className="hero-kicker">
              {t('landing.hero.titleLine1')} {t('landing.hero.titleLine2')}
            </span>
          </h1>
          <span className="rule-engraved hero-rule" aria-hidden="true" />
          <p className="hero-sub">{t('landing.hero.subtitle')}</p>
          <div className="hero-cta">
            <Link to="/dashboard" className="btn btn-primary">
              {t('landing.hero.ctaPrimary')}
            </Link>
            <Link to="/preview-characters" className="btn btn-ghost">
              {t('landing.hero.ctaSecondary')}
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <span className="eyebrow">{t('landing.features.eyebrow')}</span>
          <h2>{t('landing.features.heading')}</h2>
          <p>{t('landing.features.description')}</p>
        </div>
        <div className="feature-grid">
          <div className="card feature-card">
            <span className="feature-mark" aria-hidden="true" />
            <h3>{t('landing.features.guided.title')}</h3>
            <p>{t('landing.features.guided.description')}</p>
          </div>
          <div className="card feature-card">
            <span className="feature-mark" aria-hidden="true" />
            <h3>{t('landing.features.automatic.title')}</h3>
            <p>{t('landing.features.automatic.description')}</p>
          </div>
          <div className="card feature-card">
            <span className="feature-mark" aria-hidden="true" />
            <h3>{t('landing.features.levelUp.title')}</h3>
            <p>{t('landing.features.levelUp.description')}</p>
          </div>
          <div className="card feature-card">
            <span className="feature-mark" aria-hidden="true" />
            <h3>{t('landing.features.anywhere.title')}</h3>
            <p>{t('landing.features.anywhere.description')}</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="preview-split">
          <div className="copy">
            <span className="eyebrow">{t('landing.preview.eyebrow')}</span>
            <h2>{t('landing.preview.heading')}</h2>
            <p>{t('landing.preview.description')}</p>
            <ul>
              <li>{t('landing.preview.bullet1')}</li>
              <li>{t('landing.preview.bullet2')}</li>
              <li>{t('landing.preview.bullet3')}</li>
            </ul>
          </div>

          <div className="sheet-doc">
            <div className="sheet-doc-frame">
              <div className="sheet-id-row">
                <div className="sheet-portrait-seal">KD</div>
                <div className="sheet-id-text">
                  <span className="banner banner-gold">Kaelith Duskwhisper</span>
                  <div className="sheet-id-meta">Half-Elf Rogue &nbsp;&middot;&nbsp; Level 4</div>
                </div>
              </div>
              <div className="ring-row">
                <div className="ability-ring">
                  <div className="abbr">STR</div>
                  <div className="score">10</div>
                  <div className="mod">+0</div>
                </div>
                <div className="ability-ring">
                  <div className="abbr">DEX</div>
                  <div className="score">17</div>
                  <div className="mod">+3</div>
                </div>
                <div className="ability-ring">
                  <div className="abbr">CON</div>
                  <div className="score">13</div>
                  <div className="mod">+1</div>
                </div>
                <div className="ability-ring">
                  <div className="abbr">INT</div>
                  <div className="score">12</div>
                  <div className="mod">+1</div>
                </div>
                <div className="ability-ring">
                  <div className="abbr">WIS</div>
                  <div className="score">11</div>
                  <div className="mod">+0</div>
                </div>
                <div className="ability-ring">
                  <div className="abbr">CHA</div>
                  <div className="score">15</div>
                  <div className="mod">+2</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="land-footer">
        <Emblem size={28} className="land-footer-mark" />
        <span>{t('landing.footer.tagline')}</span>
        <span>{t('landing.footer.courseCredit')}</span>
      </footer>
    </div>
  );
}
