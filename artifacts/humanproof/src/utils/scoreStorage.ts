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
  dataVersion: string;   // Section 8.1 — data version tag for calibration tracking
  appVersion: string;    // Section 8.1 — app version
}

const DATA_VERSION = '2026.1';

function getPlotScore(rawScore: number, source: 'job' | 'skill' | 'human-index'): number {
  // plotScore inversion: human-index used directly, risk scores inverted
  // Higher plotScore ALWAYS means more AI-resilient, regardless of source
  return source === 'human-index' ? rawScore : 100 - rawScore;
}

// Deduplication thresholds per source type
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
  // Section 8.1 — tag each entry with data version for future recalibration identification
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
};

export const getScoreHistory = (): ScoreEntry[] => {
  const raw = JSON.parse(localStorage.getItem('hp_score_history') || '[]') as any[];
  return raw.map(e => ({
    score: e.score ?? 0,
    plotScore: e.plotScore ?? (e.source === 'human-index' ? e.score : 100 - (e.score ?? 0)),
    source: e.source,
    timestamp: typeof e.timestamp === 'number' ? e.timestamp : new Date(e.timestamp).getTime(),
    dataVersion: e.dataVersion || '2025.0',
    appVersion: e.appVersion || '1.0',
  }));
};

export interface DriftResult {
  change: number;
  direction: 'up' | 'down';
  previousDate: string;
  latest: number;
  previous: number;
}

// Section 6.2 — Time-weighted drift thresholds
// Base thresholds are calibrated to each score type's range
// Multiplied by time factor: recent drift is more significant, old drift less so
export const getScoreDrift = (): DriftResult | null => {
  const history = getScoreHistory();
  if (history.length < 2) return null;

  const latest = history[history.length - 1];
  const previous = history[history.length - 2];
  const change = Math.abs(latest.plotScore - previous.plotScore);

  const baseThreshold = ({ 'job': 4, 'skill': 6, 'human-index': 8 } as Record<string, number>)[latest.source] ?? 5;
  const ageHours = (Date.now() - previous.timestamp) / 3600000;
  // Recent drift (< 24h) is more sensitive (lower threshold × 0.75)
  // Old drift (> 7 days) is less sensitive (higher threshold × 1.25)
  const timeMultiplier = ageHours < 24 ? 0.75 : ageHours > 168 ? 1.25 : 1.0;
  const threshold = baseThreshold * timeMultiplier;

  if (change < threshold) return null;

  return {
    change,
    direction: latest.plotScore > previous.plotScore ? 'up' : 'down',
    previousDate: new Date(previous.timestamp).toLocaleDateString(),
    latest: latest.score,
    previous: previous.score,
  };
};

// Legacy getScoreDrift return shape (kept for backward compat with banner)
export const getScoreDriftLegacy = () => {
  const drift = getScoreDrift();
  if (!drift) return null;
  return {
    change: drift.direction === 'up' ? drift.change : -drift.change,
    direction: drift.direction === 'up' ? 'increased' : 'decreased',
    previousDate: new Date(drift.previousDate).getTime(),
    latest: drift.latest,
    previous: drift.previous,
  };
};

export const getScoreHistory_raw = getScoreHistory;

export const getHistoryBySource = (source: 'job' | 'skill' | 'human-index'): ScoreEntry[] => {
  return getScoreHistory().filter(e => e.source === source);
};
