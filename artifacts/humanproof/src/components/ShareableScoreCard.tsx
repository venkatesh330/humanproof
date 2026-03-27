import { useState, useRef } from 'react';
import { useHumanProof } from '../context/HumanProofContext';
import { getRiskLabel, getPercentileStatement } from '../utils/riskCalculations';

export default function ShareableScoreCard() {
  const { state, dispatch } = useHumanProof();
  const { jobRiskScore, skillRiskScore, humanScore, jobTitle, userName } = state;
  const [name, setName] = useState(userName || '');
  const [title, setTitle] = useState(jobTitle || '');
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const primaryScore = humanScore ?? skillRiskScore ?? jobRiskScore ?? 72;
  const scoreType = humanScore ? 'Human Score' : skillRiskScore ? 'Skill Risk Score' : 'Job Risk Score';
  const riskInfo = getRiskLabel(primaryScore);
  const percentile = getPercentileStatement(primaryScore);

  const safeCount = state.skillBreakdown.filter(s => s.riskScore < 40).length;
  const riskyCount = state.skillBreakdown.filter(s => s.riskScore >= 65).length;
  const topSafe = state.skillBreakdown.find(s => s.riskScore < 40)?.name || 'Negotiation';

  const downloadCard = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#0A0A1F',
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const link = document.createElement('a');
      link.download = 'my-humanproof-score.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Download failed:', err);
    } finally {
      setDownloading(false);
    }
  };

  const shareToLinkedIn = () => {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent('https://humanproof.app')}`;
    window.open(url, '_blank');
  };

  const shareToX = () => {
    const text = `My HumanProof score: ${primaryScore}/100. ${percentile}. Check yours at humanproof.app`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleSaveName = () => {
    dispatch({ type: 'SET_USER_NAME', name });
  };

  return (
    <div style={{ padding: '40px 0', maxWidth: 680, margin: '0 auto' }}>
      <div className="reveal" style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{ width: 4, height: 32, background: 'var(--violet)', borderRadius: 2 }} />
          <h2 style={{ fontFamily: 'var(--mono)', fontSize: '1.5rem', color: 'var(--violet-light)' }}>
            Shareable Score Card
          </h2>
        </div>
        <p style={{ color: 'var(--text2)', fontSize: '0.9rem', marginLeft: 16 }}>
          Download your score card and share it on LinkedIn, X, or WhatsApp.
        </p>
      </div>

      {/* Customise */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 12, padding: 20, marginBottom: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Your Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              onBlur={handleSaveName}
              placeholder="Your name"
              style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', color: 'var(--text)', fontFamily: 'var(--body)', fontSize: '0.875rem', outline: 'none' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Job Title</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Your role"
              style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', color: 'var(--text)', fontFamily: 'var(--body)', fontSize: '0.875rem', outline: 'none' }}
            />
          </div>
        </div>
      </div>

      {/* Score Card Preview */}
      <div
        ref={cardRef}
        style={{
          background: '#0A0A1F',
          border: '1px solid rgba(0,245,255,0.3)',
          borderRadius: 16,
          padding: 32,
          marginBottom: 24,
          fontFamily: 'var(--mono)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background decoration */}
        <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(0,245,255,0.04)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -40, left: -40, width: 150, height: 150, borderRadius: '50%', background: 'rgba(124,58,255,0.06)', pointerEvents: 'none' }} />

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#00F5FF', letterSpacing: '0.05em' }}>
              Human<span style={{ color: '#00FF9F' }}>Proof</span>
            </div>
            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>AI Displacement Intelligence</div>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>2026</div>
        </div>

        {/* Name & Title */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: '1.2rem', color: '#E8E8F0', fontWeight: 600, letterSpacing: '0.02em' }}>
            {name || 'Your Name'}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.45)', marginTop: 4 }}>
            {title || 'Your Role'}
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(0,245,255,0.15)', marginBottom: 20 }} />

        {/* Score */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 6 }}>{scoreType}</div>
          <div style={{ fontSize: '4rem', fontWeight: 700, color: riskInfo.cssVar, lineHeight: 1 }}>{primaryScore}</div>
          <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.35)', marginTop: 4 }}>/ 100</div>
          <div style={{ display: 'inline-block', marginTop: 8, fontSize: '0.7rem', padding: '3px 12px', borderRadius: 20, border: `1px solid ${riskInfo.cssVar}60`, color: riskInfo.cssVar }}>{riskInfo.label}</div>
        </div>

        {/* Stats */}
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: '14px 16px', marginBottom: 20, fontSize: '0.8rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, color: '#00FF9F' }}>
            <span>●</span> <span>Safe skills: {safeCount || '—'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, color: '#FF4757' }}>
            <span>●</span> <span>At-risk skills: {riskyCount || '—'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#00F5FF' }}>
            <span>●</span> <span>Top strength: {topSafe}</span>
          </div>
        </div>

        {/* Percentile */}
        <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'rgba(255,255,255,0.55)', fontStyle: 'italic', lineHeight: 1.5, marginBottom: 20 }}>
          "{percentile}"
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid rgba(0,245,255,0.1)' }}>
          <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)' }}>humanproof.app</div>
          <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.25)' }}>Q1 2026</div>
        </div>
      </div>

      {/* Share Buttons */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button
          onClick={downloadCard}
          disabled={downloading}
          style={{ flex: 1, minWidth: 140, background: 'var(--cyan)', color: 'var(--bg)', border: 'none', borderRadius: 8, padding: '12px 20px', fontFamily: 'var(--mono)', fontSize: '0.8rem', fontWeight: 700, cursor: downloading ? 'wait' : 'pointer', textTransform: 'uppercase', letterSpacing: '0.06em', opacity: downloading ? 0.7 : 1 }}
        >
          {downloading ? 'Generating…' : '↓ Download PNG'}
        </button>
        <button
          onClick={shareToLinkedIn}
          style={{ flex: 1, minWidth: 140, background: 'rgba(10,102,194,0.2)', border: '1px solid rgba(10,102,194,0.5)', color: '#5EAEE8', borderRadius: 8, padding: '12px 20px', fontFamily: 'var(--mono)', fontSize: '0.8rem', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.06em' }}
        >
          Share LinkedIn
        </button>
        <button
          onClick={shareToX}
          style={{ flex: 1, minWidth: 140, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', color: 'var(--text)', borderRadius: 8, padding: '12px 20px', fontFamily: 'var(--mono)', fontSize: '0.8rem', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.06em' }}
        >
          Share on X
        </button>
      </div>
    </div>
  );
}
