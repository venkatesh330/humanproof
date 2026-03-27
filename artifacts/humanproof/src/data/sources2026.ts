export interface ResearchSource {
  name: string;
  url: string;
  key_finding: string;
}

export const RESEARCH_SOURCES_2026: ResearchSource[] = [
  {
    name: 'WEF Future of Jobs Report 2025',
    url: 'https://www.weforum.org/publications/the-future-of-jobs-report-2025/',
    key_finding: '23% of all jobs face high disruption; 78M new roles expected by 2030',
  },
  {
    name: 'McKinsey Global Institute: The State of AI 2024',
    url: 'https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai',
    key_finding: 'GenAI could automate 70% of knowledge worker tasks by 2030',
  },
  {
    name: 'Anthropic Economic Index 2025',
    url: 'https://www.anthropic.com/news/the-anthropic-economic-index',
    key_finding: '36% of occupations use Claude for >25% of tasks; substitution > augmentation in computer science',
  },
  {
    name: 'Goldman Sachs AI Jobs Report 2024',
    url: 'https://www.goldmansachs.com/intelligence/pages/generative-ai-could-raise-global-gdp-by-7-percent.html',
    key_finding: '300M full-time jobs exposed globally; 2/3 of US jobs have partial AI exposure',
  },
  {
    name: 'LinkedIn AI Jobs Outlook 2025',
    url: 'https://economicgraph.linkedin.com/research/future-of-work-report-ai',
    key_finding: '68% of skill requirements changing; AI literacy now in top 5 skills for most roles',
  },
  {
    name: 'MIT Work of the Future 2024',
    url: 'https://workofthefuture.mit.edu/',
    key_finding: 'Task decomposability — not job category — is the primary predictor of AI substitution',
  },
  {
    name: 'NBER: Generative AI at Work 2024',
    url: 'https://www.nber.org/papers/w31161',
    key_finding: 'AI assistance raises productivity 14% avg but reduces skill premium for low-experience workers by 34%',
  },
  {
    name: 'Oxford Future of Work Institute 2025',
    url: 'https://www.oxfordmartin.ox.ac.uk/future-of-work/',
    key_finding: 'Updated automation probability estimates: 47% of US occupations at high risk (revised up from 2013 baseline)',
  },
];
