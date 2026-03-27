import { useState, useMemo } from 'react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip,
} from 'recharts';
import { skillsDataNew, Skill } from '../data/skillsDataNew';
import { getRiskLabel } from '../utils/riskCalculations';
import { useHumanProof } from '../context/HumanProofContext';

const MAX_SKILLS = 20;

export default function SkillRiskCalculator({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const { dispatch } = useHumanProof();
  const [search, setSearch] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<Skill[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [customSkill, setCustomSkill] = useState('');
  const [showResults, setShowResults] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    const selectedIds = new Set(selectedSkills.map(s => s.id));
    return q
      ? skillsDataNew.filter(s => !selectedIds.has(s.id) && s.name.toLowerCase().includes(q)).slice(0, 30)
      : skillsDataNew.filter(s => !selectedIds.has(s.id)).slice(0, 40);
  }, [search, selectedSkills]);

  const addSkill = (skill: Skill) => {
    if (selectedSkills.length >= MAX_SKILLS) return;
    setSelectedSkills(prev => [...prev, skill]);
    setSearch('');
    setDropdownOpen(false);
  };

  const removeSkill = (id: number) => {
    setSelectedSkills(prev => prev.filter(s => s.id !== id));
    if (showResults) setShowResults(false);
  };

  const addCustomSkill = () => {
    if (!customSkill.trim() || selectedSkills.length >= MAX_SKILLS) return;
    const newSkill: Skill = {
      id: Date.now(),
      name: customSkill.trim(),
      category: 'Custom',
      riskScore: 50,
      trend: 'rising',
    };
    setSelectedSkills(prev => [...prev, newSkill]);
    setCustomSkill('');
  };

  const avgScore = selectedSkills.length > 0
    ? Math.round(selectedSkills.reduce((sum, s) => sum + s.riskScore, 0) / selectedSkills.length)
    : 0;

  const sorted = [...selectedSkills].sort((a, b) => a.riskScore - b.riskScore);
  const safest = sorted.slice(0, 3);
  const riskiest = sorted.slice(-3).reverse();

  const radarData = selectedSkills.map(s => ({
    skill: s.name.length > 14 ? s.name.slice(0, 13) + '…' : s.name,
    score: s.riskScore,
  }));

  const handleCalculate = () => {
    if (selectedSkills.length === 0) return;
    setShowResults(true);
    dispatch({ type: 'SET_SKILL_RISK', score: avgScore, skills: selectedSkills, breakdown: selectedSkills });
  };

  const riskInfo = getRiskLabel(avgScore);

  return (
    <div style={{ padding: '40px 0', maxWidth: 900, margin: '0 auto' }}>
      <div className="reveal" style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{ width: 4, height: 32, background: 'var(--cyan)', borderRadius: 2 }} />
          <h2 style={{ fontFamily: 'var(--mono)', fontSize: '1.5rem', color: 'var(--cyan)' }}>
            Skill Risk Calculator
          </h2>
        </div>
        <p style={{ color: 'var(--text2)', fontSize: '0.9rem', marginLeft: 16 }}>
          Add your skills to see how each one scores against current AI capability. Up to {MAX_SKILLS} skills.
        </p>
      </div>

      {/* Search & Add Skills */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 12, padding: 24, marginBottom: 24 }}>
        <label style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
          Search Skills ({selectedSkills.length}/{MAX_SKILLS} added)
        </label>
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            value={search}
            onChange={e => { setSearch(e.target.value); setDropdownOpen(true); }}
            onFocus={() => setDropdownOpen(true)}
            placeholder="Search 200+ skills…"
            style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border2)', borderRadius: 8, padding: '10px 14px', color: 'var(--text)', fontFamily: 'var(--body)', fontSize: '0.9rem', outline: 'none' }}
          />
          {dropdownOpen && filtered.length > 0 && (
            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50, background: '#111128', border: '1px solid var(--border2)', borderRadius: 8, maxHeight: 280, overflowY: 'auto', marginTop: 4 }}>
              {filtered.map(skill => {
                const { label, cssVar } = getRiskLabel(skill.riskScore);
                return (
                  <div
                    key={skill.id}
                    onClick={() => addSkill(skill)}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <div>
                      <div style={{ color: 'var(--text)', fontSize: '0.875rem' }}>{skill.name}</div>
                      <div style={{ color: 'var(--text2)', fontSize: '0.75rem' }}>{skill.category}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: cssVar }}>{skill.riskScore}</span>
                      <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: 4, border: `1px solid ${cssVar}`, color: cssVar }}>{label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Custom skill input */}
        <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
          <input
            type="text"
            value={customSkill}
            onChange={e => setCustomSkill(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addCustomSkill()}
            placeholder="Or type a custom skill…"
            style={{ flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 14px', color: 'var(--text)', fontFamily: 'var(--body)', fontSize: '0.875rem', outline: 'none' }}
          />
          <button onClick={addCustomSkill} style={{ background: 'transparent', border: '1px solid var(--cyan)', color: 'var(--cyan)', borderRadius: 8, padding: '8px 16px', fontFamily: 'var(--mono)', fontSize: '0.75rem', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Add
          </button>
        </div>
      </div>

      {/* Selected Skills List */}
      {selectedSkills.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12, marginBottom: 24 }}>
          {selectedSkills.map(skill => {
            const { label, cssVar } = getRiskLabel(skill.riskScore);
            return (
              <div key={skill.id} style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${cssVar}30`, borderRadius: 10, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ color: 'var(--text)', fontSize: '0.875rem', fontWeight: 500 }}>{skill.name}</div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}>
                    <span style={{ fontFamily: 'var(--mono)', fontSize: '1rem', color: cssVar, fontWeight: 700 }}>{skill.riskScore}</span>
                    <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: 4, background: `${cssVar}15`, color: cssVar }}>{label}</span>
                  </div>
                </div>
                <button onClick={() => removeSkill(skill.id)} style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: '1.1rem', padding: 4 }}>×</button>
              </div>
            );
          })}
        </div>
      )}

      {/* Calculate Button */}
      {selectedSkills.length > 0 && !showResults && (
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <button
            onClick={handleCalculate}
            className="btn-primary"
            style={{ background: 'var(--cyan)', color: 'var(--bg)', border: 'none', borderRadius: 8, padding: '12px 32px', fontFamily: 'var(--mono)', fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.08em' }}
          >
            Analyse My Skill Profile →
          </button>
        </div>
      )}

      {/* Results */}
      {showResults && selectedSkills.length > 0 && (
        <div className="reveal">
          {/* Overall Score */}
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 12, padding: 28, marginBottom: 24, textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Average Skill Risk Score</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '4rem', fontWeight: 700, color: riskInfo.cssVar, lineHeight: 1 }}>{avgScore}</div>
            <div style={{ fontSize: '0.85rem', padding: '4px 16px', borderRadius: 20, border: `1px solid ${riskInfo.cssVar}`, color: riskInfo.cssVar, display: 'inline-block', marginTop: 10 }}>{riskInfo.label}</div>
          </div>

          {/* Radar Chart */}
          {selectedSkills.length >= 3 && (
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 12, padding: 24, marginBottom: 24 }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>Skill Risk Radar</div>
              <ResponsiveContainer width="100%" height={320}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(0,245,255,0.12)" />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: 'var(--text2)', fontSize: 11 }} />
                  <Radar name="Risk Score" dataKey="score" stroke="var(--cyan)" fill="var(--cyan)" fillOpacity={0.15} />
                  <Tooltip contentStyle={{ background: '#111128', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Safe & At-Risk Breakdown */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
            <div style={{ background: 'rgba(0,255,159,0.05)', border: '1px solid rgba(0,255,159,0.2)', borderRadius: 12, padding: 20 }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--emerald)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>✓ Your Safest Skills</div>
              {safest.map(s => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ color: 'var(--text)', fontSize: '0.85rem' }}>{s.name}</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '0.85rem', color: 'var(--emerald)', fontWeight: 700 }}>{s.riskScore}</span>
                </div>
              ))}
            </div>
            <div style={{ background: 'rgba(255,71,87,0.05)', border: '1px solid rgba(255,71,87,0.2)', borderRadius: 12, padding: 20 }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--red)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>⚠ Highest Risk Skills</div>
              {riskiest.map(s => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ color: 'var(--text)', fontSize: '0.85rem' }}>{s.name}</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '0.85rem', color: 'var(--red)', fontWeight: 700 }}>{s.riskScore}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CTAs */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              onClick={() => onNavigate?.('roadmap')}
              style={{ flex: 1, minWidth: 180, background: 'var(--cyan)', color: 'var(--bg)', border: 'none', borderRadius: 8, padding: '12px 20px', fontFamily: 'var(--mono)', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.06em' }}
            >
              See Upskilling Roadmap →
            </button>
            <button
              onClick={() => onNavigate?.('share')}
              style={{ flex: 1, minWidth: 180, background: 'transparent', border: '1px solid var(--violet)', color: 'var(--violet-light)', borderRadius: 8, padding: '12px 20px', fontFamily: 'var(--mono)', fontSize: '0.8rem', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.06em' }}
            >
              Share My Profile →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
