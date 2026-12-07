import { useState } from 'react'
import { ArrowRight, CaretDown, Check, Lock, Pulse, TrendUp } from '@phosphor-icons/react'
import { detectLang, dicts, storeLang, type Lang } from './i18n'
import { CookieBanner, LangToggle, LegalDialog, Reveal, SiteForm, useDirLang } from './lib/ui'

const SLUG = 'sylva-crm-sales'
const BRAND = 'SYLVA'

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const [menu, setMenu] = useState(false)
  const [legal, setLegal] = useState<'privacy' | 'terms' | null>(null)
  const [tab, setTab] = useState(0)
  const [faq, setFaq] = useState<number>(0)
  useDirLang(lang)
  const t = dicts[lang]

  const toggleLang = () => {
    const next: Lang = lang === 'en' ? 'ar' : 'en'
    setLang(next)
    storeLang(next)
  }

  const anchors = ['#product', '#metrics', '#pricing']
  const active = t.tabs.items[tab] ?? t.tabs.items[0]

  return (
    <div className="d4">
      <a className="skip" href="#top">
        {t.nav.skip}
      </a>

      <header className="d4-nav">
        <div className="wrap d4-nav-inner">
          <a className="d4-brand" href="#top">
            <span className="d4-mark" aria-hidden="true">
              <Pulse size={15} weight="bold" />
            </span>
            <span>{BRAND}</span>
          </a>
          <nav className="d4-links" aria-label={BRAND}>
            {t.nav.links.map((label, index) => (
              <a key={label} href={anchors[index]}>
                {label}
              </a>
            ))}
          </nav>
          <div className="d4-actions">
            <LangToggle lang={lang} label={t.nav.lang} onToggle={toggleLang} />
            <a className="btn btn-sm d4-cta" href="#cta">
              {t.nav.cta}
            </a>
            <button
              type="button"
              className="d4-burger"
              aria-label={menu ? t.nav.close : t.nav.menu}
              onClick={() => setMenu(!menu)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
        {menu ? (
          <div className="d4-mobile">
            {t.nav.links.map((label, index) => (
              <a key={label} href={anchors[index]} onClick={() => setMenu(false)}>
                {label}
              </a>
            ))}
            <a href="#cta" className="btn btn-sm" onClick={() => setMenu(false)}>
              {t.nav.cta}
            </a>
          </div>
        ) : null}
      </header>

      <main id="top">
        <section className="d4-hero">
          <div className="wrap d4-hero-inner">
            <Reveal className="d4-hero-copy">
              <span className="eyebrow">{t.hero.eyebrow}</span>
              <h1 className="display d4-title">{t.hero.title}</h1>
              <p className="lede">{t.hero.subtitle}</p>
              <div className="d4-hero-actions">
                <a className="btn" href="#cta">
                  {t.hero.cta} <ArrowRight size={15} weight="bold" />
                </a>
                <a className="btn btn-ghost" href="#product">
                  {t.hero.secondary}
                </a>
              </div>
              <p className="small d4-note">{t.hero.note}</p>
            </Reveal>

            <Reveal delay={90} className="d4-panel-wrap">
              <div className="d4-panel">
                <div className="d4-panel-head">
                  <span className="d4-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span>{t.hero.panel.title}</span>
                </div>
                <div className="d4-panel-kpis">
                  {t.hero.panel.kpis.map((kpi) => (
                    <div key={kpi.label} className="d4-mini">
                      <span>{kpi.label}</span>
                      <strong>{kpi.value}</strong>
                      <em>
                        <TrendUp size={11} weight="bold" /> {kpi.delta}
                      </em>
                    </div>
                  ))}
                </div>
                <div className="d4-chart">
                  <p className="d4-panel-label">{t.hero.panel.chartTitle}</p>
                  <div className="d4-bars" aria-hidden="true">
                    {t.hero.panel.bars.map((value, index) => (
                      <span key={index} style={{ height: `${value}%` }} />
                    ))}
                  </div>
                </div>
                <div className="d4-table">
                  <div className="d4-row d4-row-head">
                    <span>{t.hero.panel.colName}</span>
                    <span>{t.hero.panel.colOwner}</span>
                    <span>{t.hero.panel.colStatus}</span>
                    <span>{t.hero.panel.colValue}</span>
                  </div>
                  {t.hero.panel.rows.map((row) => (
                    <div key={row.name} className="d4-row">
                      <span>{row.name}</span>
                      <span className="d4-muted">{row.owner}</span>
                      <span>
                        <i className={`d4-chip d4-chip-${row.tone}`}>{row.status}</i>
                      </span>
                      <span className="d4-num">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="metrics" className="d4-metrics">
          <div className="wrap d4-metrics-inner">
            {t.kpis.items.map((item, index) => (
              <Reveal key={item.label} delay={index * 50} className="d4-kpi">
                <strong>{item.value}</strong>
                <span>{item.label}</span>
                <em>{item.delta}</em>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="product" className="d4-tabs">
          <div className="wrap d4-tabs-inner">
            <Reveal className="d4-tabs-copy">
              <span className="eyebrow">{t.tabs.eyebrow}</span>
              <h2 className="h2">{t.tabs.title}</h2>
              <div className="d4-tablist" role="tablist" aria-label={t.tabs.title}>
                {t.tabs.items.map((item, index) => (
                  <button
                    key={item.label}
                    type="button"
                    role="tab"
                    aria-selected={tab === index}
                    className={tab === index ? 'is-on' : ''}
                    onClick={() => setTab(index)}
                  >
                    <span className="d4-tab-index">0{index + 1}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </Reveal>
            <Reveal delay={80} className="d4-tabpanel" key={active.label}>
              <h3>{active.title}</h3>
              <p className="small">{active.body}</p>
              <ul className="d4-checks">
                {active.bullets.map((item) => (
                  <li key={item}>
                    <Check size={14} weight="bold" /> {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        <section className="d4-features">
          <div className="wrap">
            <Reveal className="d4-section-head">
              <span className="eyebrow">{t.features.eyebrow}</span>
              <h2 className="h2">{t.features.title}</h2>
              <p className="lede">{t.features.intro}</p>
            </Reveal>
            <div className="d4-grid6">
              {t.features.items.map((item, index) => (
                <Reveal key={item.title} delay={index * 40} className="d4-feat">
                  <span className="d4-feat-n">{String(index + 1).padStart(2, '0')}</span>
                  <h3>{item.title}</h3>
                  <p className="small">{item.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="d4-story">
          <div className="wrap d4-story-inner">
            <Reveal className="d4-story-photo">
              <img src="/photos/story.jpg" alt={t.story.photoAlt} loading="lazy" />
              <p className="small d4-cap">{t.story.caption}</p>
            </Reveal>
            <Reveal delay={60}>
              <span className="eyebrow">{t.story.eyebrow}</span>
              <h2 className="h2">{t.story.title}</h2>
              <p className="lede">{t.story.body}</p>
              <ul className="d4-checks">
                {t.story.bullets.map((item) => (
                  <li key={item}>
                    <Lock size={14} weight="bold" /> {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        <section className="d4-integrations">
          <div className="wrap">
            <Reveal>
              <p className="d4-int-title">{t.integrations.title}</p>
              <div className="d4-chips">
                {t.integrations.items.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        <section className="d4-proof">
          <img src="/photos/band.jpg" alt="" aria-hidden="true" loading="lazy" />
          <div className="wrap d4-proof-inner">
            <Reveal>
              <p className="d4-quote">“{t.proof.quote}”</p>
              <div className="d4-attrib">
                <img src="/photos/av1.jpg" alt="" />
                <span>
                  <strong>{t.proof.attribution}</strong>
                  <em>{t.proof.role}</em>
                </span>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="pricing" className="d4-plans">
          <div className="wrap">
            <Reveal className="d4-section-head">
              <span className="eyebrow">{t.plans.eyebrow}</span>
              <h2 className="h2">{t.plans.title}</h2>
              <p className="lede">{t.plans.intro}</p>
            </Reveal>
            <div className="d4-plan-grid">
              {t.plans.items.map((plan, index) => (
                <Reveal
                  key={plan.name}
                  delay={index * 60}
                  className={`d4-plan ${plan.featured ? 'is-featured' : ''}`}
                >
                  <div className="d4-plan-head">
                    <h3>{plan.name}</h3>
                    {plan.featured ? <span className="d4-badge">{t.plans.badge}</span> : null}
                  </div>
                  <p className="d4-price">
                    {plan.price}
                    <em>{plan.period}</em>
                  </p>
                  <p className="small">{plan.blurb}</p>
                  <ul className="d4-checks">
                    {plan.features.map((item) => (
                      <li key={item}>
                        <Check size={14} weight="bold" /> {item}
                      </li>
                    ))}
                  </ul>
                  <a className={`btn btn-sm ${plan.featured ? '' : 'btn-ghost'}`} href="#cta">
                    {plan.cta}
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="d4-faq">
          <div className="wrap d4-faq-inner">
            <Reveal>
              <span className="eyebrow">{t.faq.eyebrow}</span>
              <h2 className="h2">{t.faq.title}</h2>
            </Reveal>
            <div className="d4-qa">
              {t.faq.items.map((item, index) => (
                <div key={item.q} className={`d4-qa-item ${faq === index ? 'is-open' : ''}`}>
                  <button type="button" onClick={() => setFaq(faq === index ? -1 : index)} aria-expanded={faq === index}>
                    <span>{item.q}</span>
                    <CaretDown size={15} weight="bold" />
                  </button>
                  {faq === index ? <p>{item.a}</p> : null}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="cta" className="d4-cta-band">
          <div className="wrap d4-cta-inner">
            <Reveal>
              <span className="eyebrow">{t.cta.eyebrow}</span>
              <h2 className="h2">{t.cta.title}</h2>
              <p className="lede">{t.cta.body}</p>
              <ul className="d4-checks">
                {t.cta.bullets.map((item) => (
                  <li key={item}>
                    <Check size={14} weight="bold" /> {item}
                  </li>
                ))}
              </ul>
              <p className="small">{t.cta.note}</p>
            </Reveal>
            <Reveal delay={70} className="d4-form-card">
              <SiteForm labels={t.form} layout="stacked" />
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="d4-footer">
        <div className="wrap d4-footer-inner">
          <div className="d4-footer-brand">
            <a className="d4-brand" href="#top">
              <span className="d4-mark" aria-hidden="true">
                <Pulse size={15} weight="bold" />
              </span>
              <span>{BRAND}</span>
            </a>
            <p className="small">{t.footer.blurb}</p>
          </div>
          {t.footer.columns.map((column) => (
            <div key={column.title} className="d4-footer-col">
              <h4>{column.title}</h4>
              {column.links.map((link) => (
                <a key={link} href="#top" className="small">
                  {link}
                </a>
              ))}
            </div>
          ))}
        </div>
        <div className="wrap d4-footer-base">
          <p className="small">{t.footer.copyright}</p>
          <div className="d4-legal">
            <button type="button" className="link-btn" onClick={() => setLegal('privacy')}>
              {t.footer.privacy}
            </button>
            <button type="button" className="link-btn" onClick={() => setLegal('terms')}>
              {t.footer.terms}
            </button>
            <a className="link-btn" href="#top">
              {t.footer.top}
            </a>
          </div>
        </div>
      </footer>

      <CookieBanner
        slug={SLUG}
        text={t.footer.cookieText}
        accept={t.footer.cookieAccept}
        decline={t.footer.cookieDecline}
        privacyLabel={t.footer.privacy}
        onPrivacy={() => setLegal('privacy')}
      />
      <LegalDialog
        open={legal !== null}
        title={legal === 'terms' ? t.footer.terms : t.footer.privacy}
        body={legal === 'terms' ? t.footer.termsBody : t.footer.privacyBody}
        closeLabel={t.footer.legalClose}
        onClose={() => setLegal(null)}
      />
    </div>
  )
}
