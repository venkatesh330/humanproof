import { useState } from 'react';
import { useHumanProof } from '../context/HumanProofContext';
import { getRiskLabel } from '../utils/riskCalculations';
import { getCoursesForSkill, Course } from '../data/courseDatabase';

const weekPlan = [
  { week: 'Weeks 1–2', focus: 'Audit & baseline', desc: 'Assess your current skill level in each target area. Complete the pre-course assessments.' },
  { week: 'Weeks 3–6', focus: 'Course 1 deep-dive', desc: 'Focus on your highest-risk skill. 3–4 hours per week. Take notes and apply concepts.' },
  { week: 'Weeks 7–10', focus: 'Course 2 parallel', desc: 'Start second skill course. Overlap with practical application projects at work.' },
  { week: 'Weeks 11–12', focus: 'Course 3 & integration', desc: 'Complete third course. Build one portfolio piece that showcases all three skills.' },
  { week: 'Week 13 (Final)', focus: 'Reassess & share', desc: 'Re-run your skill assessment. Share your score card to show your growth.' },
];

export default function UpskillingRoadmap() {
  const { state } = useHumanProof();
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);

  const topRiskySkills = [...state.skillBreakdown]
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 3);

  const fallbackSkills = [
    { id: 1001, name: 'Data entry', category: 'Technical', riskScore: 97, trend: 'rising' as const },
    { id: 1002, name: 'Spreadsheet modelling', category: 'Technical', riskScore: 84, trend: 'rising' as const },
    { id: 1003, name: 'Market research', category: 'Analytical', riskScore: 83, trend: 'rising' as const },
  ];

  const skillsToShow = topRiskySkills.length >= 1 ? topRiskySkills : fallbackSkills;
  const totalHours = skillsToShow.reduce((sum, s) => {
    const courses = getCoursesForSkill(s.name);
    return sum + courses.reduce((acc, c) => acc + parseInt(c.duration), 0);
  }, 0);

  return (
    <div style={{ padding: '40px 0', maxWidth: 900, margin: '0 auto' }}>
      <div className="reveal" style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{ width: 4, height: 32, background: 'var(--yellow)', borderRadius: 2 }} />
          <h2 style={{ fontFamily: 'var(--mono)', fontSize: '1.5rem', color: 'var(--yellow)' }}>
            90-Day Upskilling Roadmap
          </h2>
        </div>
        <p style={{ color: 'var(--text2)', fontSize: '0.9rem', marginLeft: 16 }}>
          Personalised plan targeting your {skillsToShow.length} highest-risk skills.
          Total estimated time: <strong style={{ color: 'var(--text)' }}>{totalHours} hours</strong>.
        </p>
      </div>

      {/* Skill Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 36 }}>
        {skillsToShow.map((skill, i) => {
          const { label, cssVar } = getRiskLabel(skill.riskScore);
          const courses = getCoursesForSkill(skill.name);
          const isExpanded = expandedSkill === skill.name;

          return (
            <div key={skill.id} style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${cssVar}40`, borderRadius: 12, overflow: 'hidden' }}>
              {/* Card Header */}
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

              {/* Course Expansion */}
              {isExpanded && (
                <div style={{ borderTop: `1px solid ${cssVar}20`, padding: '0 24px 24px' }}>
                  <div style={{ paddingTop: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {courses.map((course: Course, ci: number) => (
                      <div key={ci} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '16px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: 200 }}>
                          <div style={{ color: 'var(--text)', fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>{course.title}</div>
                          <div style={{ color: 'var(--text2)', fontSize: '0.8rem', marginBottom: 6 }}>{course.description}</div>
                          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                            <span style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)' }}>📚 {course.provider}</span>
                            <span style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)' }}>⏱ {course.duration}</span>
                            <span style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--emerald)' }}>↑ {course.skillImpact}</span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
                          <div style={{ fontFamily: 'var(--mono)', fontSize: '1rem', color: 'var(--text)', fontWeight: 600 }}>{course.price}</div>
                          <a
                            href={course.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ background: 'var(--violet)', color: 'white', textDecoration: 'none', borderRadius: 6, padding: '6px 14px', fontFamily: 'var(--mono)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}
                          >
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

      {/* 90-Day Timeline */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 12, padding: 24, marginBottom: 24 }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--yellow)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 20 }}>Week-by-Week 90-Day Plan</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {weekPlan.map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: 16, paddingBottom: i < weekPlan.length - 1 ? 20 : 0, position: 'relative' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, width: 24 }}>
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: i === 0 ? 'var(--yellow)' : 'rgba(255,255,255,0.15)', border: '2px solid var(--border2)', flexShrink: 0, marginTop: 4 }} />
                {i < weekPlan.length - 1 && <div style={{ width: 1, flex: 1, background: 'rgba(255,255,255,0.08)', marginTop: 4 }} />}
              </div>
              <div style={{ paddingBottom: i < weekPlan.length - 1 ? 4 : 0 }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--yellow)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>{item.week}</div>
                <div style={{ color: 'var(--text)', fontSize: '0.875rem', fontWeight: 500, marginBottom: 4 }}>{item.focus}</div>
                <div style={{ color: 'var(--text2)', fontSize: '0.8rem', lineHeight: 1.5 }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <button
          onClick={() => alert('Week 1 plan started! Check your email for your first assignment.')}
          style={{ background: 'var(--yellow)', color: '#000', border: 'none', borderRadius: 8, padding: '12px 32px', fontFamily: 'var(--mono)', fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.08em' }}
        >
          Start Week 1 →
        </button>
      </div>
    </div>
  );
}
