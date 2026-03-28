export interface ScoreEntry {
  score: number;
  plotScore: number;
  source: 'job' | 'skill' | 'human-index';
  timestamp: number;
}

function getPlotScore(rawScore: number, source: 'job' | 'skill' | 'human-index'): number {
  return source === 'human-index' ? rawScore : 100 - rawScore;
}

// 7B — Source-specific deduplication thresholds
// human-index=8 (quiz-based, granular), job-risk=4 (coarse), skill-risk=6 (medium)
const DEDUP_THRESHOLD: Record<'job' | 'skill' | 'human-index', number> = {
  'human-index': 8,
  'job': 4,
  'skill': 6,
};

function shouldSaveScore(
  newScore: number,
  source: 'job' | 'skill' | 'human-index',
  history: ScoreEntry[],
): boolean {
  const lastEntry = history
    .filter(e => e.source === source)
    .sort((a, b) => b.timestamp - a.timestamp)[0];
  if (!lastEntry) return true;
  const hoursAgo = (Date.now() - lastEntry.timestamp) / 3600000;
  const scoreDelta = Math.abs(newScore - lastEntry.score);
  const threshold = DEDUP_THRESHOLD[source];
  return hoursAgo > 24 || scoreDelta > threshold;
}

export const saveScore = (score: number, source: 'job' | 'skill' | 'human-index') => {
  const history = JSON.parse(localStorage.getItem('hp_score_history') || '[]') as ScoreEntry[];
  if (!shouldSaveScore(score, source, history)) return;
  const entry: ScoreEntry = {
    score,
    plotScore: getPlotScore(score, source),
    source,
    timestamp: Date.now(),
  };
  history.push(entry);
  localStorage.setItem('hp_score_history', JSON.stringify(history));
};

export const getScoreHistory = (): ScoreEntry[] => {
  const raw = JSON.parse(localStorage.getItem('hp_score_history') || '[]') as any[];
  return raw.map(e => ({
    score: e.score ?? 0,
    plotScore: e.plotScore ?? (e.source === 'human-index' ? e.score : 100 - (e.score ?? 0)),
    source: e.source,
    timestamp: typeof e.timestamp === 'number' ? e.timestamp : new Date(e.timestamp).getTime(),
  }));
};

export const getScoreDrift = () => {
  const history = getScoreHistory();
  if (history.length < 2) return null;
  const latest = history[history.length - 1].score;
  const previous = history[history.length - 2].score;
  return {
    change: latest - previous,
    direction: latest > previous ? 'increased' : 'decreased',
    previousDate: history[history.length - 2].timestamp,
    latest,
    previous,
  };
};

export const getHistoryBySource = (source: 'job' | 'skill' | 'human-index'): ScoreEntry[] => {
  return getScoreHistory().filter(e => e.source === source);
};
