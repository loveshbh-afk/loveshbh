import type {
  DepartmentOption,
  DesignationTierGroup,
  OrganizationalTier,
  QuestionCategory,
  RecruitmentAssessment,
} from '../types/recruitment';

export const WORKFLOW_STEPS = [
  { num: 1, title: 'Department', fullTitle: 'Select Department' },
  { num: 2, title: 'Designation', fullTitle: 'Select Designation' },
  { num: 3, title: 'Vacancy Details', fullTitle: 'Vacancy Requirements' },
  { num: 4, title: 'Upload CV', fullTitle: 'Upload & Analyse CV' },
  { num: 5, title: 'Profile Match', fullTitle: 'CV-to-Vacancy Match' },
  { num: 6, title: 'Questions', fullTitle: 'Interview Question Bank' },
  { num: 7, title: 'Answer Guides', fullTitle: 'Answer Guides & Scoring' },
  { num: 8, title: 'Evaluation', fullTitle: 'Candidate Evaluation' },
  { num: 9, title: 'Final Report', fullTitle: 'Final Interview Report' },
] as const;

export const DEPARTMENTS: DepartmentOption[] = [
  {
    name: 'Finance',
    description: 'FP&A, treasury, capital allocation, budgeting, and investor reporting.',
    typicalFunctions: ['Budgeting', 'Treasury', 'Financial Modelling'],
  },
  {
    name: 'Accounts',
    description: 'General ledger, AP/AR, reconciliations, month-end close, and audit readiness.',
    typicalFunctions: ['GL Close', 'Reconciliations', 'Audit'],
  },
  {
    name: 'Taxation',
    description: 'Direct & indirect tax compliance, transfer pricing, filings, and tax planning.',
    typicalFunctions: ['Corporate Tax', 'GST / VAT', 'Tax Advisory'],
  },
  {
    name: 'Human Resources',
    description: 'Talent acquisition, HRBP, compensation, L&D, and employee relations.',
    typicalFunctions: ['Recruitment', 'HR Operations', 'Total Rewards'],
  },
  {
    name: 'Information Technology',
    description: 'Software engineering, infrastructure, cybersecurity, cloud, and ERP systems.',
    typicalFunctions: ['Engineering', 'Cloud & Security', 'IT Support'],
  },
  {
    name: 'Operations',
    description: 'Business process excellence, service delivery, SOP governance, and scaling.',
    typicalFunctions: ['Process Design', 'SOPs', 'KPI Delivery'],
  },
  {
    name: 'Logistics',
    description: 'Warehousing, freight forwarding, fleet planning, and last-mile distribution.',
    typicalFunctions: ['Warehousing', 'Distribution', 'Freight'],
  },
  {
    name: 'Sales',
    description: 'B2B/B2C revenue generation, key accounts, pipeline execution, and renewals.',
    typicalFunctions: ['Enterprise Sales', 'Account Management', 'Channels'],
  },
  {
    name: 'Marketing',
    description: 'Brand strategy, performance marketing, product positioning, and demand gen.',
    typicalFunctions: ['Growth', 'Brand', 'Content'],
  },
  {
    name: 'Legal',
    description: 'Contract drafting, corporate governance, M&A support, and dispute resolution.',
    typicalFunctions: ['Contracts', 'Corporate Law', 'Litigation'],
  },
  {
    name: 'Compliance',
    description: 'Regulatory filings, internal controls, ethics programs, and risk audits.',
    typicalFunctions: ['Risk Controls', 'AML / KYC', 'Regulatory'],
  },
  {
    name: 'Procurement',
    description: 'Strategic sourcing, vendor negotiations, purchase orders, and cost reduction.',
    typicalFunctions: ['Sourcing', 'Vendor Management', 'Contracts'],
  },
  {
    name: 'Engineering',
    description: 'Mechanical, electrical, civil, systems design, and technical execution.',
    typicalFunctions: ['Design', 'CAD / Specs', 'Project Execution'],
  },
  {
    name: 'Manufacturing',
    description: 'Plant operations, production planning, lean systems, EHS, and throughput.',
    typicalFunctions: ['Production', 'Lean / Six Sigma', 'Plant Safety'],
  },
  {
    name: 'Management',
    description: 'General management, P&L ownership, business strategy, and corporate affairs.',
    typicalFunctions: ['Strategy', 'P&L Leadership', 'Transformation'],
  },
  {
    name: 'Supply Chain',
    description: 'End-to-end demand planning, inventory optimization, and S&OP cycles.',
    typicalFunctions: ['S&OP', 'Inventory', 'Demand Planning'],
  },
  {
    name: 'Quality Assurance',
    description: 'ISO/GMP standards, defect analysis, testing protocols, and continuous quality.',
    typicalFunctions: ['QMS', 'Audits', 'Testing'],
  },
  {
    name: 'Customer Success',
    description: 'Client onboarding, retention, SLA adherence, and service desk management.',
    typicalFunctions: ['Onboarding', 'Retention', 'Support'],
  },
];

export const DESIGNATION_TIERS: DesignationTierGroup[] = [
  {
    tier: 'Entry & Training',
    complexitySummary: 'Focus on academic fundamentals, learning agility, accuracy, and structured coaching readiness.',
    designations: ['Trainee', 'Intern', 'Apprentice', 'Management Trainee', 'Graduate Engineer Trainee'],
  },
  {
    tier: 'Junior / Operational',
    complexitySummary: 'Focus on day-to-day execution, tool proficiency, SOP compliance, and attention to detail.',
    designations: ['Assistant', 'Associate', 'Executive', 'Coordinator', 'Junior Analyst'],
  },
  {
    tier: 'Professional / Specialist',
    complexitySummary: 'Focus on independent ownership, applied technical depth, problem solving, and stakeholder clarity.',
    designations: ['Senior Executive', 'Officer', 'Analyst', 'Specialist', 'Senior Analyst', 'Consultant'],
  },
  {
    tier: 'Supervisory',
    complexitySummary: 'Focus on workload allocation, quality review, coaching front-line staff, and escalation handling.',
    designations: ['Team Leader', 'Supervisor', 'Shift In-Charge', 'Project Lead', 'Technical Lead'],
  },
  {
    tier: 'Management',
    complexitySummary: 'Focus on cross-functional delivery, process improvement, budgeting, people leadership, and KPIs.',
    designations: ['Assistant Manager', 'Deputy Manager', 'Manager', 'Account Manager', 'Operations Manager'],
  },
  {
    tier: 'Senior Management',
    complexitySummary: 'Focus on multi-team governance, functional strategy, vendor/board interface, and risk ownership.',
    designations: ['Senior Manager', 'AGM', 'DGM', 'GM', 'Head of Department', 'Principal'],
  },
  {
    tier: 'Executive Leadership',
    complexitySummary: 'Focus on enterprise transformation, P&L accountability, market strategy, and capital allocation.',
    designations: ['VP', 'SVP', 'EVP', 'Director', 'Senior Director', 'Managing Director'],
  },
  {
    tier: 'C-Suite / CXO',
    complexitySummary: 'Focus on board governance, long-term vision, capital discipline, regulatory stewardship, and culture.',
    designations: ['CEO', 'CFO', 'COO', 'CTO', 'CIO', 'CHRO', 'CMO', 'CSO', 'CLO', 'CPO'],
  },
];

export const ALL_QUESTION_CATEGORIES: QuestionCategory[] = [
  'CV-Specific',
  'Technical',
  'Functional',
  'Practical',
  'Situational',
  'Behavioural',
  'Analytical',
  'Leadership',
  'Industry-Specific',
  'Strategic',
];

export function inferTierFromDesignation(designation: string): OrganizationalTier {
  const lower = designation.trim().toLowerCase();
  if (!lower) return 'Professional / Specialist';

  for (const group of DESIGNATION_TIERS) {
    if (group.designations.some((d) => d.toLowerCase() === lower)) {
      return group.tier;
    }
  }

  if (/\b(ceo|cfo|coo|cto|cio|chro|cmo|cso|clo|cpo|ciso|chief)\b/.test(lower)) return 'C-Suite / CXO';
  if (/\b(vp|svp|evp|vice president|director|md|managing director)\b/.test(lower)) return 'Executive Leadership';
  if (/\b(agm|dgm|gm|general manager|senior manager|head of|principal)\b/.test(lower)) return 'Senior Management';
  if (/\b(assistant manager|deputy manager|manager)\b/.test(lower)) return 'Management';
  if (/\b(team leader|supervisor|lead|in-charge|foreman)\b/.test(lower)) return 'Supervisory';
  if (/\b(trainee|intern|apprentice)\b/.test(lower)) return 'Entry & Training';
  if (/\b(assistant|associate|coordinator|clerk|junior)\b/.test(lower)) return 'Junior / Operational';
  return 'Professional / Specialist';
}

export function createEmptyAssessment(): RecruitmentAssessment {
  const now = new Date().toISOString();
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `assess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id,
    createdAt: now,
    updatedAt: now,
    currentStep: 1,
    completedSteps: [],
    department: '',
    isCustomDepartment: false,
    designation: '',
    isCustomDesignation: false,
    organizationalTier: 'Professional / Specialist',
    vacancy: {
      title: '',
      experienceMin: '',
      experienceMax: '',
      education: '',
      technicalSkills: '',
      softwareTools: '',
      industry: '',
      location: '',
      workMode: '',
      responsibilities: '',
      reportingTo: '',
      teamSizeManaged: '',
      additionalCriteria: '',
      sourceFileName: '',
      rawJdText: '',
    },
    clarifications: [],
    cvAnalysis: null,
    matchResult: null,
    questions: [],
    evaluation: null,
    humanDecision: {
      reviewerName: '',
      reviewerTitle: '',
      decision: 'Pending Human Review',
      decisionDate: new Date().toISOString().slice(0, 10),
      comments: '',
    },
  };
}
