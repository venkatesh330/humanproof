import { createContext, useContext, useReducer, ReactNode } from 'react';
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
}

type Action =
  | { type: 'SET_JOB_RISK'; score: number; title: string; industry?: string }
  | { type: 'SET_SKILL_RISK'; score: number; skills: SkillEntry[]; breakdown: SkillEntry[] }
  | { type: 'SET_HUMAN_SCORE'; score: number; dimensions: Record<string, number> }
  | { type: 'SET_USER_NAME'; name: string }
  | { type: 'SET_ACTIVE_TAB'; tab: string }
  | { type: 'SET_JOB_ID'; payload: string };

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
    default:
      return state;
  }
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
