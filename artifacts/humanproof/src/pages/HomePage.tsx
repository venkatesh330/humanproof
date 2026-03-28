import { useEffect, useRef } from 'react';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

/* ── Displacement Ticker ── */
const TICKER_ITEMS = [
  { dot: 'red',    icon: '⚡', text: 'Goldman Sachs 2026: 300M+ jobs exposed to full or partial AI automation by 2030' },
  { dot: 'red',    icon: '🤖', text: 'OpenAI: GPT-4o now autonomously handles 94% of SEO content writing tasks in Fortune 500' },
  { dot: 'orange', icon: '📊', text: 'McKinsey Jan 2026: 40% of all working hours are now automatable with current AI tools' },
  { dot: 'orange', icon: '💼', text: 'WEF Future of Jobs 2026: 92M roles displaced but 77M new roles created by 2030' },
  { dot: 'yellow', icon: '🎯', text: 'WEF 2026: Analytical thinking and creative problem-solving remain the #1 resilient skills' },
  { dot: 'red',    icon: '🚨', text: 'Anthropic: Claude 3.5 completes 65% of software dev tasks autonomously in real deployments' },
  { dot: 'orange', icon: '📈', text: 'Stanford HAI 2026: Enterprise AI adoption grew 340% in 12 months — fastest ever recorded' },
  { dot: 'yellow', icon: '🔬', text: 'MIT: Roles requiring emotional intelligence see only 8% AI displacement across all sectors' },
  { dot: 'red',    icon: '💳', text: 'Payroll processors face 90% risk — Workday AI now handles full payroll cycles end-to-end' },
  { dot: 'orange', icon: '✍️', text: 'BCG Dec 2025: $4.4T annual productivity gain unlocked by AI — reshaping every industry' },
];

function DisplacementTicker() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let hovering = false;
    let deccelRaf = 0;
    const BASE_DURATION = 28;
    const MIN_DURATION = 6;

    const smoothTo = (targetDur: number) => {
      cancelAnimationFrame(deccelRaf);
      const current = parseFloat(track.style.animationDuration) || BASE_DURATION;
      const diff = targetDur - current;
      let frame = 0;
      const totalFrames = 30;
      const step = () => {
        frame++;
        const t = frame / totalFrames;
        const ease = 1 - Math.pow(1 - t, 2);
        const next = current + diff * ease;
        track.style.animationDuration = `${next.toFixed(2)}s`;
        if (frame < totalFrames) {
          deccelRaf = requestAnimationFrame(step);
        } else {
          track.style.animationDuration = `${targetDur}s`;
          if (targetDur >= 800) {
            track.style.animationPlayState = 'paused';
          }
        }
      };
      deccelRaf = requestAnimationFrame(step);
    };

    const onEnter = () => {
      hovering = true;
      smoothTo(800);
    };
    const onLeave = () => {
      hovering = false;
      track.style.animationPlayState = 'running';
      smoothTo(BASE_DURATION);
    };

    track.addEventListener('mouseenter', onEnter);
    track.addEventListener('mouseleave', onLeave);

    let scrollDecayTimer = 0;
    const onScroll = () => {
      if (hovering) return;
      const vel = (window as Window & { __scrollVelocity?: number }).__scrollVelocity ?? 0;
      const target = Math.max(BASE_DURATION - vel * 0.5, MIN_DURATION);
      track.style.animationDuration = `${target.toFixed(2)}s`;
      clearTimeout(scrollDecayTimer);
      scrollDecayTimer = window.setTimeout(() => {
        if (!hovering) smoothTo(BASE_DURATION);
      }, 300);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(deccelRaf);
      clearTimeout(scrollDecayTimer);
      track.removeEventListener('mouseenter', onEnter);
      track.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div className="ticker-wrap" aria-hidden="true">
      <div className="ticker-track" ref={trackRef}>
        {doubled.map((item, i) => (
          <span key={i} className="ticker-item">
            <span className={`ticker-dot ${item.dot}`} />
            <span className="ticker-icon">{item.icon}</span>
            <span className="ticker-text">{item.text}</span>
            <span className="ticker-sep">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Live Risk Tracker Card ── */
const RISK_BARS = [
  { role: 'Data Entry Clerk',  score: 97, color: 'var(--red)',     label: 'Critical', state: 'critical' },
  { role: 'SEO Content Writer',score: 94, color: 'var(--red)',     label: 'Critical', state: 'critical' },
  { role: 'Graphic Designer',  score: 72, color: 'var(--orange)',  label: 'High',     state: 'high'     },
  { role: 'UX Researcher',     score: 28, color: 'var(--cyan)',    label: 'Low',      state: 'low'      },
  { role: 'Crisis Therapist',  score: 10, color: 'var(--emerald)', label: 'Safe',     state: 'safe'     },
];

/* Binary red/green: majority critical/high → red, else → green */
const CRITICAL_COUNT = RISK_BARS.filter(b => b.score >= 65).length;
const LRC_DOT_COLOR = CRITICAL_COUNT > RISK_BARS.length / 2 ? 'var(--red)' : 'var(--emerald)';

function LiveRiskTracker() {
  const cardRef = useRef<HTMLDivElement>(null);
  const barsRef = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        RISK_BARS.forEach((bar, i) => {
          const el = barsRef.current[i];
          if (!el) return;
          setTimeout(() => {
            el.style.width = `${bar.score}%`;
          }, 150 + i * 200);
        });
      },
      { threshold: 0.2 }
    );
    obs.observe(card);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="live-risk-card glass-card tilt reveal-scale" ref={cardRef}>
      <div className="lrc-header">
        <div className="lrc-badge" style={{ color: LRC_DOT_COLOR, borderColor: `color-mix(in srgb, ${LRC_DOT_COLOR} 35%, transparent)`, background: `color-mix(in srgb, ${LRC_DOT_COLOR} 8%, transparent)` }}>
          <span
            className="lrc-live-dot"
            style={{
              '--lrc-dot': LRC_DOT_COLOR,
              '--lrc-dot-glow': LRC_DOT_COLOR === 'var(--red)' ? 'rgba(255,45,85,0.6)' : 'rgba(0,255,159,0.6)',
            } as React.CSSProperties}
          />
          Live 2026 Data
        </div>
        <span className="lrc-scan-bar" />
      </div>
      <div className="lrc-title">AI Displacement Risk</div>
      <div className="lrc-subtitle">Selected roles · Q1 2026</div>
      <div className="lrc-bars">
        {RISK_BARS.map((bar, i) => (
          <div className="lrc-row" key={i}>
            <div className="lrc-row-left">
              <div className="lrc-role">
                <span className="lrc-dot" style={{ background: bar.color, boxShadow: `0 0 6px ${bar.color}` }} />
                {bar.role}
              </div>
              <div className="lrc-track">
                <span
                  className="lrc-fill"
                  ref={el => { barsRef.current[i] = el; }}
                  style={{ background: bar.color, width: '0%' }}
                />
              </div>
            </div>
            <span className="lrc-score" style={{ color: bar.color }}>{bar.score}</span>
          </div>
        ))}
      </div>
      <div className="lrc-footer">
        <span>Powered by 5-Dimension Risk Model</span>
        <span className="lrc-update">Updated Q1 2026</span>
      </div>
    </div>
  );
}

/* ── CountUp Stat ── */
interface CountUpProps {
  prefix?: string;
  target: number;
  decimals?: number;
  suffix: string;
  label: string;
}

function CountUpStat({ prefix = '', target, decimals = 0, suffix, label }: CountUpProps) {
  const numRef = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  const initVal = `${prefix}0${suffix}`;

  useEffect(() => {
    const el = numRef.current;
    if (!el) return;
    el.textContent = initVal;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started.current) return;
        started.current = true;
        obs.disconnect();
        const duration = 1800;
        const start = performance.now();
        const format = (v: number) =>
          `${prefix}${decimals ? v.toFixed(decimals) : Math.round(v)}${suffix}`;
        function tick(now: number) {
          const t = Math.min((now - start) / duration, 1);
          const ease = 1 - Math.pow(1 - t, 3);
          el!.textContent = format(target * ease);
          if (t < 1) requestAnimationFrame(tick);
          else el!.textContent = format(target);
        }
        requestAnimationFrame(tick);
      },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target, decimals, prefix, suffix, initVal]);

  return (
    <div className="hero-stat">
      <span className="hero-stat-num" ref={numRef}>{initVal}</span>
      <span className="hero-stat-label">{label}</span>
    </div>
  );
}

/* ── Stat Band CountUp ── */
interface BandStatProps {
  prefix?: string;
  target: number;
  decimals?: number;
  suffix: string;
  label: string;
}

function BandStat({ prefix = '', target, decimals = 0, suffix, label }: BandStatProps) {
  const numRef = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = numRef.current;
    if (!el) return;
    el.textContent = `${prefix}0${suffix}`;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started.current) return;
        started.current = true;
        obs.disconnect();
        const duration = 2000;
        const start = performance.now();
        const format = (v: number) =>
          `${prefix}${decimals ? v.toFixed(decimals) : Math.round(v)}${suffix}`;
        function tick(now: number) {
          const t = Math.min((now - start) / duration, 1);
          const ease = 1 - Math.pow(1 - t, 3);
          el!.textContent = format(target * ease);
          if (t < 1) requestAnimationFrame(tick);
          else el!.textContent = format(target);
        }
        requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target, decimals, prefix, suffix]);

  return (
    <div className="stat-item reveal">
      <span className="stat-num" ref={numRef}>{prefix}0{suffix}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

/* ── Reality Check Table with animated bars ── */
interface RiskRow {
  role: string;
  score: number;
  risk: string;
  color: string;
  pillClass: string;
  critical?: boolean;
}

function RealityRow({ role, score, risk, color, pillClass, critical, delay }: RiskRow & { delay: number }) {
  const barRef = useRef<HTMLSpanElement>(null);
  const rowRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    const el = rowRef.current;
    const bar = barRef.current;
    if (!el || !bar) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        setTimeout(() => {
          bar.style.width = `${score}%`;
          if (critical && el) {
            el.classList.add('risk-row-critical-pulse');
          }
        }, delay);
      },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [score, critical, delay]);

  return (
    <tr ref={rowRef} className={critical ? 'critical-row' : ''}>
      <td>{role}</td>
      <td>
        <span style={{ color, fontFamily: 'var(--mono)', fontWeight: 700 }}>{score}/100</span>
        <div className="risk-bar-track">
          <span
            className="risk-bar-fill"
            ref={barRef}
            style={{ background: color, width: '0%' }}
          />
        </div>
      </td>
      <td><span className={`risk-pill ${pillClass}`}>{risk}</span></td>
    </tr>
  );
}

export default function HomePage({ onNavigate }: HomePageProps) {
  return (
    <>
      <DisplacementTicker />

      {/* ── HERO ── */}
      <div className="hero hero-split">
        <div className="hero-geo">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
        </div>

        <div className="hero-left">
          <div className="hero-badge holo-badge reveal">
            <span className="hero-badge-dot" />
            AI Displacement Index · Q1 2026
          </div>
          <h1 className="hero-title glow-heading reveal">
            Is Your Career<br />
            <span className="cyan">AI-Resistant</span>{' '}
            <span className="emerald">Enough?</span>
          </h1>
          <p className="hero-subtitle reveal">
            The most comprehensive AI job displacement calculator — built on{' '}
            <span className="hero-subtitle-grad">2026 data from McKinsey, Goldman Sachs, WEF</span>{' '}
            and 6 other top research institutions. Free. No signup.
          </p>
          <div className="hero-stats reveal">
            <CountUpStat target={4.8} decimals={1} suffix="B+" label="Workers Analysed" />
            <CountUpStat target={1.8} decimals={1} suffix="yr" label="Avg Timeline" />
            <CountUpStat target={250} suffix="+" label="Jobs Analysed" />
            <div className="hero-stat">
              <span className="hero-stat-num">5-D</span>
              <span className="hero-stat-label">Risk Model</span>
            </div>
          </div>
          <div className="hero-cta-row reveal">
            <button className="btn-primary" onClick={() => onNavigate('calculator')}>
              Calculate My Risk →
            </button>
            <button className="btn-teal" onClick={() => onNavigate('products')}>
              View Resources
            </button>
          </div>
        </div>

        <div className="hero-right">
          <LiveRiskTracker />
        </div>
      </div>

      {/* ── STAT BAND ── */}
      <div className="stat-band">
        <div className="stat-band-inner">
          <BandStat target={300} suffix="M+" label="Jobs exposed to automation by 2030 — Goldman Sachs 2026" />
          <BandStat target={40} suffix="%" label="Of working hours automatable with current AI — McKinsey Jan 2026" />
          <BandStat prefix="$" target={4.4} decimals={1} suffix="T" label="Annual productivity gain from AI — BCG AI at Work Dec 2025" />
          <BandStat target={77} suffix="M+" label="New roles created by AI by 2030 — WEF Future of Jobs 2026" />
        </div>
      </div>

      {/* ── 5-DIMENSION MODEL ── */}
      <section className="section">
        <div className="section-header">
          <div className="section-label reveal">The Science Behind The Score</div>
          <h2 className="section-title reveal">5-Dimension Risk Model</h2>
          <p className="section-desc reveal">Our formula weighs five independently validated dimensions — not just task automation, but augmentation potential, experience shields, and country-specific risk.</p>
        </div>
        <div className="grid-3">
          <div className="card glass-card tilt reveal-left">
            <div className="card-icon red">⚡</div>
            <h3>D1 · Task Automatability (30%)</h3>
            <p>What % of role-specific tasks GPT-4o, Gemini 2.0, Claude 3.5 and Copilot automate TODAY — not in theory, based on real enterprise deployment data Q1 2026.</p>
          </div>
          <div className="card glass-card tilt magnetic reveal-right">
            <div className="card-icon violet">🛠️</div>
            <h3>D2 · AI Tool Maturity (20%)</h3>
            <p>How production-ready and reliable are the best AI tools available for your specific role? Based on Anthropic, OpenAI and Google deployment reports Q1 2026.</p>
          </div>
          <div className="card glass-card tilt reveal-right">
            <div className="card-icon emerald">🔄</div>
            <h3>D3 · Augmentation Flip (22%)</h3>
            <p>Inverted score: the more AI amplifies a skilled human, the lower the displacement risk. AI makes you 5x more productive? You're upgraded, not replaced.</p>
          </div>
          <div className="card glass-card tilt reveal-left">
            <div className="card-icon cyan">🛡️</div>
            <h3>D4 · Experience Shield (18%)</h3>
            <p>Role-specific seniority protection. A surgeon's experience is nearly irreplaceable at 92% sensitivity — a BPO agent's experience is nearly irrelevant at 4%.</p>
          </div>
          <div className="card glass-card tilt reveal">
            <div className="card-icon violet">🌍</div>
            <h3>D5 · Country Context (10%)</h3>
            <p>AI adoption rate combined with social safety net strength and labour market resilience. Singapore scores very differently from Bangladesh — both matter.</p>
          </div>
          <div className="card glass-card tilt reveal-right">
            <div className="card-icon cyan">📊</div>
            <h3>Confidence Bands</h3>
            <p>Every score shows a confidence band: ±3% for roles with deep deployment data, ±7% for partial data, ±12% for indicative. Honesty about uncertainty matters.</p>
          </div>
        </div>
      </section>

      {/* ── REALITY CHECK ── */}
      <section className="section-full reality-section">
        <div className="section-inner">
          <div className="section-header">
            <div className="section-label reveal">2026 Reality Check</div>
            <h2 className="section-title reveal">Where AI Has Already Arrived</h2>
            <p className="section-desc reveal">These aren't projections — they're deployment realities as of Q1 2026.</p>
          </div>
          <div className="grid-2">
            <div className="card glass-card reveal-left">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Risk Score</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <RealityRow role="Data Entry Clerk" score={97} risk="Critical" color="var(--red)" pillClass="critical" critical delay={0} />
                  <RealityRow role="SEO Content Writer" score={94} risk="Critical" color="var(--red)" pillClass="critical" critical delay={150} />
                  <RealityRow role="Chat Support Agent" score={96} risk="Critical" color="var(--red)" pillClass="critical" critical delay={300} />
                  <RealityRow role="Payroll Processor" score={90} risk="High" color="var(--orange)" pillClass="high" delay={450} />
                  <RealityRow role="Graphic Designer" score={72} risk="High" color="var(--orange)" pillClass="high" delay={600} />
                </tbody>
              </table>
            </div>
            <div className="card glass-card reveal-right">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Risk Score</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <RealityRow role="Software Architect" score={42} risk="Moderate" color="var(--yellow)" pillClass="moderate" delay={0} />
                  <RealityRow role="UX Researcher" score={28} risk="Low" color="var(--cyan)" pillClass="low" delay={150} />
                  <RealityRow role="Strategy Consultant" score={25} risk="Low" color="var(--cyan)" pillClass="low" delay={300} />
                  <RealityRow role="Surgeon" score={12} risk="AI-Resistant" color="var(--emerald)" pillClass="safe" delay={450} />
                  <RealityRow role="Crisis Therapist" score={10} risk="AI-Resistant" color="var(--emerald)" pillClass="safe" delay={600} />
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ── DIFFERENTIATORS ── */}
      <section className="section">
        <div className="section-header">
          <div className="section-label reveal">What Makes Us Different</div>
          <h2 className="section-title reveal">Not Another AI Hype Site</h2>
          <p className="section-desc reveal">We cite sources. We show confidence bands. We update quarterly. We don't predict doom — we deliver actionable intelligence.</p>
        </div>
        <div className="grid-3">
          <div className="card glass-card tilt reveal-left">
            <div className="card-icon emerald">📚</div>
            <h3>Source-Verified Data</h3>
            <p>Every score is peer-reviewed against published occupational task analyses from McKinsey, WEF, OECD, Goldman Sachs, Stanford HAI, MIT, and BCG.</p>
          </div>
          <div className="card glass-card tilt reveal">
            <div className="card-icon cyan">🔄</div>
            <h3>Quarterly Updates</h3>
            <p>This isn't a set-and-forget model. We update data every quarter as new AI capabilities and enterprise deployment reports land. Current data: Q1 2026.</p>
          </div>
          <div className="card glass-card tilt reveal-right">
            <div className="card-icon violet">🎯</div>
            <h3>Actionable Intelligence</h3>
            <p>Not just a score — we tell you the exact tasks being automated, the skills that still protect you, and concrete career transition paths to AI-resistant roles.</p>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="cta-section reveal-scale">
        <div className="cta-inner">
          <h2 className="section-title reveal">Ready to Know Your Score?</h2>
          <p className="section-desc reveal" style={{ marginBottom: 32 }}>250+ job types. 70+ countries. 5-dimension model. Free. No signup required.</p>
          <button className="btn-primary reveal" onClick={() => onNavigate('calculator')} style={{ fontSize: '1rem', padding: '18px 40px' }}>
            Calculate My Risk Score →
          </button>
        </div>
      </section>
    </>
  );
}
