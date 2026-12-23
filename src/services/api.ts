import type {
  CVAnalysis,
  CVMatchResult,
  CandidateEvaluation,
  ClarificationItem,
  InterviewQuestion,
  OrganizationalTier,
  QuestionCategory,
  VacancyRequirements,
} from '../types/recruitment';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status}). Please try again.`);
  }
  return data;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}

export async function extractJobDescription(payload: {
  department: string;
  designation: string;
  organizationalTier: OrganizationalTier;
  fileName?: string;
  mimeType?: string;
  base64Data?: string;
  rawText?: string;
}): Promise<{
  vacancy: Partial<VacancyRequirements>;
  clarifications: ClarificationItem[];
  sourceFileName: string;
  rawJdText: string;
}> {
  return postJson('/api/jd/extract', payload);
}

export async function clarifyVacancy(payload: {
  department: string;
  designation: string;
  organizationalTier: OrganizationalTier;
  vacancy: VacancyRequirements;
}): Promise<{ clarifications: ClarificationItem[] }> {
  return postJson('/api/jd/clarify', payload);
}

export async function analyzeCv(payload: {
  department: string;
  designation: string;
  organizationalTier: OrganizationalTier;
  fileName?: string;
  mimeType?: string;
  base64Data?: string;
  rawText?: string;
}): Promise<CVAnalysis> {
  return postJson('/api/cv/analyze', payload);
}

export async function matchCvWithVacancy(payload: {
  department: string;
  designation: string;
  organizationalTier: OrganizationalTier;
  vacancy: VacancyRequirements;
  cvAnalysis: CVAnalysis;
}): Promise<CVMatchResult> {
  return postJson('/api/cv/match', payload);
}

export async function generateInterviewQuestions(payload: {
  department: string;
  designation: string;
  organizationalTier: OrganizationalTier;
  vacancy: VacancyRequirements;
  cvAnalysis: CVAnalysis;
  matchResult: CVMatchResult | null;
  questionCount?: number;
}): Promise<{ questions: InterviewQuestion[] }> {
  return postJson('/api/questions/generate', payload);
}

export async function regenerateSingleQuestion(payload: {
  department: string;
  designation: string;
  organizationalTier: OrganizationalTier;
  vacancy: VacancyRequirements;
  cvAnalysis: CVAnalysis;
  category: QuestionCategory;
  previousQuestion: string;
  existingQuestions: string[];
}): Promise<{ question: Omit<InterviewQuestion, 'id' | 'interviewerNote' | 'interviewerScore'> }> {
  return postJson('/api/questions/regenerate-one', payload);
}

export async function evaluateCandidate(payload: {
  department: string;
  designation: string;
  organizationalTier: OrganizationalTier;
  vacancy: VacancyRequirements;
  cvAnalysis: CVAnalysis;
  matchResult: CVMatchResult | null;
  questions: InterviewQuestion[];
  interviewerOverallObservations: string;
}): Promise<{ evaluation: CandidateEvaluation }> {
  return postJson('/api/evaluate', payload);
}
