import { useState } from 'react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip,
} from 'recharts';
import { quizQuestions, dimensionLabels, dimensionDescriptions, Dimension } from '../data/quizQuestions';
import { useHumanProof } from '../context/HumanProofContext';

const JOB_DIM_WEIGHTS: Record<string, Record<string, number>> = {
  swe:      { empathic:1.0, moral:1.1, creative:1.2, physical:0.6, social:1.1, contextual:1.0 },
  doctor:   { empathic:1.3, moral:1.4, creative:1.0, physical:1.2, social:1.2, contextual:1.1 },
  lawyer:   { empathic:1.1, moral:1.4, creative:1.0, physical:0.7, social:1.2, contextual:1.3 },
  designer: { empathic:1.0, moral:0.9, creative:1.4, physical:0.8, social:1.1, contextual:1.0 },
  teacher:  { empathic:1.4, moral:1.2, creative:1.1, physical:1.1, social:1.2, contextual:1.0 },
  sales:    { empathic:1.2, moral:1.0, creative:1.0, physical:1.0, social:1.4, contextual:1.3 },
  hr:       { empathic:1.3, moral:1.2, creative:1.0, physical:0.8, social:1.2, contextual:1.1 },
  accountant:{ empathic:1.0, moral:1.3, creative:0.9, physical:0.7, social:1.0, contextual:1.1 },
  default:  { empathic:1.0, moral:1.0, creative:1.0, physical:1.0, social:1.0, contextual:1.0 },
};

const JOB_INDUSTRY_RADAR_AVG: Record<string, Record<string, number>> = {
  swe:      { empathic:52, moral:55, creative:58, physical:38, social:50, contextual:52 },
  doctor:   { empathic:68, moral:72, creative:50, physical:60, social:62, contextual:58 },
  lawyer:   { empathic:55, moral:70, creative:52, physical:40, social:60, contextual:65 },
  designer: { empathic:52, moral:48, creative:72, physical:44, social:55, contextual:50 },
  teacher:  { empathic:72, moral:65, creative:58, physical:55, social:64, contextual:55 },
  sales:    { empathic:62, moral:52, creative:50, physical:52, social:72, contextual:66 },
  hr:       { empathic:68, moral:62, creative:50, physical:44, social:64, contextual:56 },
  accountant:{ empathic:50, moral:65, creative:45, physical:36, social:52, contextual:58 },
  default:  { empathic:55, moral:55, creative:55, physical:55, social:55, contextual:55 },
};

function deriveJobKey(title: string | null, jobId: string | null): string {
  const key = jobId || title || '';
  const t = key.toLowerCase();
  if (t.includes('doctor') || t.includes('physician') || t.includes('surgeon')) return 'doctor';
  if (t.includes('lawyer') || t.includes('attorney') || t.includes('legal') || t.includes('solicitor')) return 'lawyer';
  if (t.includes('teacher') || t.includes('educator') || t.includes('professor')) return 'teacher';
  if (t.includes('designer') || t.includes('design') || t.includes('artist')) return 'designer';
  if (t.includes('engineer') || t.includes('developer') || t.includes('programmer') || t.includes('swe') || t.includes('software')) return 'swe';
  if (t.includes('sales') || t.includes('account exec')) return 'sales';
  if (t.includes('hr') || t.includes('human resource') || t.includes('people ops')) return 'hr';
  if (t.includes('account') || t.includes('cfo') || t.includes('cpa') || t.includes('finance')) return 'accountant';
  return 'default';
}

export default function HumanIrreplacibilityIndex({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const { state, dispatch } = useHumanProof();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [completed, setCompleted] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  const question = quizQuestions[currentQ];

  const handleSelect = (score: number) => {
    setSelected(score);
  };

  const handleNext = () => {
    if (selected === null) return;
    const newAnswers = { ...answers, [question.id]: selected };
    setAnswers(newAnswers);
    setSelected(null);
    if (currentQ < quizQuestions.length - 1) {
      setCurrentQ(q => q + 1);
    } else {
      finishQuiz(newAnswers);
    }
  };

  const finishQuiz = (finalAnswers: Record<number, number>) => {
    const dimScores: Record<Dimension, number[]> = { empathic: [], moral: [], creative: [], physical: [], social: [], contextual: [] };
    quizQuestions.forEach(q => {
      const score = finalAnswers[q.id] ?? 1;
      dimScores[q.dimension].push(score);
    });

    const jobKey = deriveJobKey(state.jobTitle, state.jobId);
    const weights = JOB_DIM_WEIGHTS[jobKey] || JOB_DIM_WEIGHTS.default;

    const dimensions: Record<string, number> = {};
    (Object.keys(dimScores) as Dimension[]).forEach(dim => {
      const scores = dimScores[dim];
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      // 3C: Fixed formula — (rawAnswer - 1) × 25 maps 1→0, 2→25, 3→50, 4→75, 5→100
      // Prevents inflation: previously avg*20 gave score=20 even for all-lowest answers
      const raw = (avg - 1) * 25;
      const weighted = raw * (weights[dim] || 1.0);
      dimensions[dim] = Math.min(100, Math.max(0, Math.round(weighted)));
    });

    const humanScore = Math.round(Object.values(dimensions).reduce((a, b) => a + b, 0) / Object.values(dimensions).length);
    dispatch({ type: 'SET_HUMAN_SCORE', score: humanScore, dimensions });
    setCompleted(true);
  };

  const { humanScore, humanDimensions } = state;

  if (completed && humanScore !== null) {
    const jobKey = deriveJobKey(state.jobTitle, state.jobId);
    const industryAvgs = JOB_INDUSTRY_RADAR_AVG[jobKey] || JOB_INDUSTRY_RADAR_AVG.default;

    const radarData = Object.entries(humanDimensions).map(([dim, score]) => ({
      dimension: dimensionLabels[dim as Dimension] || dim,
      score,
      industryAvg: industryAvgs[dim] || 55,
    }));
    const topDimension = Object.entries(humanDimensions).sort((a, b) => b[1] - a[1])[0];
    const topLabel = topDimension ? dimensionLabels[topDimension[0] as Dimension] : '';
    const scoreColor = humanScore >= 75 ? 'var(--emerald)' : humanScore >= 50 ? 'var(--cyan)' : 'var(--orange)';

    return (
      <div style={{ padding: '40px 0', maxWidth: 720, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Human Irreplaceability Score</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: '5rem', fontWeight: 700, color: scoreColor, lineHeight: 1 }}>{humanScore}</div>
          <div style={{ color: 'var(--text2)', fontSize: '0.9rem', marginTop: 8 }}>out of 100</div>
          <div style={{ marginTop: 16, color: 'var(--text)', fontSize: '1rem' }}>
            Your strongest human edge is <strong style={{ color: scoreColor }}>{topLabel}</strong>
          </div>
          {jobKey !== 'default' && (
            <div style={{ marginTop: 8, fontSize: '0.8rem', color: 'var(--text2)' }}>
              Scores weighted for your role context · Industry benchmarks shown
            </div>
          )}
        </div>

        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 12, padding: 24, marginBottom: 24 }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Human Signature Profile</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text2)', marginBottom: 16, display: 'flex', gap: 16 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: 'var(--emerald)' }} /> Your score</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: 'rgba(0,245,255,0.4)' }} /> Industry avg</span>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(0,255,159,0.12)" />
              <PolarAngleAxis dataKey="dimension" tick={{ fill: 'var(--text2)', fontSize: 10 }} />
              <Radar name="Industry Average" dataKey="industryAvg" stroke="rgba(0,245,255,0.3)" fill="rgba(0,245,255,0.05)" strokeDasharray="4 4" />
              <Radar
                name="Human Score"
                dataKey="score"
                stroke="var(--emerald)"
                fill="var(--emerald)"
                fillOpacity={0.15}
                aria-label={`Radar chart showing your 6 human dimension scores. Top dimension: ${topLabel}`}
              />
              <Tooltip contentStyle={{ background: '#111128', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
          {Object.entries(humanDimensions)
            .sort((a, b) => b[1] - a[1])
            .map(([dim, score]) => (
              <div key={dim} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 160, fontSize: '0.8rem', color: 'var(--text2)', flexShrink: 0 }}>{dimensionLabels[dim as Dimension]}</div>
                <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 3, position: 'relative' }}>
                  <div style={{ height: '100%', width: `${score}%`, background: score >= 75 ? 'var(--emerald)' : score >= 50 ? 'var(--cyan)' : 'var(--orange)', borderRadius: 3 }} />
                </div>
                <div style={{ width: 36, textAlign: 'right', fontFamily: 'var(--mono)', fontSize: '0.8rem', color: 'var(--text)', flexShrink: 0 }}>{score}</div>
              </div>
            ))}
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button
            onClick={() => onNavigate?.('share')}
            style={{ flex: 1, minWidth: 180, background: 'var(--emerald)', color: 'var(--bg)', border: 'none', borderRadius: 8, padding: '12px 20px', fontFamily: 'var(--mono)', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.06em' }}
          >
            Share My Human Score →
          </button>
          <button
            onClick={() => onNavigate?.('journal')}
            style={{ flex: 1, minWidth: 180, background: 'transparent', border: '1px solid var(--border2)', color: 'var(--text)', borderRadius: 8, padding: '12px 20px', fontFamily: 'var(--mono)', fontSize: '0.8rem', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.06em' }}
          >
            Log a Human Moment →
          </button>
          <button
            onClick={() => { setCompleted(false); setAnswers({}); setCurrentQ(0); setSelected(null); }}
            style={{ flex: 1, minWidth: 180, background: 'transparent', border: '1px solid var(--border)', color: 'var(--text2)', borderRadius: 8, padding: '12px 20px', fontFamily: 'var(--mono)', fontSize: '0.8rem', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.06em' }}
          >
            Retake Quiz
          </button>
        </div>
      </div>
    );
  }

  const progress = (currentQ / quizQuestions.length) * 100;

  return (
    <div style={{ padding: '40px 0', maxWidth: 720, margin: '0 auto' }}>
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{ width: 4, height: 32, background: 'var(--emerald)', borderRadius: 2 }} />
          <h2 style={{ fontFamily: 'var(--mono)', fontSize: '1.5rem', color: 'var(--emerald)' }}>
            Human Irreplaceability Index
          </h2>
        </div>
        <p style={{ color: 'var(--text2)', fontSize: '0.9rem', marginLeft: 16 }}>
          16 questions across 6 human dimensions that AI cannot replicate.
        </p>
      </div>

      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--text2)' }}>
            Question {currentQ + 1} of {quizQuestions.length}
          </span>
          <span style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--emerald)' }}>
            {Math.round(progress)}%
          </span>
        </div>
        <div style={{ height: 3, background: 'rgba(255,255,255,0.08)', borderRadius: 2 }}>
          <div style={{ height: '100%', width: `${progress}%`, background: 'var(--emerald)', borderRadius: 2, transition: 'width 0.3s' }} />
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <span style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--emerald)', background: 'rgba(0,255,159,0.08)', padding: '4px 12px', borderRadius: 4, border: '1px solid rgba(0,255,159,0.2)' }}>
          {dimensionLabels[question.dimension]} — {dimensionDescriptions[question.dimension]}
        </span>
      </div>

      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 12, padding: 28, marginBottom: 20 }}>
        <p style={{ color: 'var(--text)', fontSize: '1.05rem', lineHeight: 1.7, fontWeight: 500 }}>{question.question}</p>
      </div>

      <div
        role="group"
        aria-label={`Options for: ${question.question}`}
        style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}
      >
        {question.options.map((opt, i) => (
          <button
            key={i}
            onClick={() => handleSelect(opt.score)}
            aria-pressed={selected === opt.score}
            onKeyDown={e => {
              if (e.key === String.fromCharCode(65 + i) || e.key === String.fromCharCode(97 + i)) {
                handleSelect(opt.score);
              }
            }}
            style={{
              width: '100%',
              background: selected === opt.score ? 'rgba(0,255,159,0.1)' : 'rgba(255,255,255,0.03)',
              border: selected === opt.score ? '1px solid var(--emerald)' : '1px solid var(--border)',
              borderRadius: 10,
              padding: '14px 20px',
              color: 'var(--text)',
              fontFamily: 'var(--body)',
              fontSize: '0.9rem',
              textAlign: 'left',
              cursor: 'pointer',
              transition: 'all 0.15s',
              lineHeight: 1.5,
            }}
          >
            <span style={{ color: selected === opt.score ? 'var(--emerald)' : 'var(--text2)', fontFamily: 'var(--mono)', fontSize: '0.75rem', marginRight: 10 }}>
              {String.fromCharCode(65 + i)}
            </span>
            {opt.text}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
        {currentQ > 0 ? (
          <button
            onClick={() => { setCurrentQ(q => q - 1); setSelected(null); }}
            style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontFamily: 'var(--mono)', fontSize: '0.75rem' }}
          >
            ← Back
          </button>
        ) : <div />}
        <button
          onClick={handleNext}
          disabled={selected === null}
          style={{
            background: selected !== null ? 'var(--emerald)' : 'rgba(255,255,255,0.08)',
            color: selected !== null ? 'var(--bg)' : 'var(--text2)',
            border: 'none',
            borderRadius: 8,
            padding: '10px 28px',
            fontFamily: 'var(--mono)',
            fontSize: '0.8rem',
            fontWeight: 700,
            cursor: selected !== null ? 'pointer' : 'not-allowed',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            transition: 'all 0.15s',
          }}
        >
          {currentQ < quizQuestions.length - 1 ? 'Next →' : 'See My Score →'}
        </button>
      </div>
    </div>
  );
}
