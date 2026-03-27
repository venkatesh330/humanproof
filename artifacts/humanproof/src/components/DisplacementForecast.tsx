import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { useHumanProof } from '../context/HumanProofContext';
import { projectRisk, scenarios } from '../utils/riskCalculations';

export default function DisplacementForecast({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const { state } = useHumanProof();
  const { jobRiskScore, skillRiskScore } = state;

  const currentScore = skillRiskScore ?? jobRiskScore ?? 60;

  const points = [0, 1, 3, 5];
  const labels = ['Now', '1 yr', '3 yrs', '5 yrs'];

  const data = points.map((yr, i) => ({
    year: labels[i],
    optimistic: projectRisk(currentScore, yr, scenarios.optimistic.factor),
    base: projectRisk(currentScore, yr, scenarios.base.factor),
    pessimistic: projectRisk(currentScore, yr, scenarios.pessimistic.factor),
  }));

  const baseAt5 = data[data.length - 1].base;
  const year5 = new Date().getFullYear() + 5;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: '#111128', border: '1px solid var(--border)', borderRadius: 8, padding: '12px 16px' }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--text2)', marginBottom: 6 }}>{label}</div>
        {payload.map((p: any) => (
          <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 4 }}>
            <span style={{ fontSize: '0.8rem', color: p.color }}>{p.name}</span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: '0.8rem', color: p.color }}>{p.value}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div style={{ padding: '40px 0', maxWidth: 900, margin: '0 auto' }}>
      <div className="reveal" style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{ width: 4, height: 32, background: 'var(--violet)', borderRadius: 2 }} />
          <h2 style={{ fontFamily: 'var(--mono)', fontSize: '1.5rem', color: 'var(--violet-light)' }}>
            Displacement Timeline Forecast
          </h2>
        </div>
        <p style={{ color: 'var(--text2)', fontSize: '0.9rem', marginLeft: 16 }}>
          Projected risk trajectory over 5 years — three scenarios based on your current score.
        </p>
      </div>

      {/* Current Score Banner */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 28 }}>
        {[
          { label: 'Current Score', value: currentScore, color: 'var(--cyan)' },
          { label: 'Base Case (5yr)', value: data[3].base, color: 'var(--text2)' },
          { label: 'If Upskilling (5yr)', value: data[3].optimistic, color: 'var(--emerald)' },
          { label: 'Worst Case (5yr)', value: data[3].pessimistic, color: 'var(--red)' },
        ].map(item => (
          <div key={item.label} style={{ flex: 1, minWidth: 130, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px 20px', textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '2rem', fontWeight: 700, color: item.color }}>{item.value}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text2)', marginTop: 4 }}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* Line Chart */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 12, padding: 24, marginBottom: 24 }}>
        <ResponsiveContainer width="100%" height={340}>
          <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="year" tick={{ fill: 'var(--text2)', fontSize: 12 }} axisLine={{ stroke: 'var(--border)' }} />
            <YAxis domain={[0, 100]} tick={{ fill: 'var(--text2)', fontSize: 12 }} axisLine={{ stroke: 'var(--border)' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              formatter={(value) => <span style={{ color: 'var(--text2)', fontSize: '0.8rem' }}>{value}</span>}
              wrapperStyle={{ paddingTop: 16 }}
            />
            <ReferenceLine y={70} stroke="rgba(255,71,87,0.25)" strokeDasharray="4 4" label={{ value: 'High Risk Zone', fill: 'rgba(255,71,87,0.5)', fontSize: 10 }} />
            <Line type="monotone" dataKey="optimistic" name={scenarios.optimistic.label} stroke="var(--emerald)" strokeWidth={2} dot={{ fill: 'var(--emerald)', r: 4 }} />
            <Line type="monotone" dataKey="base" name={scenarios.base.label} stroke="var(--text2)" strokeWidth={2} dot={{ fill: 'var(--text2)', r: 4 }} strokeDasharray="4 4" />
            <Line type="monotone" dataKey="pessimistic" name={scenarios.pessimistic.label} stroke="var(--red)" strokeWidth={2} dot={{ fill: 'var(--red)', r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Annotation */}
      <div style={{ background: 'rgba(124,58,255,0.08)', border: '1px solid rgba(124,58,255,0.25)', borderRadius: 10, padding: '16px 20px', marginBottom: 24 }}>
        <p style={{ color: 'var(--text)', fontSize: '0.9rem', lineHeight: 1.6 }}>
          At your current trajectory, your risk score could reach{' '}
          <strong style={{ color: 'var(--red)', fontFamily: 'var(--mono)' }}>{baseAt5}</strong>{' '}
          by <strong>{year5}</strong>. If you actively upskill, you could keep it at{' '}
          <strong style={{ color: 'var(--emerald)', fontFamily: 'var(--mono)' }}>{data[3].optimistic}</strong>.
        </p>
      </div>

      {/* Scenario Descriptions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 28 }}>
        {Object.entries(scenarios).map(([key, s]) => (
          <div key={key} style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid ${s.color}30`, borderRadius: 10, padding: '14px 16px' }}>
            <div style={{ width: 24, height: 3, background: s.color, borderRadius: 2, marginBottom: 8 }} />
            <div style={{ fontSize: '0.8rem', color: s.color, fontWeight: 600, marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>
              {key === 'optimistic' && 'You dedicate 3+ hours/week to targeted upskilling in safe skills.'}
              {key === 'base' && 'You continue as normal with no major changes to your skill set.'}
              {key === 'pessimistic' && 'AI adoption accelerates faster than expected in your sector.'}
            </div>
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center' }}>
        <button
          onClick={() => onNavigate?.('roadmap')}
          style={{ background: 'var(--violet)', color: 'white', border: 'none', borderRadius: 8, padding: '12px 32px', fontFamily: 'var(--mono)', fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.08em' }}
        >
          Start Your Upskilling Plan Now →
        </button>
      </div>
    </div>
  );
}
