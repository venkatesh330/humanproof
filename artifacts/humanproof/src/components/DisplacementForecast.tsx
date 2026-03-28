import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { useHumanProof } from '../context/HumanProofContext';

const ROLE_DECAY_FACTORS: Record<string, { opt: number; base: number; pes: number }> = {
  accountant: { opt: 0.9, base: 3.8, pes: 7.2 },
  analyst:    { opt: 0.8, base: 3.2, pes: 6.5 },
  designer:   { opt: 0.7, base: 3.5, pes: 6.8 },
  hr:         { opt: 0.7, base: 2.8, pes: 5.5 },
  swe:        { opt: 0.6, base: 2.5, pes: 5.0 },
  marketing:  { opt: 0.8, base: 3.0, pes: 6.0 },
  lawyer:     { opt: 0.5, base: 2.2, pes: 4.5 },
  sales:      { opt: 0.5, base: 2.0, pes: 4.0 },
  teacher:    { opt: 0.3, base: 1.2, pes: 2.5 },
  doctor:     { opt: 0.2, base: 1.0, pes: 2.2 },
  default:    { opt: 0.7, base: 2.8, pes: 5.5 },
};

const ROLE_RISK_THRESHOLD: Record<string, number> = {
  accountant: 72, analyst: 68, designer: 65, hr: 60, swe: 65,
  marketing: 68, lawyer: 55, sales: 58, teacher: 52, doctor: 48, default: 65,
};

const ROLE_LABELS: Record<string, string> = {
  accountant: 'Accountant', analyst: 'Analyst', designer: 'Designer',
  hr: 'HR Professional', swe: 'Software Engineer', marketing: 'Marketer',
  lawyer: 'Lawyer', sales: 'Sales Professional', teacher: 'Teacher',
  doctor: 'Doctor', default: 'Your Role',
};

function deriveJobKey(title: string | null, jobId: string | null): string {
  const key = jobId || title || '';
  const t = key.toLowerCase();
  if (t.includes('doctor') || t.includes('physician') || t.includes('surgeon')) return 'doctor';
  if (t.includes('lawyer') || t.includes('attorney') || t.includes('legal') || t.includes('solicitor')) return 'lawyer';
  if (t.includes('teacher') || t.includes('educator') || t.includes('professor')) return 'teacher';
  if (t.includes('designer') || t.includes('design')) return 'designer';
  if (t.includes('engineer') || t.includes('developer') || t.includes('programmer') || t.includes('software')) return 'swe';
  if (t.includes('sales') || t.includes('account exec')) return 'sales';
  if (t.includes('hr') || t.includes('human resource') || t.includes('people ops')) return 'hr';
  if (t.includes('account') || t.includes('cfo') || t.includes('cpa') || t.includes('finance')) return 'accountant';
  if (t.includes('analyst') || t.includes('analytics') || t.includes('data')) return 'analyst';
  if (t.includes('market')) return 'marketing';
  return 'default';
}

export default function DisplacementForecast({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const { state } = useHumanProof();
  const { jobRiskScore, skillRiskScore, jobTitle, jobId } = state;

  const currentScore = skillRiskScore ?? jobRiskScore ?? null;
  const forecastInput = currentScore ?? 60;

  const jobKey = deriveJobKey(jobTitle, jobId);
  const factors = ROLE_DECAY_FACTORS[jobKey] || ROLE_DECAY_FACTORS.default;
  const threshold = ROLE_RISK_THRESHOLD[jobKey] || 65;
  const jobLabel = ROLE_LABELS[jobKey] || 'Your Role';

  const baseYear = new Date().getFullYear();
  const years = Array.from({ length: 6 }, (_, i) => String(baseYear + i));

  const data = years.map((year, i) => ({
    year,
    optimistic: Math.min(99, Math.round(forecastInput + i * factors.opt)),
    base: Math.min(99, Math.round(forecastInput + i * factors.base)),
    pessimistic: Math.min(99, Math.round(forecastInput + i * factors.pes)),
  }));

  const baseAt5 = data[data.length - 1].base;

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

  const scenarioDescriptions = {
    optimistic: { label: 'If you upskill actively', color: 'var(--emerald)', desc: 'You dedicate 3+ hours/week to targeted upskilling in safe skills.' },
    base: { label: 'Current trajectory', color: 'var(--text2)', desc: 'You continue as normal with no major changes to your skill set.' },
    pessimistic: { label: 'If AI adoption accelerates', color: 'var(--red)', desc: 'AI adoption accelerates faster than expected in your sector.' },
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
          Projected risk trajectory {baseYear}–{baseYear + 5} — three scenarios based on your current score.
        </p>
      </div>

      {currentScore === null && (
        <div style={{ padding: '14px 18px', background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.3)', borderRadius: 10, marginBottom: 24, fontSize: '0.875rem', color: '#FCD34D' }}>
          Complete a risk calculator above to personalise your forecast. Showing example data (score: 60).
        </div>
      )}

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 28 }}>
        {[
          { label: 'Current Score', value: forecastInput, color: 'var(--cyan)' },
          { label: `Base Case (${baseYear + 5})`, value: data[5].base, color: 'var(--text2)' },
          { label: `If Upskilling (${baseYear + 5})`, value: data[5].optimistic, color: 'var(--emerald)' },
          { label: `Worst Case (${baseYear + 5})`, value: data[5].pessimistic, color: 'var(--red)' },
        ].map(item => (
          <div key={item.label} style={{ flex: 1, minWidth: 130, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px 20px', textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '2rem', fontWeight: 700, color: item.color }}>{item.value}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text2)', marginTop: 4 }}>{item.label}</div>
          </div>
        ))}
      </div>

      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 12, padding: 24, marginBottom: 12 }}>
        <ResponsiveContainer width="100%" height={340}>
          <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="year" tick={{ fill: 'var(--text2)', fontSize: 12 }} axisLine={{ stroke: 'var(--border)' }} />
            <YAxis domain={[0, 100]} tick={{ fill: 'var(--text2)', fontSize: 12 }} axisLine={{ stroke: 'var(--border)' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend formatter={(value) => <span style={{ color: 'var(--text2)', fontSize: '0.8rem' }}>{value}</span>} wrapperStyle={{ paddingTop: 16 }} />
            <ReferenceLine
              y={threshold}
              stroke="rgba(255,71,87,0.3)"
              strokeDasharray="4 4"
              label={{ value: `Displacement threshold (${jobLabel})`, fill: 'rgba(255,71,87,0.6)', fontSize: 10 }}
            />
            <Line type="monotone" dataKey="optimistic" name={scenarioDescriptions.optimistic.label} stroke="var(--emerald)" strokeWidth={2} dot={{ fill: 'var(--emerald)', r: 4 }} />
            <Line type="monotone" dataKey="base" name={scenarioDescriptions.base.label} stroke="var(--text2)" strokeWidth={2} dot={{ fill: 'var(--text2)', r: 4 }} strokeDasharray="4 4" />
            <Line type="monotone" dataKey="pessimistic" name={scenarioDescriptions.pessimistic.label} stroke="var(--red)" strokeWidth={2} dot={{ fill: 'var(--red)', r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{ marginBottom: 24, fontSize: '0.8rem', color: 'var(--text2)', textAlign: 'center' }}>
        {currentScore !== null
          ? `Based on your ${skillRiskScore !== null ? 'Skill Risk' : 'Job Risk'} score of ${currentScore} · Role decay factors calibrated for ${jobLabel}`
          : 'Complete a risk calculator to personalise this forecast'}
      </div>

      <div style={{ background: 'rgba(124,58,255,0.08)', border: '1px solid rgba(124,58,255,0.25)', borderRadius: 10, padding: '16px 20px', marginBottom: 24 }}>
        <p style={{ color: 'var(--text)', fontSize: '0.9rem', lineHeight: 1.6 }}>
          At your current trajectory, your risk score could reach{' '}
          <strong style={{ color: 'var(--red)', fontFamily: 'var(--mono)' }}>{baseAt5}</strong>{' '}
          by <strong>{baseYear + 5}</strong>. If you actively upskill, you could keep it at{' '}
          <strong style={{ color: 'var(--emerald)', fontFamily: 'var(--mono)' }}>{data[5].optimistic}</strong>.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 28 }}>
        {Object.entries(scenarioDescriptions).map(([key, s]) => (
          <div key={key} style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid ${s.color}30`, borderRadius: 10, padding: '14px 16px' }}>
            <div style={{ width: 24, height: 3, background: s.color, borderRadius: 2, marginBottom: 8 }} />
            <div style={{ fontSize: '0.8rem', color: s.color, fontWeight: 600, marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>{s.desc}</div>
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
