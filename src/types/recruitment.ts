export type OrganizationalTier =
  | 'Entry & Training'
  | 'Junior / Operational'
  | 'Professional / Specialist'
  | 'Supervisory'
  | 'Management'
  | 'Senior Management'
  | 'Executive Leadership'
  | 'C-Suite / CXO';

export type QuestionCategory =
  | 'CV-Specific'
  | 'Technical'
  | 'Functional'
  | 'Practical'
  | 'Situational'
  | 'Behavioural'
  | 'Analytical'
  | 'Leadership'
  | 'Industry-Specific'
  | 'Strategic';

export type QuestionDifficulty = 'Foundational' | 'Intermediate' | 'Advanced' | 'Executive';

export type HiringRecommendation =
  | 'Strongly Recommend'
  | 'Recommend'
  | 'Conditional / Proceed with Caution'
  | 'Hold / Additional Round'
  | 'Do Not Proceed';

export type HumanDecision =
  | 'Pending Human Review'
  | 'Advance to Next Round'
  | 'Extend Offer'
  | 'Hold in Talent Pool'
  | 'Do Not Advance';

export interface DepartmentOption {
  name: string;
  description: string;
  typicalFunctions: string[];
}

export interface DesignationTierGroup {
  tier: OrganizationalTier;
  complexitySummary: string;
  designations: string[];
}

export interface VacancyRequirements {
  title: string;
  experienceMin: string;
  experienceMax: string;
  education: string;
  technicalSkills: string;
  softwareTools: string;
  industry: string;
  location: string;
  workMode: 'On-site' | 'Hybrid' | 'Remote' | '';
  responsibilities: string;
  reportingTo: string;
  teamSizeManaged: string;
  additionalCriteria: string;
  sourceFileName: string;
  rawJdText: string;
}

export interface ClarificationItem {
  field: string;
  question: string;
  whyItMatters: string;
  priority: 'Essential' | 'Helpful';
}

export interface EmploymentRecord {
  organization: string;
  role: string;
  duration: string;
  responsibilities: string[];
  achievements: string[];
}

export interface CVAnalysis {
  candidateLabel: string;
  contactEmail: string;
  currentOrLatestRole: string;
  totalStatedExperience: string;
  summary: string;
  qualifications: string[];
  employmentHistory: EmploymentRecord[];
  technicalSkills: string[];
  softwareKnowledge: string[];
  certifications: string[];
  keyAchievements: string[];
  notStatedInCv: string[];
  verificationFlags: string[];
  sourceFileName: string;
  rawTextExcerpt: string;
}

export interface MatchCriterionScore {
  criterion: string;
  weight: number;
  score: number;
  status: 'Strong' | 'Partial' | 'Gap' | 'Unverified';
  cvEvidence: string;
  vacancyExpectation: string;
  rationale: string;
}

export interface CVMatchResult {
  overallScore: number;
  fitLabel: 'Strong Match' | 'Good Match' | 'Partial Match' | 'Weak Match';
  executiveSummary: string;
  criteriaScores: MatchCriterionScore[];
  relevantExperience: string[];
  strengths: string[];
  missingSkills: string[];
  claimsRequiringVerification: string[];
  clarificationNotes: string[];
}

export interface InterviewQuestion {
  id: string;
  category: QuestionCategory;
  difficulty: QuestionDifficulty;
  question: string;
  linkedTo: string;
  rationale: string;
  expectedAnswerPoints: string[];
  followUpQuestions: string[];
  evaluationCriteria: {
    strong: string;
    acceptable: string;
    weak: string;
  };
  interviewerNote: string;
  interviewerScore: number | null;
  verifiedClaim?: boolean;
  isCustom?: boolean;
}

export interface CompetencyScore {
  competency: string;
  applicable: boolean;
  score: number;
  maxScore: number;
  evidenceSummary: string;
  reasoning: string;
  strengthsObserved: string[];
  concernsObserved: string[];
}

export interface CandidateEvaluation {
  overallWeightedScore: number;
  recommendation: HiringRecommendation;
  recommendationRationale: string;
  competencies: CompetencyScore[];
  keyStrengths: string[];
  developmentAreasOrRisks: string[];
  claimsVerifiedSummary: string[];
  interviewerOverallObservations: string;
  biasAndFairnessNote: string;
  generatedAt: string;
}

export interface HumanDecisionRecord {
  reviewerName: string;
  reviewerTitle: string;
  decision: HumanDecision;
  decisionDate: string;
  comments: string;
}

export interface RecruitmentAssessment {
  id: string;
  createdAt: string;
  updatedAt: string;
  currentStep: number;
  completedSteps: number[];
  department: string;
  isCustomDepartment: boolean;
  designation: string;
  isCustomDesignation: boolean;
  organizationalTier: OrganizationalTier;
  vacancy: VacancyRequirements;
  clarifications: ClarificationItem[];
  cvAnalysis: CVAnalysis | null;
  matchResult: CVMatchResult | null;
  questions: InterviewQuestion[];
  evaluation: CandidateEvaluation | null;
  humanDecision: HumanDecisionRecord;
}
