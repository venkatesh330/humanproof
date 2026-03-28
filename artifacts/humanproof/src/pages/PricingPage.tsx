interface PricingPageProps {
  onNavigate: (page: string) => void;
}

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'Forever free',
    featured: false,
    badge: null,
    features: [
      'Full AI Displacement Calculator',
      '250+ job types, 70+ countries',
      '5-dimension risk score',
      'At-risk task breakdown',
      'AI-resistant skill insights',
      'Career pivot suggestions',
      '3 calculations per day',
    ],
    btnLabel: 'Start Free →',
    btnClass: '',
  },
  {
    name: 'Pro',
    price: '$19',
    period: 'per month, billed monthly',
    featured: true,
    badge: 'Most Popular',
    features: [
      'Unlimited calculator runs',
      'PDF report for every score',
      'All 12+ resources & guides',
      'All Notion templates',
      'Quarterly data update alerts',
      'Team assessment (up to 5)',
      'Priority email support',
      'API access (100 calls/mo)',
    ],
    btnLabel: 'Start Pro Trial →',
    btnClass: 'primary',
  },
  {
    name: 'Team',
    price: '$79',
    period: 'per month, billed monthly',
    featured: false,
    badge: null,
    features: [
      'Everything in Pro',
      'Unlimited team members',
      'Team risk dashboard',
      'Custom industry reports',
      'White-label reports',
      'Dedicated account manager',
      'Slack integration',
      'Unlimited API access',
    ],
    btnLabel: 'Contact Sales →',
    btnClass: '',
  },
];

const faqs = [
  {
    q: 'How accurate is the AI Displacement Index?',
    a: 'Scores are calibrated against 8 major research reports (McKinsey, Goldman Sachs, WEF, OECD, Stanford HAI, MIT, BCG, Anthropic). High-confidence roles have ±3% error bands; moderate-confidence ±7%. We update quarterly as new data emerges.'
  },
  {
    q: 'What does "AI-Resistant" mean exactly?',
    a: 'AI-Resistant doesn\'t mean "impossible to automate" — it means the combination of human judgment, relationship depth, physical presence, and contextual reasoning required makes displacement economically or technically impractical in the 2026–2030 window.'
  },
  {
    q: 'How often is the data updated?',
    a: 'We update the underlying data tables every quarter as major research reports are published. Pro subscribers receive alerts when scores for their industry change significantly. Current data: Q1 2026.'
  },
  {
    q: 'Can I use HumanProof for my team or HR function?',
    a: 'Yes. The Team plan gives you a full team risk dashboard, allowing HR leaders and managers to assess their workforce\'s AI exposure and plan upskilling investments accordingly.'
  },
  {
    q: 'Is the calculator really free?',
    a: 'Yes — 3 full calculations per day on the free tier, with complete score breakdowns, skill analysis, and career pivots. No credit card, no signup required.'
  },
];

export default function PricingPage({ onNavigate }: PricingPageProps) {
  return (
    <div style={{ paddingTop: 90, minHeight: '100vh' }}>
      <section className="section" style={{ paddingBottom: 60 }}>
        <div className="section-header">
          <div className="section-label reveal">Transparent Pricing</div>
          <h1 className="section-title reveal">Simple Plans for Every Professional</h1>
          <p className="section-desc reveal">
            Start free, upgrade when you need depth. No dark patterns, no hidden fees. Cancel anytime.
          </p>
        </div>
        <div className="pricing-grid">
          {plans.map(plan => (
            <div key={plan.name} className={`pricing-card tilt reveal${plan.featured ? ' featured' : ''}`}>
              {plan.badge && <div className="pricing-badge">{plan.badge}</div>}
              <div className="pricing-name">{plan.name}</div>
              <div className="pricing-price">{plan.price}<span>/mo</span></div>
              <div className="pricing-period">{plan.period}</div>
              <ul className="pricing-features">
                {plan.features.map((f, i) => (
                  <li key={i}>
                    <span className="pricing-check">✓</span>
                    <span style={{ color: 'var(--text)' }}>{f}</span>
                  </li>
                ))}
              </ul>
              <button
                className={`pricing-btn ${plan.btnClass}`}
                onClick={() => plan.name === 'Free' ? onNavigate('calculator') : undefined}
              >
                {plan.btnLabel}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section style={{ background: 'var(--bg2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '80px 40px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div className="section-header" style={{ marginBottom: 48 }}>
            <div className="section-label reveal">FAQ</div>
            <h2 className="section-title reveal">Frequently Asked Questions</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {faqs.map((faq, i) => (
              <div key={i} className="card reveal" style={{ padding: '20px 24px' }}>
                <h3 style={{ fontFamily: 'var(--heading)', fontSize: '0.98rem', marginBottom: 10, color: 'var(--cyan)' }}>{faq.q}</h3>
                <p style={{ color: 'var(--text2)', fontSize: '0.88rem', lineHeight: 1.7 }}>{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '80px 40px', textAlign: 'center' }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <h2 className="section-title reveal">Still Have Questions?</h2>
          <p style={{ color: 'var(--text2)', margin: '16px auto 32px', lineHeight: 1.7 }} className="reveal">
            Our team is happy to walk you through the methodology, discuss team plans, or answer any questions about your specific role.
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }} className="reveal">
            <button className="btn-teal">Contact Us</button>
            <button className="btn-primary" onClick={() => onNavigate('calculator')}>Try Calculator Free →</button>
          </div>
        </div>
      </section>
    </div>
  );
}
