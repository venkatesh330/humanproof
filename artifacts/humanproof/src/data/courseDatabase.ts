export type CourseDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface Course {
  title: string;
  provider: string;
  duration: string;
  price: string;
  affiliateUrl: string;
  skillImpact: string;
  description: string;
  difficulty?: CourseDifficulty;
}

export interface RoadmapPhase {
  phase: string;
  weeks: string;
  focus: string;
  milestones: string[];
  courses: Course[];
}

export function getDifficultyDots(difficulty: CourseDifficulty): string {
  switch (difficulty) {
    case 'beginner': return '○○○';
    case 'intermediate': return '●○○';
    case 'advanced': return '●●○';
    case 'expert': return '●●●';
  }
}

export const courseDatabase: Record<string, Course[]> = {
  'Data entry': [
    { title: 'Power Automate for Business', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/learn/power-automate', skillImpact: '+12 safety points', description: 'Learn to automate repetitive tasks instead of doing them', difficulty: 'beginner' },
    { title: 'RPA with UiPath', provider: 'Udemy', duration: '10 hours', price: '$19', affiliateUrl: 'https://udemy.com/course/rpa-uipath', skillImpact: '+10 safety points', description: 'Build robots that do data entry for you', difficulty: 'intermediate' },
  ],
  'Financial modelling': [
    { title: 'Advanced Financial Modelling', provider: 'LinkedIn Learning', duration: '12 hours', price: '$39', affiliateUrl: 'https://linkedin.com/learning/financial-modelling', skillImpact: '+9 safety points', description: 'Move from execution to strategic interpretation', difficulty: 'advanced' },
    { title: 'FP&A Strategy Course', provider: 'CFI', duration: '15 hours', price: '$59', affiliateUrl: 'https://corporatefinanceinstitute.com', skillImpact: '+11 safety points', description: 'Learn strategic finance beyond spreadsheets', difficulty: 'advanced' },
  ],
  'Bookkeeping': [
    { title: 'Accounting Technology & AI Tools', provider: 'Coursera', duration: '6 hours', price: '$39', affiliateUrl: 'https://coursera.org/accounting-ai', skillImpact: '+15 safety points', description: 'Pivot from bookkeeping to AI-augmented accounting', difficulty: 'beginner' },
    { title: 'CFO Essentials', provider: 'LinkedIn Learning', duration: '8 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/cfo', skillImpact: '+12 safety points', description: 'Develop strategic finance capabilities', difficulty: 'intermediate' },
  ],
  'Tax preparation': [
    { title: 'Tax Strategy & Planning', provider: 'Udemy', duration: '9 hours', price: '$24', affiliateUrl: 'https://udemy.com/tax-strategy', skillImpact: '+14 safety points', description: 'Move from compliance to strategy', difficulty: 'intermediate' },
    { title: 'AI in Tax & Accounting', provider: 'Coursera', duration: '7 hours', price: '$49', affiliateUrl: 'https://coursera.org/ai-tax', skillImpact: '+10 safety points', description: 'Lead AI adoption in tax functions', difficulty: 'beginner' },
  ],
  'Legal research': [
    { title: 'Legal Technology & AI', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/legal-tech', skillImpact: '+13 safety points', description: 'Leverage AI tools rather than compete with them', difficulty: 'intermediate' },
    { title: 'Strategic Legal Counsel', provider: 'LinkedIn Learning', duration: '6 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/legal-counsel', skillImpact: '+9 safety points', description: 'Develop advisory skills beyond research', difficulty: 'intermediate' },
  ],
  'QA testing (manual)': [
    { title: 'Test Automation with Selenium', provider: 'Udemy', duration: '11 hours', price: '$19', affiliateUrl: 'https://udemy.com/selenium', skillImpact: '+18 safety points', description: 'Write code to test code — stay ahead of AI', difficulty: 'intermediate' },
    { title: 'AI Testing Strategies', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/ai-testing', skillImpact: '+14 safety points', description: 'Test AI systems — a growing critical role', difficulty: 'advanced' },
  ],
  'Market research': [
    { title: 'Consumer Psychology & Insights', provider: 'Coursera', duration: '10 hours', price: '$49', affiliateUrl: 'https://coursera.org/consumer-insights', skillImpact: '+11 safety points', description: 'Go beyond data collection to human insight', difficulty: 'intermediate' },
    { title: 'Strategic Market Analysis', provider: 'LinkedIn Learning', duration: '7 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/market-analysis', skillImpact: '+9 safety points', description: 'Interpret and act on research, not just collect it', difficulty: 'beginner' },
  ],
  'Spreadsheet modelling': [
    { title: 'Python for Data Analysis', provider: 'Coursera', duration: '20 hours', price: '$49', affiliateUrl: 'https://coursera.org/python-data', skillImpact: '+16 safety points', description: 'Graduate from Excel to code-based analysis', difficulty: 'intermediate' },
    { title: 'Business Intelligence with Power BI', provider: 'Udemy', duration: '12 hours', price: '$19', affiliateUrl: 'https://udemy.com/powerbi', skillImpact: '+12 safety points', description: 'Build dashboards that communicate insight', difficulty: 'beginner' },
  ],
  'Social media content': [
    { title: 'Brand Strategy & Identity', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/brand-strategy', skillImpact: '+15 safety points', description: 'Create strategy, not just content', difficulty: 'intermediate' },
    { title: 'Community-Led Growth', provider: 'LinkedIn Learning', duration: '5 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/community-growth', skillImpact: '+12 safety points', description: 'Build human communities, not just audiences', difficulty: 'beginner' },
  ],
  'Copywriting (ads)': [
    { title: 'Positioning & Messaging Strategy', provider: 'Coursera', duration: '7 hours', price: '$49', affiliateUrl: 'https://coursera.org/messaging', skillImpact: '+14 safety points', description: 'Move from writing to strategic positioning', difficulty: 'intermediate' },
    { title: 'Behavioural Economics for Marketers', provider: 'Udemy', duration: '9 hours', price: '$24', affiliateUrl: 'https://udemy.com/behavioural-economics', skillImpact: '+11 safety points', description: 'Apply human psychology to persuasion', difficulty: 'advanced' },
  ],
  'Database administration': [
    { title: 'Cloud Database Architecture', provider: 'Coursera', duration: '14 hours', price: '$49', affiliateUrl: 'https://coursera.org/cloud-db', skillImpact: '+13 safety points', description: 'Move from managing to architecting data systems', difficulty: 'advanced' },
    { title: 'Data Engineering with DBT', provider: 'Udemy', duration: '10 hours', price: '$24', affiliateUrl: 'https://udemy.com/dbt', skillImpact: '+10 safety points', description: 'Build pipelines, not just manage tables', difficulty: 'intermediate' },
  ],
  'Graphic design (templates)': [
    { title: 'Brand Identity Design', provider: 'LinkedIn Learning', duration: '9 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/brand-identity', skillImpact: '+17 safety points', description: 'Create original brands, not templated content', difficulty: 'intermediate' },
    { title: 'Creative Direction Fundamentals', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/creative-direction', skillImpact: '+14 safety points', description: 'Lead creative vision rather than execute it', difficulty: 'advanced' },
  ],
  'Video editing': [
    { title: 'Video Strategy & Storytelling', provider: 'LinkedIn Learning', duration: '6 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/video-strategy', skillImpact: '+12 safety points', description: 'Move from technical editing to narrative direction', difficulty: 'intermediate' },
    { title: 'Documentary & Brand Film Making', provider: 'Udemy', duration: '11 hours', price: '$19', affiliateUrl: 'https://udemy.com/documentary', skillImpact: '+10 safety points', description: 'Human-centred storytelling that AI cannot replicate', difficulty: 'advanced' },
  ],
  'Report generation': [
    { title: 'Executive Communication', provider: 'LinkedIn Learning', duration: '5 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/exec-communication', skillImpact: '+18 safety points', description: 'Translate data into executive decisions', difficulty: 'intermediate' },
    { title: 'Data Storytelling', provider: 'Coursera', duration: '7 hours', price: '$49', affiliateUrl: 'https://coursera.org/data-storytelling', skillImpact: '+14 safety points', description: 'Make data mean something to humans', difficulty: 'beginner' },
  ],
  'IT support': [
    { title: 'Cloud Solutions Architecture', provider: 'Coursera', duration: '16 hours', price: '$49', affiliateUrl: 'https://coursera.org/cloud-architecture', skillImpact: '+20 safety points', description: 'Build systems instead of fixing them', difficulty: 'advanced' },
    { title: 'Cybersecurity Fundamentals', provider: 'Udemy', duration: '12 hours', price: '$24', affiliateUrl: 'https://udemy.com/cybersecurity', skillImpact: '+16 safety points', description: 'Move into a human-critical security role', difficulty: 'intermediate' },
  ],
};

export const jobRoleRoadmaps: Record<string, RoadmapPhase[]> = {
  lawyer: [
    {
      phase: 'Phase 1',
      weeks: 'Weeks 1–3',
      focus: 'AI-Legal Supervision & Risk Mitigation',
      milestones: ['Audit which of your current tasks AI can perform', 'Identify 3 workflows to supervise vs. execute'],
      courses: [
        { title: 'Legal Technology & AI Supervision', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/legal-tech', skillImpact: '+15 safety points', description: 'Supervise AI legal tools ethically and effectively', difficulty: 'intermediate' },
        { title: 'AI Ethics for Legal Professionals', provider: 'LinkedIn Learning', duration: '6 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/ai-legal-ethics', skillImpact: '+10 safety points', description: 'Navigate ethical obligations in AI-augmented legal practice', difficulty: 'beginner' },
      ],
    },
    {
      phase: 'Phase 2',
      weeks: 'Weeks 4–8',
      focus: 'Trial Advocacy & Negotiation Mastery',
      milestones: ['Complete one mock trial', 'Lead a high-stakes negotiation', 'Document regulatory strategy wins'],
      courses: [
        { title: 'Advanced Trial Advocacy', provider: 'Harvard Law School', duration: '12 hours', price: '$199', affiliateUrl: 'https://harvardlaw.edu/trial-advocacy', skillImpact: '+22 safety points', description: 'Master courtroom skills AI cannot replicate', difficulty: 'expert' },
        { title: 'Negotiation Masterclass', provider: 'Coursera', duration: '10 hours', price: '$79', affiliateUrl: 'https://coursera.org/negotiation', skillImpact: '+18 safety points', description: 'Harvard PON-aligned frameworks for complex deal-making', difficulty: 'advanced' },
      ],
    },
    {
      phase: 'Phase 3',
      weeks: 'Weeks 9–12',
      focus: 'Regulatory Strategy & Thought Leadership',
      milestones: ['Publish one regulatory insight piece', 'Build client advisory practice', 'Join a professional ethics committee'],
      courses: [
        { title: 'Regulatory Affairs Strategy', provider: 'LinkedIn Learning', duration: '8 hours', price: '$39', affiliateUrl: 'https://linkedin.com/learning/regulatory-strategy', skillImpact: '+14 safety points', description: 'Own forward-looking regulatory positioning for clients', difficulty: 'advanced' },
        { title: 'Legal Leadership & Practice Development', provider: 'Udemy', duration: '6 hours', price: '$24', affiliateUrl: 'https://udemy.com/legal-leadership', skillImpact: '+12 safety points', description: 'Build an irreplaceable client-relationship practice', difficulty: 'intermediate' },
      ],
    },
  ],
  accountant: [
    {
      phase: 'Phase 1',
      weeks: 'Weeks 1–3',
      focus: 'AI-Augmented Accounting & Exit from Automation',
      milestones: ['Map which tasks are now automated', 'Identify pivot to strategic finance', 'Begin CFO shadowing or mentorship'],
      courses: [
        { title: 'AI in Accounting & Finance', provider: 'Coursera', duration: '7 hours', price: '$49', affiliateUrl: 'https://coursera.org/ai-finance', skillImpact: '+12 safety points', description: 'Lead AI adoption rather than be replaced by it', difficulty: 'beginner' },
        { title: 'CFO Essentials Programme', provider: 'CFI', duration: '15 hours', price: '$79', affiliateUrl: 'https://corporatefinanceinstitute.com/cfo', skillImpact: '+18 safety points', description: 'Build the strategic finance skills of a modern CFO', difficulty: 'intermediate' },
      ],
    },
    {
      phase: 'Phase 2',
      weeks: 'Weeks 4–8',
      focus: 'M&A Due Diligence & Complex Tax Strategy',
      milestones: ['Lead one financial due diligence project', 'Complete complex tax planning scenario', 'Build forensic analysis capability'],
      courses: [
        { title: 'M&A Financial Due Diligence', provider: 'LinkedIn Learning', duration: '10 hours', price: '$39', affiliateUrl: 'https://linkedin.com/learning/ma-due-diligence', skillImpact: '+20 safety points', description: 'Master the judgment-intensive core of deal advisory', difficulty: 'advanced' },
        { title: 'Complex Tax Strategy', provider: 'Udemy', duration: '12 hours', price: '$29', affiliateUrl: 'https://udemy.com/complex-tax', skillImpact: '+16 safety points', description: 'Own cross-border, estate and business tax strategy', difficulty: 'advanced' },
      ],
    },
    {
      phase: 'Phase 3',
      weeks: 'Weeks 9–12',
      focus: 'Forensic Accounting & Financial Leadership',
      milestones: ['Qualify for CFE designation', 'Present financial narrative to board', 'Build advisory client base'],
      courses: [
        { title: 'Forensic Accounting Fundamentals', provider: 'Coursera', duration: '9 hours', price: '$49', affiliateUrl: 'https://coursera.org/forensic-accounting', skillImpact: '+22 safety points', description: 'Fraud detection and financial investigation — high human judgment', difficulty: 'expert' },
        { title: 'Financial Storytelling for Executives', provider: 'LinkedIn Learning', duration: '6 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/financial-storytelling', skillImpact: '+14 safety points', description: 'Turn complex financials into board-level decisions', difficulty: 'intermediate' },
      ],
    },
  ],
  teacher: [
    {
      phase: 'Phase 1',
      weeks: 'Weeks 1–3',
      focus: 'Project-Based Learning & AI-Proof Pedagogy',
      milestones: ['Design one PBL unit', 'Integrate AI tools as student learning objects', 'Establish authentic assessment baseline'],
      courses: [
        { title: 'Project-Based Learning Design', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/pbl-design', skillImpact: '+15 safety points', description: 'Build learning experiences AI cannot replicate or assess', difficulty: 'intermediate' },
        { title: 'AI Literacy for Educators', provider: 'LinkedIn Learning', duration: '5 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/ai-educators', skillImpact: '+10 safety points', description: 'Lead AI integration in your classroom strategically', difficulty: 'beginner' },
      ],
    },
    {
      phase: 'Phase 2',
      weeks: 'Weeks 4–8',
      focus: 'Pastoral Care & Differentiated Learning',
      milestones: ['Complete pastoral care training', 'Implement differentiated learning plan for 3 students', 'Document wellbeing outcomes'],
      courses: [
        { title: 'Pastoral Care & Student Wellbeing', provider: 'Udemy', duration: '7 hours', price: '$19', affiliateUrl: 'https://udemy.com/pastoral-care', skillImpact: '+18 safety points', description: 'Build the irreplaceable human relationships that define great teaching', difficulty: 'beginner' },
        { title: 'Differentiated Instruction Masterclass', provider: 'Coursera', duration: '10 hours', price: '$49', affiliateUrl: 'https://coursera.org/differentiated-learning', skillImpact: '+16 safety points', description: 'Personalise learning in ways AI still cannot', difficulty: 'intermediate' },
      ],
    },
    {
      phase: 'Phase 3',
      weeks: 'Weeks 9–12',
      focus: 'Authentic Assessment & Educational Leadership',
      milestones: ['Design one authentic assessment portfolio', 'Present curriculum innovation to senior leadership', 'Mentor one colleague'],
      courses: [
        { title: 'Authentic Assessment Design', provider: 'LinkedIn Learning', duration: '6 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/authentic-assessment', skillImpact: '+20 safety points', description: 'Create assessments that measure human thinking, not AI recall', difficulty: 'advanced' },
        { title: 'Educational Leadership & Innovation', provider: 'Coursera', duration: '9 hours', price: '$49', affiliateUrl: 'https://coursera.org/edu-leadership', skillImpact: '+14 safety points', description: 'Lead curriculum transformation across your institution', difficulty: 'advanced' },
      ],
    },
  ],
  doctor: [
    {
      phase: 'Phase 1',
      weeks: 'Weeks 1–3',
      focus: 'Clinical AI Governance & Oversight',
      milestones: ['Audit which diagnostic tasks AI is performing in your dept', 'Define human oversight protocols', 'Complete AI safety training'],
      courses: [
        { title: 'Clinical AI Governance', provider: 'Coursera', duration: '8 hours', price: '$79', affiliateUrl: 'https://coursera.org/clinical-ai-governance', skillImpact: '+15 safety points', description: 'Own the governance layer over AI clinical decision support', difficulty: 'intermediate' },
        { title: 'Medical AI Ethics & Patient Safety', provider: 'LinkedIn Learning', duration: '6 hours', price: '$39', affiliateUrl: 'https://linkedin.com/learning/medical-ai-ethics', skillImpact: '+12 safety points', description: 'Navigate ethical duties as AI enters clinical practice', difficulty: 'beginner' },
      ],
    },
    {
      phase: 'Phase 2',
      weeks: 'Weeks 4–8',
      focus: 'Narrative Medicine & Shared Decision-Making',
      milestones: ['Complete one narrative medicine training', 'Implement SDM framework in 10+ consultations', 'Document patient outcomes'],
      courses: [
        { title: 'Narrative Medicine', provider: 'Columbia University', duration: '10 hours', price: '$149', affiliateUrl: 'https://narrativemedicine.org', skillImpact: '+22 safety points', description: 'The human art of medicine that AI cannot replicate', difficulty: 'expert' },
        { title: 'Shared Decision-Making in Practice', provider: 'Coursera', duration: '7 hours', price: '$49', affiliateUrl: 'https://coursera.org/shared-decision-making', skillImpact: '+18 safety points', description: 'Partner with patients in ways AI cannot', difficulty: 'intermediate' },
      ],
    },
    {
      phase: 'Phase 3',
      weeks: 'Weeks 9–12',
      focus: 'Ethics Consultation & Clinical Leadership',
      milestones: ['Join clinical ethics committee', 'Lead one ethics case consultation', 'Publish clinical insights piece'],
      courses: [
        { title: 'Clinical Ethics Consultation', provider: 'Udemy', duration: '8 hours', price: '$29', affiliateUrl: 'https://udemy.com/clinical-ethics', skillImpact: '+20 safety points', description: 'Lead the ethical judgments no algorithm can make', difficulty: 'advanced' },
        { title: 'Medical Leadership & Quality Improvement', provider: 'LinkedIn Learning', duration: '9 hours', price: '$39', affiliateUrl: 'https://linkedin.com/learning/medical-leadership', skillImpact: '+14 safety points', description: 'Build institutional influence as a clinical leader', difficulty: 'advanced' },
      ],
    },
  ],
  designer: [
    {
      phase: 'Phase 1',
      weeks: 'Weeks 1–3',
      focus: 'Art Direction & AI Output Curation',
      milestones: ['Build AI curation workflow', 'Define brand voice for 2 clients', 'Audit current templated work for replacement risk'],
      courses: [
        { title: 'Art Direction in the AI Era', provider: 'LinkedIn Learning', duration: '7 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/art-direction-ai', skillImpact: '+15 safety points', description: 'Direct what AI generates — become the curator, not the creator', difficulty: 'intermediate' },
        { title: 'Creative Direction Fundamentals', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/creative-direction', skillImpact: '+12 safety points', description: 'Lead creative vision across teams and campaigns', difficulty: 'intermediate' },
      ],
    },
    {
      phase: 'Phase 2',
      weeks: 'Weeks 4–8',
      focus: 'UX Research & Human-Centred Design',
      milestones: ['Complete 5 user interviews', 'Build research-led design case study', 'Present insights to stakeholders'],
      courses: [
        { title: 'UX Research Methods', provider: 'Coursera', duration: '12 hours', price: '$49', affiliateUrl: 'https://coursera.org/ux-research', skillImpact: '+20 safety points', description: 'Own the human understanding layer that AI cannot generate', difficulty: 'advanced' },
        { title: 'Design Systems & Brand Strategy', provider: 'Udemy', duration: '9 hours', price: '$24', affiliateUrl: 'https://udemy.com/design-systems', skillImpact: '+16 safety points', description: 'Create the scalable systems that govern AI design output', difficulty: 'intermediate' },
      ],
    },
    {
      phase: 'Phase 3',
      weeks: 'Weeks 9–12',
      focus: 'Design Leadership & Business Strategy',
      milestones: ['Lead design critique for junior team', 'Present design ROI to C-suite', 'Develop personal design leadership brand'],
      courses: [
        { title: 'Design Leadership Masterclass', provider: 'LinkedIn Learning', duration: '8 hours', price: '$39', affiliateUrl: 'https://linkedin.com/learning/design-leadership', skillImpact: '+22 safety points', description: 'Lead design strategy at organisational level', difficulty: 'expert' },
        { title: 'Brand Strategy for Designers', provider: 'Coursera', duration: '7 hours', price: '$49', affiliateUrl: 'https://coursera.org/brand-strategy-designers', skillImpact: '+15 safety points', description: 'Translate design vision into measurable business outcomes', difficulty: 'advanced' },
      ],
    },
  ],
  hr: [
    {
      phase: 'Phase 1',
      weeks: 'Weeks 1–3',
      focus: 'Talent Strategy & AI-Proof HR Functions',
      milestones: ['Audit which HR processes are automatable', 'Define human-only recruitment touchpoints', 'Identify culture-building gaps'],
      courses: [
        { title: 'Strategic HR Management', provider: 'Coursera', duration: '10 hours', price: '$49', affiliateUrl: 'https://coursera.org/strategic-hr', skillImpact: '+15 safety points', description: 'Move from HR operations to strategic people leadership', difficulty: 'intermediate' },
        { title: 'AI in HR: Tools & Governance', provider: 'LinkedIn Learning', duration: '6 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/ai-in-hr', skillImpact: '+10 safety points', description: 'Lead AI adoption in HR without being displaced by it', difficulty: 'beginner' },
      ],
    },
    {
      phase: 'Phase 2',
      weeks: 'Weeks 4–8',
      focus: 'ICF Coaching & Culture Building',
      milestones: ['Begin ICF coaching certification', 'Facilitate one culture workshop', 'Build OD intervention toolkit'],
      courses: [
        { title: 'ICF-Aligned Coaching Skills', provider: 'Coursera', duration: '14 hours', price: '$79', affiliateUrl: 'https://coursera.org/coaching-icf', skillImpact: '+22 safety points', description: 'Build a coaching practice that is irreplaceable by AI', difficulty: 'advanced' },
        { title: 'Organisational Culture Design', provider: 'Udemy', duration: '9 hours', price: '$29', affiliateUrl: 'https://udemy.com/culture-design', skillImpact: '+18 safety points', description: 'Build cultures that AI cannot diagnose or create', difficulty: 'intermediate' },
      ],
    },
    {
      phase: 'Phase 3',
      weeks: 'Weeks 9–12',
      focus: 'OD Certification & HR Leadership',
      milestones: ['Complete OD fundamentals certification', 'Design one org-wide transformation programme', 'Present people strategy to board'],
      courses: [
        { title: 'Organisation Development Fundamentals', provider: 'LinkedIn Learning', duration: '10 hours', price: '$39', affiliateUrl: 'https://linkedin.com/learning/od-fundamentals', skillImpact: '+20 safety points', description: 'Lead the systemic human interventions that transform organisations', difficulty: 'expert' },
        { title: 'HR Business Partnering at Executive Level', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/hr-business-partner', skillImpact: '+16 safety points', description: 'Own C-suite influence as a strategic people leader', difficulty: 'advanced' },
      ],
    },
  ],
  sales: [
    {
      phase: 'Phase 1',
      weeks: 'Weeks 1–3',
      focus: 'Strategic Account Management & AI-Augmented Outreach',
      milestones: ['Map accounts where human relationship is irreplaceable', 'Implement AI for prospecting/admin', 'Build executive stakeholder map for top 5 accounts'],
      courses: [
        { title: 'Strategic Account Management', provider: 'LinkedIn Learning', duration: '8 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/strategic-account-mgmt', skillImpact: '+15 safety points', description: 'Own the accounts where relationships drive revenue', difficulty: 'intermediate' },
        { title: 'AI-Powered Sales Workflows', provider: 'Udemy', duration: '6 hours', price: '$19', affiliateUrl: 'https://udemy.com/ai-sales', skillImpact: '+10 safety points', description: 'Use AI for admin so you can invest in human connection', difficulty: 'beginner' },
      ],
    },
    {
      phase: 'Phase 2',
      weeks: 'Weeks 4–8',
      focus: 'Executive Presence & Consultative Selling',
      milestones: ['Complete executive presence training', 'Run 5 discovery calls using consultative framework', 'Close one complex deal over $100k'],
      courses: [
        { title: 'Executive Presence Masterclass', provider: 'Coursera', duration: '7 hours', price: '$49', affiliateUrl: 'https://coursera.org/executive-presence', skillImpact: '+20 safety points', description: 'Command rooms in ways AI cannot simulate', difficulty: 'advanced' },
        { title: 'Consultative Selling Framework', provider: 'LinkedIn Learning', duration: '9 hours', price: '$39', affiliateUrl: 'https://linkedin.com/learning/consultative-selling', skillImpact: '+16 safety points', description: 'Become a trusted advisor, not just a vendor', difficulty: 'intermediate' },
      ],
    },
    {
      phase: 'Phase 3',
      weeks: 'Weeks 9–12',
      focus: 'Complex Negotiation & Enterprise Deal-Making',
      milestones: ['Complete Harvard-style negotiation training', 'Build personal deal-closing methodology', 'Document $500k+ deal playbook'],
      courses: [
        { title: 'Advanced Negotiation (Harvard PON)', provider: 'Coursera', duration: '10 hours', price: '$79', affiliateUrl: 'https://coursera.org/harvard-negotiation', skillImpact: '+25 safety points', description: 'Master the negotiation skills no AI can replicate in high stakes deals', difficulty: 'expert' },
        { title: 'Enterprise Sales Leadership', provider: 'Udemy', duration: '8 hours', price: '$24', affiliateUrl: 'https://udemy.com/enterprise-sales', skillImpact: '+18 safety points', description: 'Build the complex, multi-stakeholder close that AI cannot orchestrate', difficulty: 'advanced' },
      ],
    },
  ],
  marketing: [
    {
      phase: 'Phase 1',
      weeks: 'Weeks 1–3',
      focus: 'Brand Strategy & AI Content Operations',
      milestones: ['Audit which content types are now AI-generated', 'Build AI content QA workflow', 'Define brand voice that differentiates from AI output'],
      courses: [
        { title: 'Brand Strategy Fundamentals', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/brand-strategy', skillImpact: '+15 safety points', description: 'Own the brand thinking that governs what AI creates', difficulty: 'intermediate' },
        { title: 'AI Content Operations', provider: 'LinkedIn Learning', duration: '6 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/ai-content-ops', skillImpact: '+12 safety points', description: 'Build the AI curation layer that makes you irreplaceable', difficulty: 'beginner' },
      ],
    },
    {
      phase: 'Phase 2',
      weeks: 'Weeks 4–8',
      focus: 'Consumer Psychology & Cultural Insight',
      milestones: ['Complete consumer psychology module', 'Run one qualitative research study', 'Build cultural trend analysis for your brand'],
      courses: [
        { title: 'Consumer Psychology & Behavioural Economics', provider: 'Coursera', duration: '11 hours', price: '$49', affiliateUrl: 'https://coursera.org/consumer-psychology', skillImpact: '+20 safety points', description: 'Understand humans at a depth AI only approximates', difficulty: 'advanced' },
        { title: 'Cultural Trend Intelligence', provider: 'Udemy', duration: '7 hours', price: '$24', affiliateUrl: 'https://udemy.com/cultural-trends', skillImpact: '+16 safety points', description: 'Spot cultural shifts before AI models are trained on them', difficulty: 'intermediate' },
      ],
    },
    {
      phase: 'Phase 3',
      weeks: 'Weeks 9–12',
      focus: 'Crisis Communications & Marketing Leadership',
      milestones: ['Design crisis comms protocol for one scenario', 'Present brand strategy to C-suite', 'Build personal marketing thought leadership'],
      courses: [
        { title: 'Crisis Communications Masterclass', provider: 'LinkedIn Learning', duration: '8 hours', price: '$39', affiliateUrl: 'https://linkedin.com/learning/crisis-communications', skillImpact: '+22 safety points', description: 'Lead the real-time human judgment that crisis demands', difficulty: 'expert' },
        { title: 'Marketing Leadership & Strategy', provider: 'Coursera', duration: '10 hours', price: '$79', affiliateUrl: 'https://coursera.org/marketing-leadership', skillImpact: '+18 safety points', description: 'Build an irreplaceable CMO-level strategic practice', difficulty: 'advanced' },
      ],
    },
  ],
  software_engineer: [
    {
      phase: 'Phase 1',
      weeks: 'Weeks 1–3',
      focus: 'AI-Augmented Engineering & Code Review Leadership',
      milestones: ['Set up AI coding assistant workflow', 'Define code review standards for AI output', 'Identify architecture decisions AI cannot make'],
      courses: [
        { title: 'AI-Augmented Software Development', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/ai-software-dev', skillImpact: '+12 safety points', description: 'Stay ahead of AI coding tools by orchestrating them', difficulty: 'intermediate' },
        { title: 'Code Review Leadership', provider: 'LinkedIn Learning', duration: '6 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/code-review', skillImpact: '+10 safety points', description: 'Own the quality and architecture judgment layer', difficulty: 'intermediate' },
      ],
    },
    {
      phase: 'Phase 2',
      weeks: 'Weeks 4–8',
      focus: 'System Architecture & Technical Leadership',
      milestones: ['Design one system architecture independently', 'Lead technical review for 3 projects', 'Build architecture decision records'],
      courses: [
        { title: 'Software Architecture Fundamentals', provider: 'Coursera', duration: '15 hours', price: '$79', affiliateUrl: 'https://coursera.org/software-architecture', skillImpact: '+22 safety points', description: 'Own the design decisions no AI can make for you', difficulty: 'advanced' },
        { title: 'Technical Leadership Programme', provider: 'Udemy', duration: '10 hours', price: '$29', affiliateUrl: 'https://udemy.com/technical-leadership', skillImpact: '+18 safety points', description: 'Lead engineering teams through ambiguity and trade-offs', difficulty: 'advanced' },
      ],
    },
    {
      phase: 'Phase 3',
      weeks: 'Weeks 9–12',
      focus: 'Engineering Strategy & Cross-Functional Influence',
      milestones: ['Present technical strategy to non-engineers', 'Define AI governance for your codebase', 'Mentor two junior engineers'],
      courses: [
        { title: 'Engineering Management Foundations', provider: 'Coursera', duration: '12 hours', price: '$79', affiliateUrl: 'https://coursera.org/eng-management', skillImpact: '+20 safety points', description: 'Build the leadership influence AI cannot replicate in engineering', difficulty: 'expert' },
        { title: 'AI Strategy for CTOs & Tech Leads', provider: 'LinkedIn Learning', duration: '7 hours', price: '$39', affiliateUrl: 'https://linkedin.com/learning/ai-cto-strategy', skillImpact: '+16 safety points', description: 'Own AI adoption decisions in your organisation', difficulty: 'advanced' },
      ],
    },
  ],
  data_analyst: [
    {
      phase: 'Phase 1',
      weeks: 'Weeks 1–3',
      focus: 'Strategic Analytics & AI Tool Governance',
      milestones: ['Identify which analyses are fully automatable', 'Build data narrative framework', 'Complete Python/SQL skill audit'],
      courses: [
        { title: 'Data Analytics in the AI Era', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/ai-data-analytics', skillImpact: '+12 safety points', description: 'Own the insight layer above AI-generated analysis', difficulty: 'intermediate' },
        { title: 'SQL & Python for Strategic Analysis', provider: 'Udemy', duration: '12 hours', price: '$19', affiliateUrl: 'https://udemy.com/sql-python-strategy', skillImpact: '+14 safety points', description: 'Build technical depth that AI augments, not replaces', difficulty: 'intermediate' },
      ],
    },
    {
      phase: 'Phase 2',
      weeks: 'Weeks 4–8',
      focus: 'Data Storytelling & Executive Communication',
      milestones: ['Deliver one board-level data presentation', 'Build 3 insight narratives from raw data', 'Complete data visualisation mastery module'],
      courses: [
        { title: 'Data Storytelling for Executives', provider: 'LinkedIn Learning', duration: '7 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/data-storytelling-exec', skillImpact: '+20 safety points', description: 'Turn data into decisions — the irreplaceable analyst skill', difficulty: 'advanced' },
        { title: 'Advanced Data Visualisation', provider: 'Coursera', duration: '10 hours', price: '$49', affiliateUrl: 'https://coursera.org/data-viz-advanced', skillImpact: '+16 safety points', description: 'Design charts that change minds, not just display numbers', difficulty: 'intermediate' },
      ],
    },
    {
      phase: 'Phase 3',
      weeks: 'Weeks 9–12',
      focus: 'Analytics Leadership & Business Impact',
      milestones: ['Lead analytics transformation for one department', 'Build self-serve BI system for non-technical users', 'Present analytics strategy to leadership'],
      courses: [
        { title: 'Analytics Leadership Masterclass', provider: 'Coursera', duration: '9 hours', price: '$79', affiliateUrl: 'https://coursera.org/analytics-leadership', skillImpact: '+22 safety points', description: 'Build analytics capability that creates irreplaceable organisational value', difficulty: 'expert' },
        { title: 'Business Intelligence Strategy', provider: 'Udemy', duration: '8 hours', price: '$24', affiliateUrl: 'https://udemy.com/bi-strategy', skillImpact: '+18 safety points', description: 'Own the insight infrastructure that drives decisions', difficulty: 'advanced' },
      ],
    },
  ],
};

export const getJobRoleRoadmap = (jobId: string | null): RoadmapPhase[] | null => {
  if (!jobId) return null;
  const key = jobId.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z_]/g, '');
  if (jobRoleRoadmaps[key]) return jobRoleRoadmaps[key];
  const partialMatch = Object.keys(jobRoleRoadmaps).find(k => key.includes(k) || k.includes(key.split('_')[0]));
  return partialMatch ? jobRoleRoadmaps[partialMatch] : null;
};

export const getCoursesForSkill = (skillName: string): Course[] => {
  if (courseDatabase[skillName]) return courseDatabase[skillName];
  return [
    { title: 'Strategic Upskilling for AI-Augmented Roles', provider: 'LinkedIn Learning', duration: '6 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning', skillImpact: '+8 safety points', description: 'Build meta-skills that compound with any role', difficulty: 'beginner' },
    { title: 'Human Skills in the AI Era', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org', skillImpact: '+6 safety points', description: 'Develop the irreplaceable human edge in your field', difficulty: 'intermediate' },
  ];
};
