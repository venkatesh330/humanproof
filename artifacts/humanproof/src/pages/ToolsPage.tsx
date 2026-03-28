import { useState, useEffect, useRef, useCallback } from 'react';
import CalculatorPage from './CalculatorPage';
import SkillRiskCalculator from '../components/SkillRiskCalculator';
import HumanIrreplacibilityIndex from '../components/HumanIrreplacibilityIndex';
import DisplacementForecast from '../components/DisplacementForecast';
import ShareableScoreCard from '../components/ShareableScoreCard';
import UpskillingRoadmap from '../components/UpskillingRoadmap';
import ScoreDriftTracker, { ScoreDriftBanner } from '../components/ScoreDriftTracker';
import HumanEdgeJournal from '../components/HumanEdgeJournal';
import DigestSignup from '../components/DigestSignup';
import { useHumanProof } from '../context/HumanProofContext';
import { getScoreDrift } from '../utils/scoreStorage';

type Tab = 'job-risk' | 'skill-risk' | 'human-index' | 'roadmap' | 'journal' | 'progress';

const tabs: { key: Tab; label: string; shortLabel: string }[] = [
  { key: 'job-risk', label: 'Job Risk Score', shortLabel: 'Job Risk' },
  { key: 'skill-risk', label: 'Skill Risk Score', shortLabel: 'Skills' },
  { key: 'human-index', label: 'Human Index', shortLabel: 'Human' },
  { key: 'roadmap', label: 'My Roadmap', shortLabel: 'Roadmap' },
  { key: 'journal', label: 'Journal', shortLabel: 'Journal' },
  { key: 'progress', label: 'My Progress', shortLabel: 'Progress' },
];

// Section 8.3 — Missing dependency CTAs
function MissingDependenciesBanner({ state, navigate }: { state: any; navigate: (tab: string) => void }) {
  const missing: { label: string; tab: Tab; description: string }[] = [];

  if (state.jobRiskScore === null) {
    missing.push({ label: 'Job Risk Score', tab: 'job-risk', description: 'Required for personalised forecasts and roadmap accuracy' });
  }
  if (state.skillRiskScore === null || state.skillBreakdown?.length === 0) {
    missing.push({ label: 'Skill Risk Score', tab: 'skill-risk', description: 'Required for your personalised upskilling roadmap' });
  }
  if (state.humanScore === null) {
    missing.push({ label: 'Human Index', tab: 'human-index', description: 'Required to understand your irreplaceability across 6 dimensions' });
  }

  if (missing.length === 0) return null;

  return (
    <div style={{
      padding: '14px 18px', marginTop: 24,
      background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)',
      borderRadius: 10,
    }}>
      <div style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>
        Complete your profile for full accuracy
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {missing.map(m => (
          <button
            key={m.tab}
            onClick={() => navigate(m.tab)}
            title={m.description}
            style={{
              background: 'rgba(0,245,255,0.08)', border: '1px solid rgba(0,245,255,0.25)',
              color: 'var(--cyan)', borderRadius: 6, padding: '6px 14px',
              fontFamily: 'var(--mono)', fontSize: '0.72rem', cursor: 'pointer',
              textTransform: 'uppercase', letterSpacing: '0.04em',
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            <span style={{ opacity: 0.7 }}>○</span> {m.label} →
          </button>
        ))}
      </div>
    </div>
  );
}

// Section 8.2 — 90-day staleness warning (global level)
function getStalenessWarning(state: any): string | null {
  const anyScore = state.jobRiskScore !== null || state.skillRiskScore !== null || state.humanScore !== null;
  if (!anyScore) return null;
  const hp_history = localStorage.getItem('hp_score_history');
  if (!hp_history) return null;
  try {
    const history = JSON.parse(hp_history);
    if (!history.length) return null;
    const latest = history[history.length - 1];
    const ageMs = Date.now() - (latest.timestamp ?? 0);
    const days = Math.floor(ageMs / (1000 * 60 * 60 * 24));
    if (days > 90) return `${days} days`;
    return null;
  } catch { return null; }
}

export default function ToolsPage() {
  const { state } = useHumanProof();
  const [activeTab, setActiveTab] = useState<Tab>('job-risk');

  // Section 6.3 — Per-tab drift dismiss (each tab has its own dismissed state)
  const [dismissedDriftTabs, setDismissedDriftTabs] = useState<Set<Tab>>(new Set());

  // Section 6.5 — Digest: use 120s delay + JSON boolean check (not string comparison)
  const [showDigest, setShowDigest] = useState(false);

  // Section 8.2 — Staleness warning
  const [showStalenessBanner, setShowStalenessBanner] = useState(true);
  const staleDays = getStalenessWarning(state);

  useEffect(() => {
    // Section 6.5 — 120 second delay (was 45s); check JSON boolean (not string literal)
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem('hp_digest_subscribed');
        const subscribed = raw ? JSON.parse(raw) : false;
        if (!subscribed) setShowDigest(true);
      } catch {
        setShowDigest(true);
      }
    }, 120000);
    return () => clearTimeout(timer);
  }, []);

  const navigate = (tab: string) => setActiveTab(tab as Tab);

  const dismissDriftForTab = () => {
    setDismissedDriftTabs(prev => new Set([...prev, activeTab]));
  };

  const isDriftDismissed = dismissedDriftTabs.has(activeTab);

  // Only show drift banner on the tab relevant to the drift source
  // e.g. a job risk drift should not appear on the Human Index tab
  const latestDrift = getScoreDrift();
  const TAB_DRIFT_SOURCE: Partial<Record<Tab, string>> = {
    'job-risk': 'job', 'skill-risk': 'skill', 'human-index': 'human-index',
  };
  const driftRelevantForTab = !latestDrift ||
    activeTab === 'progress' ||
    TAB_DRIFT_SOURCE[activeTab] === latestDrift.source;

  const { jobRiskScore, skillRiskScore, humanScore } = state;

  // Section 7.1 — Lazy tab mounting: track which tabs have been visited
  const [mountedTabs, setMountedTabs] = useState<Set<Tab>>(new Set(['job-risk']));
  const prevTab = useRef<Tab>('job-risk');

  const handleTabChange = useCallback((tab: Tab) => {
    setActiveTab(tab);
    if (!mountedTabs.has(tab)) {
      setMountedTabs(prev => new Set([...prev, tab]));
    }
    prevTab.current = tab;
  }, [mountedTabs]);

  // Section 7.4 — Keyboard tab navigation
  const tabBarRef = useRef<HTMLDivElement>(null);

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (idx + 1) % tabs.length;
      handleTabChange(tabs[next].key);
      (tabBarRef.current?.querySelectorAll('[role="tab"]')[next] as HTMLElement)?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (idx - 1 + tabs.length) % tabs.length;
      handleTabChange(tabs[prev].key);
      (tabBarRef.current?.querySelectorAll('[role="tab"]')[prev] as HTMLElement)?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleTabChange(tabs[0].key);
      (tabBarRef.current?.querySelectorAll('[role="tab"]')[0] as HTMLElement)?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      handleTabChange(tabs[tabs.length - 1].key);
      (tabBarRef.current?.querySelectorAll('[role="tab"]')[tabs.length - 1] as HTMLElement)?.focus();
    }
  };

  return (
    // Section 7.3 — CSS --nav-height variable for sticky positioning
    <div style={{ '--nav-height': '70px', paddingTop: 'calc(var(--nav-height) + 20px)', minHeight: '100vh', position: 'relative', zIndex: 2 } as any}>
      {/* Score Bar */}
      {(jobRiskScore !== null || skillRiskScore !== null || humanScore !== null) && (
        <div style={{ background: 'rgba(10,10,31,0.95)', borderBottom: '1px solid var(--border)', padding: 'clamp(8px,2vw,12px) clamp(16px,5vw,40px)', display: 'flex', gap: 'clamp(12px,3vw,24px)', flexWrap: 'wrap', justifyContent: 'center' }}>
          {jobRiskScore !== null && (
            <span style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--text2)' }}>
              Job Risk: <strong style={{ color: 'var(--cyan)' }}>{jobRiskScore}</strong>
            </span>
          )}
          {skillRiskScore !== null && (
            <span style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--text2)' }}>
              Skill Risk: <strong style={{ color: 'var(--violet-light)' }}>{skillRiskScore}</strong>
            </span>
          )}
          {humanScore !== null && (
            <span style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--text2)' }}>
              Human Score: <strong style={{ color: 'var(--emerald)' }}>{humanScore}</strong>
            </span>
          )}
        </div>
      )}

      {/* Section 7.3 — Tab Bar using --nav-height */}
      {/* Section 7.4 — ARIA tab list for keyboard navigation */}
      <div style={{ background: 'rgba(10,10,31,0.9)', borderBottom: '1px solid var(--border)', backdropFilter: 'blur(12px)', position: 'sticky', top: 'var(--nav-height)', zIndex: 10 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 clamp(12px,4vw,24px)', overflowX: 'auto' }}>
          <div
            ref={tabBarRef}
            role="tablist"
            aria-label="Assessment tools navigation"
            style={{ display: 'flex', gap: 0, whiteSpace: 'nowrap' }}
          >
            {tabs.map((tab, idx) => (
              <button
                key={tab.key}
                role="tab"
                aria-selected={activeTab === tab.key}
                aria-controls={`tabpanel-${tab.key}`}
                id={`tab-${tab.key}`}
                tabIndex={activeTab === tab.key ? 0 : -1}
                onClick={() => handleTabChange(tab.key)}
                onKeyDown={e => handleTabKeyDown(e, idx)}
                style={{
                  background: 'none', border: 'none',
                  padding: '14px 18px',
                  fontFamily: 'var(--mono)', fontSize: '0.78rem',
                  textTransform: 'uppercase', letterSpacing: '0.06em',
                  cursor: 'pointer',
                  color: activeTab === tab.key ? 'var(--cyan)' : 'var(--text2)',
                  borderBottom: activeTab === tab.key ? '2px solid var(--cyan)' : '2px solid transparent',
                  transition: 'all 0.15s', position: 'relative', top: 1,
                }}
                onMouseEnter={e => { if (activeTab !== tab.key) e.currentTarget.style.color = 'var(--text)'; }}
                onMouseLeave={e => { if (activeTab !== tab.key) e.currentTarget.style.color = 'var(--text2)'; }}
              >
                <span className="tab-label-full">{tab.label}</span>
                <span className="tab-label-short">{tab.shortLabel}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Section 7.2 — Responsive content area */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 clamp(12px,4vw,24px) clamp(60px,10vw,100px)' }}>
        {/* Section 6.3 — Per-tab drift banner: only shown on tabs relevant to the drift source */}
        {!isDriftDismissed && driftRelevantForTab && (
          <div style={{ marginTop: 24 }}>
            <ScoreDriftBanner onDismiss={dismissDriftForTab} />
          </div>
        )}

        {/* Section 8.2 — Global staleness warning (top level, not per-tab) */}
        {showStalenessBanner && staleDays && (
          <div style={{ marginTop: isDriftDismissed ? 24 : 8, padding: '10px 16px', background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.3)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ color: '#FCD34D', fontSize: '0.85rem' }}>
              ⏰ Your assessments are <strong>{staleDays} old</strong>. AI capabilities have shifted significantly — consider retaking your scores.
            </span>
            <button onClick={() => setShowStalenessBanner(false)} style={{ background: 'none', border: 'none', color: 'rgba(251,191,36,0.6)', cursor: 'pointer', fontSize: '1rem' }}>×</button>
          </div>
        )}

        {/* Section 8.3 — Missing dependencies CTA */}
        <MissingDependenciesBanner state={state} navigate={navigate} />

        {/* Section 7.1 — Lazy mounting: tabs stay hidden once mounted, not re-mounted */}
        {/* Section 7.4 — ARIA tabpanel */}
        <div
          id="tabpanel-job-risk"
          role="tabpanel"
          aria-labelledby="tab-job-risk"
          style={{ display: activeTab === 'job-risk' ? 'block' : 'none' }}
        >
          {mountedTabs.has('job-risk') && <CalculatorPage />}
        </div>

        <div
          id="tabpanel-skill-risk"
          role="tabpanel"
          aria-labelledby="tab-skill-risk"
          style={{ display: activeTab === 'skill-risk' ? 'block' : 'none' }}
        >
          {mountedTabs.has('skill-risk') && <SkillRiskCalculator onNavigate={navigate} />}
        </div>

        <div
          id="tabpanel-human-index"
          role="tabpanel"
          aria-labelledby="tab-human-index"
          style={{ display: activeTab === 'human-index' ? 'block' : 'none' }}
        >
          {mountedTabs.has('human-index') && <HumanIrreplacibilityIndex onNavigate={navigate} />}
        </div>

        <div
          id="tabpanel-roadmap"
          role="tabpanel"
          aria-labelledby="tab-roadmap"
          style={{ display: activeTab === 'roadmap' ? 'block' : 'none' }}
        >
          {mountedTabs.has('roadmap') && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              <UpskillingRoadmap onNavigate={navigate} />
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 40 }}>
                <DisplacementForecast onNavigate={navigate} />
              </div>
            </div>
          )}
        </div>

        <div
          id="tabpanel-journal"
          role="tabpanel"
          aria-labelledby="tab-journal"
          style={{ display: activeTab === 'journal' ? 'block' : 'none' }}
        >
          {mountedTabs.has('journal') && <HumanEdgeJournal onNavigate={navigate} />}
        </div>

        <div
          id="tabpanel-progress"
          role="tabpanel"
          aria-labelledby="tab-progress"
          style={{ display: activeTab === 'progress' ? 'block' : 'none' }}
        >
          {mountedTabs.has('progress') && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              <ScoreDriftTracker />
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 40 }}>
                <ShareableScoreCard />
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 40 }}>
                <DigestSignup embedded />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 6.5 — Floating Digest with JSON boolean check */}
      {showDigest && (
        <DigestSignup onClose={() => setShowDigest(false)} />
      )}
    </div>
  );
}
