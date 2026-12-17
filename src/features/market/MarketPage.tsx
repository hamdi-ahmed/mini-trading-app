import { ArrowUpRight, Bot, Globe2, Landmark, Wallet } from 'lucide-react'
import { useLanguage } from '../../locales/LanguageContext'

export function MarketPage() {
  const { t } = useLanguage()
  const sections = [
    { title: t('saudiMarket'), description: t('saudiDescription'), icon: Landmark },
    { title: t('internationalMarket'), description: t('internationalDescription'), icon: Globe2 },
    { title: t('mutualFunds'), description: t('fundsDescription'), icon: Wallet },
    { title: t('tradingBots'), description: t('botsDescription'), icon: Bot },
  ]

  return (
    <div className="page-content">
      <header>
        <p className="eyebrow">{t('marketOverview')}</p>
        <h1 className="page-title">{t('exploreMarkets')}</h1>
        <p className="page-description">{t('marketDescription')}</p>
      </header>

      <section aria-labelledby="market-sections-title" className="mt-8">
        <div className="section-heading">
          <div>
            <h2 id="market-sections-title">{t('marketSections')}</h2>
            <p>{t('sectionsComingSoon')}</p>
          </div>
          <span className="preview-badge">{t('comingSoon')}</span>
        </div>
        <div className="market-grid">
          {sections.map(({ title, description, icon: Icon }) => (
            <article className="market-card" key={title}>
              <div className="card-top">
                <span className="card-icon"><Icon aria-hidden="true" size={21} /></span>
                <ArrowUpRight aria-hidden="true" className="card-arrow" size={18} />
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="market-data-title" className="notice-card">
        <div className="notice-icon"><Globe2 aria-hidden="true" size={20} /></div>
        <div>
          <h2 id="market-data-title">{t('dataNotConnected')}</h2>
          <p>{t('dataComingSoon')}</p>
        </div>
      </section>
    </div>
  )
}
