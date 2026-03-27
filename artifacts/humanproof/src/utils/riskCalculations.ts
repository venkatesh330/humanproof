export const getRiskLabel = (score: number): { label: string; color: string; cssVar: string } => {
  if (score >= 85) return { label: 'Critical', color: 'red', cssVar: 'var(--red)' };
  if (score >= 65) return { label: 'At Risk', color: 'orange', cssVar: 'var(--orange)' };
  if (score >= 40) return { label: 'Moderate', color: 'yellow', cssVar: 'var(--yellow)' };
  return { label: 'Safe', color: 'green', cssVar: 'var(--emerald)' };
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

export const getPercentileStatement = (score: number): string => {
  if (score >= 85) return 'More exposed than 90% of workers globally';
  if (score >= 65) return `More exposed than ${Math.round(55 + (score - 65) * 1.4)}% of workers globally`;
  if (score >= 40) return `More human-proof than ${Math.round(40 + (65 - score) * 1.3)}% of workers globally`;
  return `More human-proof than ${Math.round(75 + (40 - score) * 0.8)}% of workers globally`;
};
