import { useState } from 'react';
import { useHumanProof } from '../context/HumanProofContext';
import { getRiskLabel } from '../utils/riskCalculations';
import { getCoursesForSkill, getJobRoleRoadmap, getDifficultyDots, Course, RoadmapPhase } from '../data/courseDatabase';

type Intent = 'protect' | 'pivot' | null;

export default function UpskillingRoadmap({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const { state } = useHumanProof();
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);
  const [expandedPhase, setExpandedPhase] = useState<number | null>(0);
  const [toast, setToast] = useState<string | null>(null);
  const [intentMap, setIntentMap] = useState<Record<string, Intent>>({});

  const setIntent = (skillName: string, intent: Intent) =>
    setIntentMap(prev => ({ ...prev, [skillName]: intent }));

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const topRiskySkills = [...state.skillBreakdown]
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 3);

  const fallbackSkills = [
    { id: 1001, name: 'Data entry', category: 'Technical', riskScore: 97, trend: 'rising' as const },
    { id: 1002, name: 'Spreadsheet modelling', category: 'Technical', riskScore: 84, trend: 'rising' as const },
    { id: 1003, name: 'Market research', category: 'Analytical', riskScore: 83, trend: 'rising' as const },
  ];

  const isUsingFallback = topRiskySkills.length === 0;
  const skillsToShow = isUsingFallback ? fallbackSkills : topRiskySkills;

  const totalHours = skillsToShow.reduce((sum, s) => {
    const courses = getCoursesForSkill(s.name);
    return sum + courses.reduce((acc, c) => acc + parseInt(c.duration), 0);
  }, 0);

  const jobRoleRoadmap = getJobRoleRoadmap(state.jobId || state.jobTitle);
  const currentRoadmap: RoadmapPhase[] | null = jobRoleRoadmap;
  const score = state.skillRiskScore ?? state.jobRiskScore;

  const handleStartWeek1 = () => {
    const startDate = new Date();
    const weekGoals = currentRoadmap ? currentRoadmap[0].milestones : skillsToShow.slice(0, 1).map(s => `Start upskilling in ${s.name}`);
    localStorage.setItem('hp_roadmap_start', JSON.stringify({
      startDate,
      weekGoals,
      jobId: state.jobId || state.jobTitle,
      score,
    }));
    showToast('Week 1 goals saved! Check back in 7 days to track progress.');
  };

  return (
    <div style={{ padding: '40px 0', maxWidth: 900, margin: '0 auto', position: 'relative' }}>
      {toast && (
        <div style={{
          position: 'fixed', top: 24, right: 24, zIndex: 1000,
          background: '#1a2a1a', border: '1px solid var(--emerald)',
          borderRadius: 10, padding: '12px 20px',
          color: 'var(--emerald)', fontFamily: 'var(--mono)', fontSize: '0.85rem',
          boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
          maxWidth: 360,
        }}>
          ✓ {toast}
        </div>
      )}

      <div className="reveal" style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{ width: 4, height: 32, background: 'var(--yellow)', borderRadius: 2 }} />
          <h2 style={{ fontFamily: 'var(--mono)', fontSize: '1.5rem', color: 'var(--yellow)' }}>
            90-Day Upskilling Roadmap
          </h2>
        </div>
        <p style={{ color: 'var(--text2)', fontSize: '0.9rem', marginLeft: 16 }}>
          {jobRoleRoadmap
            ? `Role-specific roadmap for your position. Total estimated time: ${currentRoadmap?.reduce((t, p) => t + p.courses.reduce((a, c) => a + parseInt(c.duration), 0), 0) || 0} hours.`
            : `Personalised plan targeting your ${skillsToShow.length} highest-risk skills. Total estimated time: ${totalHours} hours.`
          }
        </p>
      </div>

      {isUsingFallback && (
        <div style={{
          padding: '14px 18px',
          border: '1px solid rgba(251,191,36,0.3)',
          borderRadius: 10,
          background: 'rgba(251,191,36,0.08)',
          color: '#FCD34D',
          fontSize: '0.875rem',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
        }}>
          <span>⚠ Your roadmap is using example skills.</span>
          <button
            onClick={() => onNavigate?.('skill-risk')}
            style={{ background: 'none', border: '1px solid rgba(251,191,36,0.5)', color: '#FCD34D', borderRadius: 6, padding: '4px 12px', fontFamily: 'var(--mono)', fontSize: '0.75rem', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.04em' }}
          >
            Skill Risk Calculator →
          </button>
          <span style={{ color: 'rgba(251,191,36,0.7)', fontSize: '0.8rem' }}>for a fully personalised plan.</span>
        </div>
      )}

      {jobRoleRoadmap && (
        <div style={{ marginBottom: 36 }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--yellow)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>Role-Specific Roadmap</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {jobRoleRoadmap.map((phase, pi) => {
              const isOpen = expandedPhase === pi;
              return (
                <div key={pi} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(251,191,36,0.2)', borderRadius: 12, overflow: 'hidden' }}>
                  <div
                    onClick={() => setExpandedPhase(isOpen ? null : pi)}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', cursor: 'pointer' }}
                  >
                    <div>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--yellow)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{phase.phase} · {phase.weeks}</div>
                      <div style={{ color: 'var(--text)', fontWeight: 600 }}>{phase.focus}</div>
                    </div>
                    <div style={{ color: 'var(--text2)', transition: 'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'rotate(0)' }}>▾</div>
                  </div>
                  {isOpen && (
                    <div style={{ padding: '0 20px 20px', borderTop: '1px solid rgba(251,191,36,0.1)' }}>
                      <div style={{ paddingTop: 16, marginBottom: 12 }}>
                        <div style={{ fontFamily: 'var(--mono)', fontSize: '0.65rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Week Goals</div>
                        {phase.milestones.map((m, mi) => (
                          <div key={mi} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 6 }}>
                            <span style={{ color: 'var(--yellow)', marginTop: 2 }}>◇</span>
                            <span style={{ color: 'var(--text2)', fontSize: '0.8rem' }}>{m}</span>
                          </div>
                        ))}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {phase.courses.map((course: Course, ci: number) => (
                          <div key={ci} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                            <div style={{ flex: 1, minWidth: 200 }}>
                              <div style={{ color: 'var(--text)', fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>{course.title}</div>
                              <div style={{ color: 'var(--text2)', fontSize: '0.8rem', marginBottom: 6 }}>{course.description}</div>
                              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                                <span style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)' }}>📚 {course.provider}</span>
                                <span style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)' }}>⏱ {course.duration}</span>
                                <span style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--emerald)' }}>↑ {course.skillImpact}</span>
                                {course.difficulty && (
                                  <span style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)', letterSpacing: '0.05em' }} title={course.difficulty}>
                                    {getDifficultyDots(course.difficulty)}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
                              <div style={{ fontFamily: 'var(--mono)', fontSize: '1rem', color: 'var(--text)', fontWeight: 600 }}>{course.price}</div>
                              <a href={course.affiliateUrl} target="_blank" rel="noopener noreferrer" style={{ background: 'var(--violet)', color: 'white', textDecoration: 'none', borderRadius: 6, padding: '6px 14px', fontFamily: 'var(--mono)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                Enrol →
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!jobRoleRoadmap && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 36 }}>
          {skillsToShow.map((skill, i) => {
            const { label, cssVar } = getRiskLabel(skill.riskScore);
            const courses = getCoursesForSkill(skill.name);
            const isExpanded = expandedSkill === skill.name;

            return (
              <div key={skill.id} style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${cssVar}40`, borderRadius: 12, overflow: 'hidden' }}>
                <div
                  onClick={() => setExpandedSkill(isExpanded ? null : skill.name)}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', cursor: 'pointer' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: `${cssVar}20`, border: `1px solid ${cssVar}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--mono)', fontSize: '0.8rem', color: cssVar, fontWeight: 700 }}>{i + 1}</div>
                    <div>
                      <div style={{ color: 'var(--text)', fontWeight: 600, fontSize: '1rem' }}>{skill.name}</div>
                      <div style={{ color: 'var(--text2)', fontSize: '0.8rem', marginTop: 2 }}>{skill.category} · {courses.length} courses available</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: '1.4rem', fontWeight: 700, color: cssVar }}>{skill.riskScore}</div>
                      <div style={{ fontSize: '0.7rem', color: cssVar }}>{label}</div>
                    </div>
                    <div style={{ color: 'var(--text2)', fontSize: '1.2rem', transition: 'transform 0.2s', transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)' }}>▾</div>
                  </div>
                </div>

                {isExpanded && (
                  <div style={{ borderTop: `1px solid ${cssVar}20`, padding: '0 24px 24px' }}>
                    <div style={{ paddingTop: 20 }}>
                      {intentMap[skill.name] == null ? (
                        <div style={{ textAlign: 'center', padding: '16px 0 8px' }}>
                          <div style={{ color: 'var(--text2)', fontSize: '0.8rem', marginBottom: 16 }}>
                            What's your goal for <strong style={{ color: 'var(--text)' }}>{skill.name}</strong>?
                          </div>
                          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button
                              onClick={() => setIntent(skill.name, 'protect')}
                              style={{ background: 'rgba(0,245,255,0.1)', border: '1px solid var(--cyan)', color: 'var(--cyan)', borderRadius: 8, padding: '10px 22px', fontFamily: 'var(--mono)', fontSize: '0.75rem', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                            >
                              🛡 Protect this skill
                            </button>
                            <button
                              onClick={() => setIntent(skill.name, 'pivot')}
                              style={{ background: 'rgba(251,191,36,0.1)', border: '1px solid var(--yellow)', color: 'var(--yellow)', borderRadius: 8, padding: '10px 22px', fontFamily: 'var(--mono)', fontSize: '0.75rem', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                            >
                              ↗ Pivot away from it
                            </button>
                          </div>
                        </div>
                      ) : intentMap[skill.name] === 'pivot' ? (
                        <div style={{ background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.25)', borderRadius: 10, padding: '18px 20px' }}>
                          <div style={{ color: 'var(--yellow)', fontFamily: 'var(--mono)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>↗ Pivot Strategy</div>
                          <p style={{ color: 'var(--text2)', fontSize: '0.82rem', lineHeight: 1.6, margin: '0 0 12px' }}>
                            Instead of competing with AI on <strong style={{ color: 'var(--text)' }}>{skill.name}</strong>, focus on roles that <em>govern, audit, and direct</em> AI output in this domain. Pair your existing knowledge with adjacent human skills — stakeholder management, strategic judgment, and ethical oversight.
                          </p>
                          <button
                            onClick={() => onNavigate?.('roadmap')}
                            style={{ background: 'none', border: '1px solid rgba(251,191,36,0.5)', color: 'var(--yellow)', borderRadius: 6, padding: '6px 14px', fontFamily: 'var(--mono)', fontSize: '0.7rem', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.04em' }}
                          >
                            See full roadmap →
                          </button>
                          <button
                            onClick={() => setIntent(skill.name, null)}
                            style={{ marginLeft: 10, background: 'none', border: 'none', color: 'var(--text2)', fontSize: '0.7rem', cursor: 'pointer', textDecoration: 'underline' }}
                          >
                            Change
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <div style={{ color: 'var(--cyan)', fontFamily: 'var(--mono)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>🛡 Protection roadmap</div>
                            <button
                              onClick={() => setIntent(skill.name, null)}
                              style={{ background: 'none', border: 'none', color: 'var(--text2)', fontSize: '0.7rem', cursor: 'pointer', textDecoration: 'underline' }}
                            >
                              Change goal
                            </button>
                          </div>
                          {courses.map((course: Course, ci: number) => (
                            <div key={ci} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '16px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                              <div style={{ flex: 1, minWidth: 200 }}>
                                <div style={{ color: 'var(--text)', fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>{course.title}</div>
                                <div style={{ color: 'var(--text2)', fontSize: '0.8rem', marginBottom: 6 }}>{course.description}</div>
                                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                                  <span style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)' }}>📚 {course.provider}</span>
                                  <span style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)' }}>⏱ {course.duration}</span>
                                  <span style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--emerald)' }}>↑ {course.skillImpact}</span>
                                  {course.difficulty && (
                                    <span style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)', letterSpacing: '0.05em' }} title={course.difficulty}>
                                      {getDifficultyDots(course.difficulty)}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
                                <div style={{ fontFamily: 'var(--mono)', fontSize: '1rem', color: 'var(--text)', fontWeight: 600 }}>{course.price}</div>
                                <a href={course.affiliateUrl} target="_blank" rel="noopener noreferrer" style={{ background: 'var(--violet)', color: 'white', textDecoration: 'none', borderRadius: 6, padding: '6px 14px', fontFamily: 'var(--mono)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                  Enrol →
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div style={{ textAlign: 'center' }}>
        <button
          onClick={handleStartWeek1}
          style={{ background: 'var(--yellow)', color: '#000', border: 'none', borderRadius: 8, padding: '12px 32px', fontFamily: 'var(--mono)', fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.08em' }}
        >
          Start Week 1 →
        </button>
        <div style={{ marginTop: 10, fontSize: '0.75rem', color: 'var(--text2)' }}>
          Saves your Week 1 goals locally. Check back in 7 days.
        </div>
      </div>
    </div>
  );
}
