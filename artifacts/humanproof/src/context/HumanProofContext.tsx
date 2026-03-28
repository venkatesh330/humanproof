import { createContext, useContext, useReducer, ReactNode } from 'react';
import { saveScore } from '../utils/scoreStorage';

interface SkillEntry {
  id: number;
  name: string;
  category: string;
  riskScore: number;
  trend: string;
}

// 9A: Added roadmapStarted, skillIntents, quizAnswers fields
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

// 9C — cross-tab dependency warnings: returns missing upstream data for a given tab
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
  const [state, dispatch] = useReducer(reducer, defaultState);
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
