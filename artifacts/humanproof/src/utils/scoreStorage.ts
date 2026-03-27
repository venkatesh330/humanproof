export interface ScoreEntry {
  score: number;
  source: 'job' | 'skill' | 'human-index';
  timestamp: string;
}

export const saveScore = (score: number, source: 'job' | 'skill' | 'human-index') => {
  const entry: ScoreEntry = {
    score,
    source,
    timestamp: new Date().toISOString(),
  };
  const history = JSON.parse(localStorage.getItem('hp_score_history') || '[]') as ScoreEntry[];
  history.push(entry);
  localStorage.setItem('hp_score_history', JSON.stringify(history));
};

export const getScoreHistory = (): ScoreEntry[] => {
  return JSON.parse(localStorage.getItem('hp_score_history') || '[]') as ScoreEntry[];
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
