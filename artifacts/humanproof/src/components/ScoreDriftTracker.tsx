import { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { getScoreHistory, getScoreDrift, ScoreEntry } from '../utils/scoreStorage';

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function ScoreDriftBanner({ onDismiss }: { onDismiss: () => void }) {
  const drift = getScoreDrift();
  if (!drift || Math.abs(drift.change) <= 5) return null;

  const increased = drift.direction === 'increased';
  return (
    <div style={{
      background: increased ? 'rgba(255,71,87,0.1)' : 'rgba(0,255,159,0.1)',
      border: `1px solid ${increased ? 'rgba(255,71,87,0.4)' : 'rgba(0,255,159,0.4)'}`,
      borderRadius: 10,
      padding: '12px 20px',
      marginBottom: 24,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 10,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: '1.1rem' }}>{increased ? '⚠️' : '✅'}</span>
        <span style={{ color: 'var(--text)', fontSize: '0.875rem' }}>
          Your risk score {drift.direction} by{' '}
          <strong style={{ fontFamily: 'var(--mono)', color: increased ? 'var(--red)' : 'var(--emerald)' }}>
            {Math.abs(drift.change)} points
          </strong>{' '}
          since {formatDate(drift.previousDate)}.
          {increased && ' Check your progress tab for details.'}
        </span>
      </div>
      <button onClick={onDismiss} style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: '1rem' }}>×</button>
    </div>
  );
}

export default function ScoreDriftTracker() {
  const [history, setHistory] = useState<ScoreEntry[]>([]);

  useEffect(() => {
    setHistory(getScoreHistory());
  }, []);

  const drift = getScoreDrift();

  const chartData = history.map((entry, i) => ({
    date: formatDate(entry.timestamp),
    plotScore: entry.plotScore,
    source: entry.source,
    index: i,
  }));

  const jobHistory = history.filter(h => h.source === 'job');
  const skillHistory = history.filter(h => h.source === 'skill');
  const humanHistory = history.filter(h => h.source === 'human-index');

  const sourceCounts: Record<string, number> = {
    job: jobHistory.length,
    skill: skillHistory.length,
    'human-index': humanHistory.length,
  };

  return (
    <div style={{ padding: '40px 0', maxWidth: 900, margin: '0 auto' }}>
      <div className="reveal" style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{ width: 4, height: 32, background: 'var(--cyan)', borderRadius: 2 }} />
          <h2 style={{ fontFamily: 'var(--mono)', fontSize: '1.5rem', color: 'var(--cyan)' }}>
            Score Drift Tracker
          </h2>
        </div>
        <p style={{ color: 'var(--text2)', fontSize: '0.9rem', marginLeft: 16 }}>
          Track your human-proof strength over time. Higher = safer from displacement.
        </p>
      </div>

      {drift && (
        <div style={{ background: Math.abs(drift.change) > 5 ? 'rgba(255,71,87,0.06)' : 'rgba(255,255,255,0.03)', border: `1px solid ${Math.abs(drift.change) > 5 ? 'rgba(255,71,87,0.3)' : 'var(--border)'}`, borderRadius: 12, padding: 20, marginBottom: 24 }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Latest Change</div>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: '2rem', fontWeight: 700, color: drift.direction === 'increased' ? 'var(--red)' : 'var(--emerald)' }}>
                {drift.direction === 'increased' ? '+' : ''}{drift.change}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>points {drift.direction}</div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: '1.2rem', color: 'var(--text)' }}>{drift.previous} → {drift.latest}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>previous → current (raw score)</div>
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text)' }}>Since {formatDate(drift.previousDate)}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>last recorded score</div>
            </div>
          </div>
        </div>
      )}

      {history.length >= 2 ? (
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 12, padding: 24, marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Human-Proof Strength Over Time</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text2)' }}>Higher = safer from displacement</div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="date" tick={{ fill: 'var(--text2)', fontSize: 11 }} axisLine={{ stroke: 'var(--border)' }} />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: 'var(--text2)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--border)' }}
                label={{ value: 'Safety strength', angle: -90, position: 'insideLeft', style: { fill: 'var(--text2)', fontSize: 10 }, dx: 10 }}
              />
              <Tooltip
                contentStyle={{ background: '#111128', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }}
                formatter={(val: any, name: any) => [`${val} (strength)`, 'Human-proof strength']}
              />
              <Line type="monotone" dataKey="plotScore" name="Human-proof strength" stroke="var(--cyan)" strokeWidth={2} dot={{ fill: 'var(--cyan)', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: 12, padding: 40, textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: '2rem', marginBottom: 12 }}>📊</div>
          <div style={{ color: 'var(--text)', fontWeight: 500, marginBottom: 8 }}>No score history yet</div>
          <div style={{ color: 'var(--text2)', fontSize: '0.875rem' }}>Complete a calculator to start tracking your human-proof strength over time.</div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Job Safety', data: jobHistory, color: 'var(--cyan)', source: 'job' as const },
          { label: 'Skill Safety', data: skillHistory, color: 'var(--violet-light)', source: 'skill' as const },
          { label: 'Human Index', data: humanHistory, color: 'var(--emerald)', source: 'human-index' as const },
        ].map(({ label, data, color, source }) => {
          const lastPlotScore = data.length > 0 ? data[data.length - 1].plotScore : null;
          const isLowConf = sourceCounts[source] < 3;
          return (
            <div key={label} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 10, padding: 16, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: '0.65rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>{label}</div>
              {lastPlotScore !== null ? (
                <>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: '2rem', fontWeight: 700, color }}>{lastPlotScore}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text2)', marginTop: 4 }}>strength score · {data.length} record{data.length !== 1 ? 's' : ''}</div>
                  {isLowConf && (
                    <div style={{ marginTop: 8, fontSize: '0.7rem', color: '#FCD34D' }}>
                      ⚠ Low confidence — complete more assessments
                    </div>
                  )}
                </>
              ) : (
                <div style={{ color: 'var(--text2)', fontSize: '0.8rem', marginTop: 8 }}>—</div>
              )}
            </div>
          );
        })}
      </div>

      {history.length > 0 && (
        <div style={{ marginTop: 20, padding: '14px 18px', background: 'rgba(0,245,255,0.05)', border: '1px solid rgba(0,245,255,0.15)', borderRadius: 10, fontSize: '0.8rem', color: 'var(--text2)', lineHeight: 1.6 }}>
          <strong style={{ color: 'var(--cyan)' }}>Why scores drift:</strong> AI capability in specific sectors accelerates at different rates. Tool improvements in legal, finance, and creative AI are driving score increases in 2026. Upskilling into higher-judgment roles reliably reduces risk over time.
          <div style={{ marginTop: 8, fontSize: '0.75rem' }}>
            <em>Note: Chart shows human-proof strength (higher = safer). Job/Skill risk scores are inverted so all three sources share the same axis.</em>
          </div>
        </div>
      )}
    </div>
  );
}
