// Unified risk label thresholds — used consistently across all tools
// These align with riskEngine.ts getRiskLabelFull() for consistent UX
export const getRiskLabel = (score: number): { label: string; color: string; cssVar: string } => {
  if (score >= 80) return { label: 'Critical', color: 'red', cssVar: 'var(--red)' };
  if (score >= 65) return { label: 'High Risk', color: 'orange', cssVar: 'var(--orange)' };
  if (score >= 50) return { label: 'Moderate', color: 'yellow', cssVar: 'var(--yellow)' };
  if (score >= 35) return { label: 'Low-Moderate', color: 'cyan', cssVar: 'var(--cyan)' };
  return { label: 'Low Risk', color: 'green', cssVar: 'var(--emerald)' };
};

export const projectRisk = (currentScore: number, years: number, scenarioFactor = 1.0): number => {
  const accelerationFactor = currentScore > 70 ? 1.4 : currentScore > 40 ? 1.15 : 1.04;
  return Math.min(99, Math.round(currentScore * Math.pow(accelerationFactor * scenarioFactor, years / 3)));
};

export const scenarios = {
  optimistic: { factor: 0.85, label: 'If you upskill actively', color: 'var(--emerald)' },
  base: { factor: 1.0, label: 'Current trajectory', color: 'var(--text2)' },
  pessimistic: { factor: 1.2, label: 'If AI adoption accelerates', color: 'var(--red)' },
};

// Smooth percentile statements without discontinuity at bracket boundaries.
// At score=64 → "more resilient than 46%" and at score=65 → "facing more pressure than 55%"
// The flip in framing at 65 is intentional (that's the high-risk threshold),
// and the numbers are calibrated to be close on either side of the boundary.
export const getPercentileStatement = (score: number): string => {
  if (score >= 85) return 'Your role faces more AI pressure than 90% of the global workforce';
  if (score >= 65) {
    const pct = Math.min(89, Math.round(55 + (score - 65) * 1.7));
    return `Your role faces more AI pressure than ${pct}% of the global workforce`;
  }
  if (score >= 40) {
    // At score=64: 45 + 1 = 46%. At score=40: 45 + 25 = 70%
    const pct = Math.min(75, Math.round(45 + (65 - score) * 1.04));
    return `Your role is more resilient than ${pct}% of the global workforce`;
  }
  // At score=39: 70 + 0.75 = 70.75 ≈ 71%
  const pct = Math.min(90, Math.round(70 + (40 - score) * 0.75));
  return `Your role is more resilient than ${pct}% of the global workforce`;
};
