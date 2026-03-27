export interface Course {
  title: string;
  provider: string;
  duration: string;
  price: string;
  affiliateUrl: string;
  skillImpact: string;
  description: string;
}

export const courseDatabase: Record<string, Course[]> = {
  'Data entry': [
    { title: 'Power Automate for Business', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/learn/power-automate', skillImpact: '+12 safety points', description: 'Learn to automate repetitive tasks instead of doing them' },
    { title: 'RPA with UiPath', provider: 'Udemy', duration: '10 hours', price: '$19', affiliateUrl: 'https://udemy.com/course/rpa-uipath', skillImpact: '+10 safety points', description: 'Build robots that do data entry for you' },
  ],
  'Financial modelling': [
    { title: 'Advanced Financial Modelling', provider: 'LinkedIn Learning', duration: '12 hours', price: '$39', affiliateUrl: 'https://linkedin.com/learning/financial-modelling', skillImpact: '+9 safety points', description: 'Move from execution to strategic interpretation' },
    { title: 'FP&A Strategy Course', provider: 'CFI', duration: '15 hours', price: '$59', affiliateUrl: 'https://corporatefinanceinstitute.com', skillImpact: '+11 safety points', description: 'Learn strategic finance beyond spreadsheets' },
  ],
  'Bookkeeping': [
    { title: 'Accounting Technology & AI Tools', provider: 'Coursera', duration: '6 hours', price: '$39', affiliateUrl: 'https://coursera.org/accounting-ai', skillImpact: '+15 safety points', description: 'Pivot from bookkeeping to AI-augmented accounting' },
    { title: 'CFO Essentials', provider: 'LinkedIn Learning', duration: '8 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/cfo', skillImpact: '+12 safety points', description: 'Develop strategic finance capabilities' },
  ],
  'Tax preparation': [
    { title: 'Tax Strategy & Planning', provider: 'Udemy', duration: '9 hours', price: '$24', affiliateUrl: 'https://udemy.com/tax-strategy', skillImpact: '+14 safety points', description: 'Move from compliance to strategy' },
    { title: 'AI in Tax & Accounting', provider: 'Coursera', duration: '7 hours', price: '$49', affiliateUrl: 'https://coursera.org/ai-tax', skillImpact: '+10 safety points', description: 'Lead AI adoption in tax functions' },
  ],
  'Legal research': [
    { title: 'Legal Technology & AI', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/legal-tech', skillImpact: '+13 safety points', description: 'Leverage AI tools rather than compete with them' },
    { title: 'Strategic Legal Counsel', provider: 'LinkedIn Learning', duration: '6 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/legal-counsel', skillImpact: '+9 safety points', description: 'Develop advisory skills beyond research' },
  ],
  'QA testing (manual)': [
    { title: 'Test Automation with Selenium', provider: 'Udemy', duration: '11 hours', price: '$19', affiliateUrl: 'https://udemy.com/selenium', skillImpact: '+18 safety points', description: 'Write code to test code — stay ahead of AI' },
    { title: 'AI Testing Strategies', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/ai-testing', skillImpact: '+14 safety points', description: 'Test AI systems — a growing critical role' },
  ],
  'Market research': [
    { title: 'Consumer Psychology & Insights', provider: 'Coursera', duration: '10 hours', price: '$49', affiliateUrl: 'https://coursera.org/consumer-insights', skillImpact: '+11 safety points', description: 'Go beyond data collection to human insight' },
    { title: 'Strategic Market Analysis', provider: 'LinkedIn Learning', duration: '7 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/market-analysis', skillImpact: '+9 safety points', description: 'Interpret and act on research, not just collect it' },
  ],
  'Spreadsheet modelling': [
    { title: 'Python for Data Analysis', provider: 'Coursera', duration: '20 hours', price: '$49', affiliateUrl: 'https://coursera.org/python-data', skillImpact: '+16 safety points', description: 'Graduate from Excel to code-based analysis' },
    { title: 'Business Intelligence with Power BI', provider: 'Udemy', duration: '12 hours', price: '$19', affiliateUrl: 'https://udemy.com/powerbi', skillImpact: '+12 safety points', description: 'Build dashboards that communicate insight' },
  ],
  'Social media content': [
    { title: 'Brand Strategy & Identity', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/brand-strategy', skillImpact: '+15 safety points', description: 'Create strategy, not just content' },
    { title: 'Community-Led Growth', provider: 'LinkedIn Learning', duration: '5 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/community-growth', skillImpact: '+12 safety points', description: 'Build human communities, not just audiences' },
  ],
  'Copywriting (ads)': [
    { title: 'Positioning & Messaging Strategy', provider: 'Coursera', duration: '7 hours', price: '$49', affiliateUrl: 'https://coursera.org/messaging', skillImpact: '+14 safety points', description: 'Move from writing to strategic positioning' },
    { title: 'Behavioural Economics for Marketers', provider: 'Udemy', duration: '9 hours', price: '$24', affiliateUrl: 'https://udemy.com/behavioural-economics', skillImpact: '+11 safety points', description: 'Apply human psychology to persuasion' },
  ],
  'Database administration': [
    { title: 'Cloud Database Architecture', provider: 'Coursera', duration: '14 hours', price: '$49', affiliateUrl: 'https://coursera.org/cloud-db', skillImpact: '+13 safety points', description: 'Move from managing to architecting data systems' },
    { title: 'Data Engineering with DBT', provider: 'Udemy', duration: '10 hours', price: '$24', affiliateUrl: 'https://udemy.com/dbt', skillImpact: '+10 safety points', description: 'Build pipelines, not just manage tables' },
  ],
  'Graphic design (templates)': [
    { title: 'Brand Identity Design', provider: 'LinkedIn Learning', duration: '9 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/brand-identity', skillImpact: '+17 safety points', description: 'Create original brands, not templated content' },
    { title: 'Creative Direction Fundamentals', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org/creative-direction', skillImpact: '+14 safety points', description: 'Lead creative vision rather than execute it' },
  ],
  'Video editing': [
    { title: 'Video Strategy & Storytelling', provider: 'LinkedIn Learning', duration: '6 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/video-strategy', skillImpact: '+12 safety points', description: 'Move from technical editing to narrative direction' },
    { title: 'Documentary & Brand Film Making', provider: 'Udemy', duration: '11 hours', price: '$19', affiliateUrl: 'https://udemy.com/documentary', skillImpact: '+10 safety points', description: 'Human-centred storytelling that AI cannot replicate' },
  ],
  'Report generation': [
    { title: 'Executive Communication', provider: 'LinkedIn Learning', duration: '5 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning/exec-communication', skillImpact: '+18 safety points', description: 'Translate data into executive decisions' },
    { title: 'Data Storytelling', provider: 'Coursera', duration: '7 hours', price: '$49', affiliateUrl: 'https://coursera.org/data-storytelling', skillImpact: '+14 safety points', description: 'Make data mean something to humans' },
  ],
  'IT support': [
    { title: 'Cloud Solutions Architecture', provider: 'Coursera', duration: '16 hours', price: '$49', affiliateUrl: 'https://coursera.org/cloud-architecture', skillImpact: '+20 safety points', description: 'Build systems instead of fixing them' },
    { title: 'Cybersecurity Fundamentals', provider: 'Udemy', duration: '12 hours', price: '$24', affiliateUrl: 'https://udemy.com/cybersecurity', skillImpact: '+16 safety points', description: 'Move into a human-critical security role' },
  ],
};

export const getCoursesForSkill = (skillName: string): Course[] => {
  if (courseDatabase[skillName]) return courseDatabase[skillName];
  return [
    { title: 'Strategic Upskilling for AI-Augmented Roles', provider: 'LinkedIn Learning', duration: '6 hours', price: '$29', affiliateUrl: 'https://linkedin.com/learning', skillImpact: '+8 safety points', description: 'Build meta-skills that compound with any role' },
    { title: 'Human Skills in the AI Era', provider: 'Coursera', duration: '8 hours', price: '$49', affiliateUrl: 'https://coursera.org', skillImpact: '+6 safety points', description: 'Develop the irreplaceable human edge in your field' },
  ];
};
