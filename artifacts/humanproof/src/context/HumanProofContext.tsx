import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { saveScore } from '../utils/scoreStorage';

interface SkillEntry {
  id: number;
  name: string;
  category: string;
  riskScore: number;
  trend: string;
}

interface HumanProofState {
  jobRiskScore: number | null;
  jobTitle: string | null;
  jobId: string | null;
  skillRiskScore: number | null;
  selectedSkills: SkillEntry[];
  skillBreakdown: SkillEntry[];
  humanScore: number | null;
  humanDimensions: Record<string, number>;
  userName: string | null;
  industry: string | null;
  lastUpdated: string | null;
  activeToolTab: string;
  jobSpecificInsights: any[] | null;
  roadmapStartDate: string | null;
  assessmentTimestamp: number | null;
  roadmapStarted: boolean;
  skillIntents: Record<string, 'protect' | 'pivot'>;
  quizAnswers: Record<number, number>;
}

type Action =
  | { type: 'SET_JOB_RISK'; score: number; title: string; industry?: string }
  | { type: 'SET_SKILL_RISK'; score: number; skills: SkillEntry[]; breakdown: SkillEntry[] }
  | { type: 'SET_HUMAN_SCORE'; score: number; dimensions: Record<string, number> }
  | { type: 'SET_USER_NAME'; name: string }
  | { type: 'SET_ACTIVE_TAB'; tab: string }
  | { type: 'SET_JOB_ID'; payload: string }
  | { type: 'SET_ROADMAP_STARTED'; startDate: string }
  | { type: 'SET_SKILL_INTENTS'; intents: Record<string, 'protect' | 'pivot'> }
  | { type: 'SET_QUIZ_ANSWERS'; answers: Record<number, number> };

const defaultState: HumanProofState = {
  jobRiskScore: null,
  jobTitle: null,
  jobId: null,
  skillRiskScore: null,
  selectedSkills: [],
  skillBreakdown: [],
  humanScore: null,
  humanDimensions: {},
  userName: null,
  industry: null,
  lastUpdated: null,
  activeToolTab: 'job-risk',
  jobSpecificInsights: null,
  roadmapStartDate: null,
  assessmentTimestamp: null,
  roadmapStarted: false,
  skillIntents: {},
  quizAnswers: {},
};

const STATE_STORAGE_KEY = 'hp_context_state';

function loadPersistedState(): Partial<HumanProofState> {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return {
      jobRiskScore: parsed.jobRiskScore ?? null,
      jobTitle: parsed.jobTitle ?? null,
      jobId: parsed.jobId ?? null,
      skillRiskScore: parsed.skillRiskScore ?? null,
      skillBreakdown: Array.isArray(parsed.skillBreakdown) ? parsed.skillBreakdown : [],
      selectedSkills: Array.isArray(parsed.selectedSkills) ? parsed.selectedSkills : [],
      humanScore: parsed.humanScore ?? null,
      humanDimensions: parsed.humanDimensions && typeof parsed.humanDimensions === 'object' ? parsed.humanDimensions : {},
      userName: parsed.userName ?? null,
      industry: parsed.industry ?? null,
      lastUpdated: parsed.lastUpdated ?? null,
      assessmentTimestamp: parsed.assessmentTimestamp ?? null,
    };
  } catch {
    return {};
  }
}

function saveToStorage(state: HumanProofState) {
  try {
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify({
      jobRiskScore: state.jobRiskScore,
      jobTitle: state.jobTitle,
      jobId: state.jobId,
      skillRiskScore: state.skillRiskScore,
      skillBreakdown: state.skillBreakdown,
      selectedSkills: state.selectedSkills,
      humanScore: state.humanScore,
      humanDimensions: state.humanDimensions,
      userName: state.userName,
      industry: state.industry,
      lastUpdated: state.lastUpdated,
      assessmentTimestamp: state.assessmentTimestamp,
    }));
  } catch (err) {
    console.warn('[HumanProof] Failed to persist state to localStorage:', err);
  }
}

function reducer(state: HumanProofState, action: Action): HumanProofState {
  switch (action.type) {
    case 'SET_JOB_RISK':
      saveScore(action.score, 'job');
      return {
        ...state,
        jobRiskScore: action.score,
        jobTitle: action.title,
        industry: action.industry ?? state.industry,
        lastUpdated: new Date().toISOString(),
        assessmentTimestamp: Date.now(),
      };
    case 'SET_SKILL_RISK':
      saveScore(action.score, 'skill');
      return {
        ...state,
        skillRiskScore: action.score,
        selectedSkills: action.skills,
        skillBreakdown: action.breakdown,
        lastUpdated: new Date().toISOString(),
        assessmentTimestamp: Date.now(),
      };
    case 'SET_HUMAN_SCORE':
      saveScore(action.score, 'human-index');
      return {
        ...state,
        humanScore: action.score,
        humanDimensions: action.dimensions,
        lastUpdated: new Date().toISOString(),
        assessmentTimestamp: Date.now(),
      };
    case 'SET_USER_NAME':
      return { ...state, userName: action.name };
    case 'SET_ACTIVE_TAB':
      return { ...state, activeToolTab: action.tab };
    case 'SET_JOB_ID':
      return { ...state, jobId: action.payload };
    case 'SET_ROADMAP_STARTED':
      return { ...state, roadmapStarted: true, roadmapStartDate: action.startDate };
    case 'SET_SKILL_INTENTS':
      return { ...state, skillIntents: action.intents };
    case 'SET_QUIZ_ANSWERS':
      return { ...state, quizAnswers: action.answers };
    default:
      return state;
  }
}

export function getMissingDependencies(state: HumanProofState, tab: string): string[] {
  const missing: string[] = [];
  if (tab === 'roadmap') {
    if (state.skillRiskScore === null && state.jobRiskScore === null) {
      missing.push('Complete the Skill Risk or Job Risk calculator for a personalised roadmap');
    }
  }
  if (tab === 'forecast') {
    if (state.jobRiskScore === null && state.skillRiskScore === null) {
      missing.push('Complete a risk calculator to personalise your forecast');
    }
  }
  if (tab === 'share') {
    if (state.humanScore === null && state.jobRiskScore === null && state.skillRiskScore === null) {
      missing.push('Complete at least one assessment to generate your score card');
    }
  }
  if (tab === 'progress') {
    if (state.jobRiskScore === null && state.skillRiskScore === null && state.humanScore === null) {
      missing.push('Complete at least one assessment to start tracking your progress');
    }
  }
  return missing;
}

interface HumanProofContextValue {
  state: HumanProofState;
  dispatch: React.Dispatch<Action>;
}

const HumanProofContext = createContext<HumanProofContextValue | null>(null);

export function HumanProofProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { ...defaultState, ...loadPersistedState() });

  useEffect(() => {
    saveToStorage(state);
  }, [
    state.jobRiskScore, state.skillRiskScore, state.humanScore,
    state.userName, state.skillBreakdown, state.humanDimensions,
    state.industry, state.jobTitle, state.jobId, state.lastUpdated,
  ]);

  return (
    <HumanProofContext.Provider value={{ state, dispatch }}>
      {children}
    </HumanProofContext.Provider>
  );
}

export function useHumanProof() {
  const ctx = useContext(HumanProofContext);
  if (!ctx) throw new Error('useHumanProof must be used within HumanProofProvider');
  return ctx;
}
