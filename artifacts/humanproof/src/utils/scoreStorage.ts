// KEY_REGISTRY — all localStorage keys used by this app
// hp_score_history     : ScoreEntry[] — chronological score timeline
// hp_skill_selections  : WeightedSkill[] — persisted skill portfolio
// hp_roadmap_start     : { startDate, weekGoals, jobId, score } — roadmap start date
// hp_journal_entries   : JournalEntry[] — human edge journal
// hp_week1_started     : boolean string — roadmap started flag
// hp_digest_subscribed : JSON boolean — digest signup suppression
// hp_quiz_progress     : { answers, currentQuestion, timestamp } — quiz resume state
// hp_roadmap_progress  : RoadmapProgress — course completion tracking

export interface ScoreEntry {
  score: number;
  // plotScore: higher always = more AI-resilient
  // Risk scores are INVERTED: plotScore = 100 - riskScore
  // Human-index score is used directly (higher = more human = safer)
  // This means all three source types share a common "safety" Y-axis
  plotScore: number;
  source: 'job' | 'skill' | 'human-index';
  timestamp: number;
  dataVersion: string;
  appVersion: string;
}

const DATA_VERSION = '2026.1';

function getPlotScore(rawScore: number, source: 'job' | 'skill' | 'human-index'): number {
  return source === 'human-index' ? rawScore : 100 - rawScore;
}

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
  try {
    const history = JSON.parse(localStorage.getItem('hp_score_history') || '[]') as ScoreEntry[];
    if (!shouldSaveScore(score, source, history)) return;
    const entry: ScoreEntry = {
      score,
      plotScore: getPlotScore(score, source),
      source,
      timestamp: Date.now(),
      dataVersion: DATA_VERSION,
      appVersion: (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_APP_VERSION) || '1.0',
    };
    history.push(entry);
    localStorage.setItem('hp_score_history', JSON.stringify(history));
  } catch (err) {
    console.warn('[HumanProof] Failed to save score to localStorage:', err);
  }
};

export const getScoreHistory = (): ScoreEntry[] => {
  try {
    const raw = JSON.parse(localStorage.getItem('hp_score_history') || '[]') as any[];
    return raw.map(e => ({
      score: e.score ?? 0,
      plotScore: e.plotScore ?? (e.source === 'human-index' ? e.score : 100 - (e.score ?? 0)),
      source: e.source,
      timestamp: typeof e.timestamp === 'number' ? e.timestamp : new Date(e.timestamp).getTime(),
      dataVersion: e.dataVersion || '2025.0',
      appVersion: e.appVersion || '1.0',
    }));
  } catch (err) {
    console.warn('[HumanProof] Failed to read score history from localStorage:', err);
    return [];
  }
};

export interface DriftResult {
  change: number;
  direction: 'up' | 'down';
  previousDate: number;  // stored as timestamp for reliable formatting
  latest: number;
  previous: number;
  source: 'job' | 'skill' | 'human-index';
}

// Section 6.2 — Time-weighted drift thresholds, within same source only
// Cross-source comparisons (e.g. job risk → human index) are explicitly excluded
// to avoid meaningless drift numbers between incompatible score types.
export const getScoreDrift = (): DriftResult | null => {
  const history = getScoreHistory();
  if (history.length < 2) return null;

  const latest = history[history.length - 1];

  // Only compare to a previous entry of the SAME source — cross-source drift is misleading
  const previousSameSource = [...history]
    .slice(0, history.length - 1)
    .reverse()
    .find(e => e.source === latest.source);

  if (!previousSameSource) return null;
  const previous = previousSameSource;

  const change = Math.abs(latest.plotScore - previous.plotScore);
  const baseThreshold = ({ 'job': 4, 'skill': 6, 'human-index': 8 } as Record<string, number>)[latest.source] ?? 5;
  const ageHours = (Date.now() - previous.timestamp) / 3600000;
  const timeMultiplier = ageHours < 24 ? 0.75 : ageHours > 168 ? 1.25 : 1.0;
  const threshold = baseThreshold * timeMultiplier;

  if (change < threshold) return null;

  return {
    change,
    direction: latest.plotScore > previous.plotScore ? 'up' : 'down',
    previousDate: previous.timestamp,  // store raw timestamp — format at render time
    latest: latest.score,
    previous: previous.score,
    source: latest.source,
  };
};

export const getScoreHistory_raw = getScoreHistory;

export const getHistoryBySource = (source: 'job' | 'skill' | 'human-index'): ScoreEntry[] => {
  return getScoreHistory().filter(e => e.source === source);
};
