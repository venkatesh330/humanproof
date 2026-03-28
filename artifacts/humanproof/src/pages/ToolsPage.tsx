import { useState, useEffect } from 'react';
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

type Tab = 'job-risk' | 'skill-risk' | 'human-index' | 'roadmap' | 'journal' | 'progress';

const tabs: { key: Tab; label: string; shortLabel: string }[] = [
  { key: 'job-risk', label: 'Job Risk Score', shortLabel: 'Job Risk' },
  { key: 'skill-risk', label: 'Skill Risk Score', shortLabel: 'Skills' },
  { key: 'human-index', label: 'Human Index', shortLabel: 'Human' },
  { key: 'roadmap', label: 'My Roadmap', shortLabel: 'Roadmap' },
  { key: 'journal', label: 'Journal', shortLabel: 'Journal' },
  { key: 'progress', label: 'My Progress', shortLabel: 'Progress' },
];

export default function ToolsPage() {
  const { state } = useHumanProof();
  const [activeTab, setActiveTab] = useState<Tab>('job-risk');
  const [showDrift, setShowDrift] = useState(true);
  const [showDigest, setShowDigest] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowDigest(true), 45000);
    return () => clearTimeout(timer);
  }, []);

  const navigate = (tab: string) => setActiveTab(tab as Tab);

  const { jobRiskScore, skillRiskScore, humanScore } = state;

  return (
    <div style={{ paddingTop: 90, minHeight: '100vh', position: 'relative', zIndex: 2 }}>
      {/* Score Bar */}
      {(jobRiskScore !== null || skillRiskScore !== null || humanScore !== null) && (
        <div style={{ background: 'rgba(10,10,31,0.95)', borderBottom: '1px solid var(--border)', padding: '8px 40px', display: 'flex', gap: 24, flexWrap: 'wrap', justifyContent: 'center' }}>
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

      {/* Tab Bar */}
      <div style={{ background: 'rgba(10,10,31,0.9)', borderBottom: '1px solid var(--border)', backdropFilter: 'blur(12px)', position: 'sticky', top: 70, zIndex: 10 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px', overflowX: 'auto' }}>
          <div style={{ display: 'flex', gap: 0, whiteSpace: 'nowrap' }}>
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '14px 18px',
                  fontFamily: 'var(--mono)',
                  fontSize: '0.78rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  cursor: 'pointer',
                  color: activeTab === tab.key ? 'var(--cyan)' : 'var(--text2)',
                  borderBottom: activeTab === tab.key ? '2px solid var(--cyan)' : '2px solid transparent',
                  transition: 'all 0.15s',
                  position: 'relative',
                  top: 1,
                }}
                onMouseEnter={e => { if (activeTab !== tab.key) e.currentTarget.style.color = 'var(--text)'; }}
                onMouseLeave={e => { if (activeTab !== tab.key) e.currentTarget.style.color = 'var(--text2)'; }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px 80px' }}>
        {/* Drift Banner */}
        {showDrift && (
          <div style={{ marginTop: 24 }}>
            <ScoreDriftBanner onDismiss={() => setShowDrift(false)} />
          </div>
        )}

        {/* Tab Panels */}
        <div style={{ display: activeTab === 'job-risk' ? 'block' : 'none' }}>
          <CalculatorPage />
        </div>
        <div style={{ display: activeTab === 'skill-risk' ? 'block' : 'none' }}>
          <SkillRiskCalculator onNavigate={navigate} />
        </div>
        <div style={{ display: activeTab === 'human-index' ? 'block' : 'none' }}>
          <HumanIrreplacibilityIndex onNavigate={navigate} />
        </div>
        <div style={{ display: activeTab === 'roadmap' ? 'block' : 'none' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            <UpskillingRoadmap onNavigate={navigate} />
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 40 }}>
              <DisplacementForecast onNavigate={navigate} />
            </div>
          </div>
        </div>
        <div style={{ display: activeTab === 'journal' ? 'block' : 'none' }}>
          <HumanEdgeJournal onNavigate={navigate} />
        </div>
        <div style={{ display: activeTab === 'progress' ? 'block' : 'none' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            <ScoreDriftTracker />
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 40 }}>
              <ShareableScoreCard />
            </div>
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 40 }}>
              <DigestSignup embedded />
            </div>
          </div>
        </div>
      </div>

      {/* Floating Digest Signup */}
      {showDigest && localStorage.getItem('hp_digest_subscribed') !== 'true' && (
        <DigestSignup onClose={() => setShowDigest(false)} />
      )}
    </div>
  );
}
