import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import mammoth from 'mammoth';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB decoded limit
const MODEL_NAME = 'gemini-helium';

const ALLOWED_BINARY_MIME = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
]);

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const TEXT_MIME = new Set(['text/plain', 'text/markdown', 'text/csv']);

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets and try again.'
    ) as Error & { status?: number };
    err.status = 500;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

type ContentBlock =
  | { type: 'text'; text: string }
  | { type: 'document'; mime_type: string; data: string }
  | { type: 'image'; mime_type: string; data: string };

interface UploadedDocPayload {
  fileName?: string;
  mimeType?: string;
  base64Data?: string;
  rawText?: string;
}

async function prepareDocumentBlocks(
  doc: UploadedDocPayload,
  label: string
): Promise<{ blocks: ContentBlock[]; extractedExcerpt: string; sourceFileName: string }> {
  const fileName = String(doc.fileName || '').slice(0, 200);
  const rawText = typeof doc.rawText === 'string' ? doc.rawText.trim() : '';

  if (doc.base64Data && doc.mimeType) {
    const cleanMime = String(doc.mimeType).toLowerCase().trim();
    const sanitizedB64 = String(doc.base64Data).replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(sanitizedB64, 'base64');

    if (buffer.length === 0) {
      throw Object.assign(new Error(`Uploaded ${label} file appears to be empty.`), { status: 400 });
    }
    if (buffer.length > MAX_UPLOAD_BYTES) {
      throw Object.assign(new Error(`Uploaded ${label} exceeds the 10 MB limit.`), { status: 400 });
    }

    const lowerName = fileName.toLowerCase();
    if (cleanMime === DOCX_MIME || lowerName.endsWith('.docx')) {
      const result = await mammoth.extractRawText({ buffer });
      const text = (result.value || '').trim();
      if (!text) {
        throw Object.assign(
          new Error(`No readable text could be extracted from ${fileName || label}. Try uploading a PDF or pasting the text.`),
          { status: 400 }
        );
      }
      return {
        blocks: [{ type: 'text', text: `${label} document (${fileName || 'uploaded.docx'}):\n\n${text.slice(0, 60000)}` }],
        extractedExcerpt: text.slice(0, 1200),
        sourceFileName: fileName || 'document.docx',
      };
    }

    if (TEXT_MIME.has(cleanMime) || lowerName.endsWith('.txt') || lowerName.endsWith('.md')) {
      const text = buffer.toString('utf8').trim();
      if (!text) {
        throw Object.assign(new Error(`Uploaded ${label} text file is empty.`), { status: 400 });
      }
      return {
        blocks: [{ type: 'text', text: `${label} document (${fileName || 'uploaded.txt'}):\n\n${text.slice(0, 60000)}` }],
        extractedExcerpt: text.slice(0, 1200),
        sourceFileName: fileName || 'document.txt',
      };
    }

    if (ALLOWED_BINARY_MIME.has(cleanMime)) {
      const blockType = cleanMime === 'application/pdf' ? 'document' : 'image';
      const contentBlock: ContentBlock =
        blockType === 'document'
          ? { type: 'document', mime_type: cleanMime, data: sanitizedB64 }
          : { type: 'image', mime_type: cleanMime, data: sanitizedB64 };
      return {
        blocks: [
          contentBlock,
          { type: 'text', text: `Attached ${label} file: ${fileName || 'uploaded document'}. Read the entire document carefully.` },
        ],
        extractedExcerpt: rawText ? rawText.slice(0, 1200) : `Uploaded file: ${fileName || cleanMime}`,
        sourceFileName: fileName || 'uploaded-document',
      };
    }

    throw Object.assign(
      new Error(`Unsupported file type (${cleanMime || 'unknown'}). Upload PDF, DOCX, TXT, MD, PNG, JPG, or WEBP.`),
      { status: 400 }
    );
  }

  if (rawText) {
    return {
      blocks: [{ type: 'text', text: `${label} text:\n\n${rawText.slice(0, 60000)}` }],
      extractedExcerpt: rawText.slice(0, 1200),
      sourceFileName: fileName || 'Pasted text',
    };
  }

  throw Object.assign(new Error(`Please upload a ${label} file or paste the ${label} text.`), { status: 400 });
}

async function runStructuredInteraction<T>(opts: {
  systemInstruction: string;
  input: string | ContentBlock[];
  schema: Record<string, unknown>;
  thinkingLevel?: 'low' | 'medium' | 'high';
}): Promise<T> {
  const ai = getAiClient();
  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        system_instruction: opts.systemInstruction,
        input: opts.input,
        store: false,
        generation_config: {
          thinking_level: opts.thinkingLevel ?? 'medium',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: opts.schema,
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        throw new Error('The AI service returned an empty response. Please try again.');
      }

      // Safely strip accidental markdown fences if any appear
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      return JSON.parse(cleaned) as T;
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = /503|502|504|429|timeout|fetch failed|ECONNRESET/i.test(msg);
      if (!isTransient || attempt === 1) break;
      await new Promise((resolve) => setTimeout(resolve, 900 * (attempt + 1)));
    }
  }

  throw lastError;
}

function sendApiError(res: Response, err: unknown, fallbackMessage: string) {
  const rawMessage = err instanceof Error ? err.message : fallbackMessage;
  let status = (err as { status?: number })?.status || 500;
  let message = rawMessage || fallbackMessage;

  if (/API_KEY_INVALID|PERMISSION_DENIED|\b403\b/i.test(rawMessage)) {
    status = 403;
    message = 'Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.';
  } else if (/RESOURCE_EXHAUSTED|\b429\b/i.test(rawMessage)) {
    status = 429;
    message = 'API rate limit or quota reached. Please wait briefly and try again, or check your billing tier in Settings > Secrets.';
  } else if (err instanceof SyntaxError) {
    status = 502;
    message = 'Could not parse the structured AI response. Please retry the operation.';
  }

  console.error('[API Error]', message);
  res.status(status).json({ error: message });
}

const SYSTEM_BASE = `You are a rigorous, professional, unbiased Recruitment & Interview Intelligence Assistant.
Mandatory operating principles:
1. Never invent qualifications, achievements, dates, companies, certifications, or experience not explicitly present in the provided documents.
2. Explicitly mark missing or unstated details as "Not stated" rather than guessing.
3. Maintain strictly unbiased, professional, job-related assessments. Completely ignore and NEVER evaluate protected or irrelevant personal characteristics (age, gender, marital status, religion, caste, race, ethnicity, nationality, photo/appearance, disability, family status, or political views).
4. Keep the final hiring decision strictly with the authorised human recruitment team.
5. Be concrete, specific, and evidence-based in every quote, score rationale, and interview question.`;

const app = express();
app.use(express.json({ limit: '20mb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

// Step 3a: Extract vacancy details from uploaded JD
app.post('/api/jd/extract', async (req: Request, res: Response) => {
  try {
    const { department, designation, organizationalTier, fileName, mimeType, base64Data, rawText } = req.body ?? {};
    const doc = await prepareDocumentBlocks({ fileName, mimeType, base64Data, rawText }, 'Job Description');

    const promptText = `Extract structured vacancy requirements from this Job Description for:
- Department: ${String(department || 'Not specified')}
- Designation: ${String(designation || 'Not specified')}
- Organisational Tier: ${String(organizationalTier || 'Not specified')}

If a field is NOT present in the Job Description, return an empty string "" for that field (do NOT guess or invent). Also identify up to 5 essential or helpful clarifying questions if key vacancy details are missing.`;

    const result = await runStructuredInteraction({
      systemInstruction: SYSTEM_BASE,
      input: [...doc.blocks, { type: 'text', text: promptText }],
      thinkingLevel: 'low',
      schema: {
        type: 'object',
        properties: {
          vacancy: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              experienceMin: { type: 'string' },
              experienceMax: { type: 'string' },
              education: { type: 'string' },
              technicalSkills: { type: 'string' },
              softwareTools: { type: 'string' },
              industry: { type: 'string' },
              location: { type: 'string' },
              workMode: { type: 'string', enum: ['On-site', 'Hybrid', 'Remote', ''] },
              responsibilities: { type: 'string' },
              reportingTo: { type: 'string' },
              teamSizeManaged: { type: 'string' },
              additionalCriteria: { type: 'string' },
            },
            required: [
              'title',
              'experienceMin',
              'experienceMax',
              'education',
              'technicalSkills',
              'softwareTools',
              'industry',
              'location',
              'workMode',
              'responsibilities',
              'reportingTo',
              'teamSizeManaged',
              'additionalCriteria',
            ],
          },
          clarifications: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                question: { type: 'string' },
                whyItMatters: { type: 'string' },
                priority: { type: 'string', enum: ['Essential', 'Helpful'] },
              },
              required: ['field', 'question', 'whyItMatters', 'priority'],
            },
          },
        },
        required: ['vacancy', 'clarifications'],
      },
    });

    res.json({
      ...(result as Record<string, unknown>),
      sourceFileName: doc.sourceFileName,
      rawJdText: doc.extractedExcerpt,
    });
  } catch (err) {
    sendApiError(res, err, 'Failed to extract Job Description.');
  }
});

// Step 3b: Clarify missing essential vacancy information
app.post('/api/jd/clarify', async (req: Request, res: Response) => {
  try {
    const { department, designation, organizationalTier, vacancy } = req.body ?? {};
    const prompt = `Review these vacancy details and identify any essential or helpful information that is missing or too vague to produce high-precision interview questions and matching scores.
Department: ${String(department || '')}
Designation: ${String(designation || '')}
Organisational Tier: ${String(organizationalTier || '')}
Vacancy Details JSON: ${JSON.stringify(vacancy || {})}

Return 0 to 6 concise clarifying questions for the hiring manager. If everything essential is clearly defined, return an empty array.`;

    const result = await runStructuredInteraction({
      systemInstruction: SYSTEM_BASE,
      input: prompt,
      thinkingLevel: 'low',
      schema: {
        type: 'object',
        properties: {
          clarifications: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                question: { type: 'string' },
                whyItMatters: { type: 'string' },
                priority: { type: 'string', enum: ['Essential', 'Helpful'] },
              },
              required: ['field', 'question', 'whyItMatters', 'priority'],
            },
          },
        },
        required: ['clarifications'],
      },
    });

    res.json(result);
  } catch (err) {
    sendApiError(res, err, 'Failed to check vacancy details.');
  }
});

// Step 4: Upload & analyze complete candidate CV
app.post('/api/cv/analyze', async (req: Request, res: Response) => {
  try {
    const { department, designation, organizationalTier, fileName, mimeType, base64Data, rawText } = req.body ?? {};
    const doc = await prepareDocumentBlocks({ fileName, mimeType, base64Data, rawText }, 'Candidate CV');

    const promptText = `Read the ENTIRE candidate CV carefully and extract a strictly factual, complete analysis tailored for reviewing a candidate for:
- Department: ${String(department || 'Not specified')}
- Designation: ${String(designation || 'Not specified')}
- Organisational Tier: ${String(organizationalTier || 'Not specified')}

Rules:
- Extract every qualification, employment record (company, role, dates/duration, key responsibilities, stated achievements), technical skill, software/tool knowledge, and certification ACTUALLY stated in the CV.
- Never invent or infer unstated facts (e.g., if a degree year, employer location, or team size is missing, do not guess).
- In "notStatedInCv", list notable items that recruiters commonly expect for this department/designation but are NOT mentioned in the CV.
- In "verificationFlags", list specific claims, vague metrics, employment date gaps, overlapping roles, title jumps, or broad statements in the CV that should be verified during the interview.
- Do NOT include or comment on protected personal traits (age, date of birth, gender, marital status, religion, caste, race, photo, nationality, or disability) in any field.`;

    const analysis = await runStructuredInteraction({
      systemInstruction: SYSTEM_BASE,
      input: [...doc.blocks, { type: 'text', text: promptText }],
      thinkingLevel: 'medium',
      schema: {
        type: 'object',
        properties: {
          candidateLabel: { type: 'string', description: 'Candidate full name if present, else "Candidate (Name not stated)".' },
          contactEmail: { type: 'string', description: 'Email if stated, else empty string.' },
          currentOrLatestRole: { type: 'string' },
          totalStatedExperience: { type: 'string' },
          summary: { type: 'string', description: 'Factual 2-3 sentence career summary based strictly on CV evidence.' },
          qualifications: { type: 'array', items: { type: 'string' } },
          employmentHistory: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                organization: { type: 'string' },
                role: { type: 'string' },
                duration: { type: 'string' },
                responsibilities: { type: 'array', items: { type: 'string' } },
                achievements: { type: 'array', items: { type: 'string' } },
              },
              required: ['organization', 'role', 'duration', 'responsibilities', 'achievements'],
            },
          },
          technicalSkills: { type: 'array', items: { type: 'string' } },
          softwareKnowledge: { type: 'array', items: { type: 'string' } },
          certifications: { type: 'array', items: { type: 'string' } },
          keyAchievements: { type: 'array', items: { type: 'string' } },
          notStatedInCv: { type: 'array', items: { type: 'string' } },
          verificationFlags: { type: 'array', items: { type: 'string' } },
        },
        required: [
          'candidateLabel',
          'contactEmail',
          'currentOrLatestRole',
          'totalStatedExperience',
          'summary',
          'qualifications',
          'employmentHistory',
          'technicalSkills',
          'softwareKnowledge',
          'certifications',
          'keyAchievements',
          'notStatedInCv',
          'verificationFlags',
        ],
      },
    });

    res.json({
      ...(analysis as Record<string, unknown>),
      sourceFileName: doc.sourceFileName,
      rawTextExcerpt: doc.extractedExcerpt,
    });
  } catch (err) {
    sendApiError(res, err, 'Failed to analyse candidate CV.');
  }
});

// Step 5: Match CV with vacancy
app.post('/api/cv/match', async (req: Request, res: Response) => {
  try {
    const { department, designation, organizationalTier, vacancy, cvAnalysis } = req.body ?? {};
    if (!cvAnalysis) {
      throw Object.assign(new Error('Please upload and analyse a candidate CV first.'), { status: 400 });
    }

    const prompt = `Compare this candidate's factual CV profile strictly against the vacancy requirements and produce a transparent, evidence-backed matching assessment.

Target Role:
- Department: ${String(department || '')}
- Designation: ${String(designation || '')}
- Organisational Tier: ${String(organizationalTier || '')}

Vacancy Requirements:
${JSON.stringify(vacancy || {})}

Candidate CV Analysis:
${JSON.stringify(cvAnalysis)}

Instructions:
- Provide 6 weighted criteriaScores (weights must sum to 100): e.g. Experience Relevance, Education & Qualifications, Technical & Functional Skills, Software / Tool Proficiency, Industry & Domain Alignment, Responsibility Scope & Leadership (adjusted appropriately for the organisational tier).
- Score each criterion from 0 to 100. Make overallScore equal the exact rounded weighted average of criteriaScores.
- Cite concrete CV evidence (exact roles, employers, certifications, tools) and exact vacancy expectations for every criterion. Never invent evidence.
- fitLabel: "Strong Match" (80-100), "Good Match" (65-79), "Partial Match" (45-64), "Weak Match" (0-44).
- Include specific missing skills, claims requiring verification, relevant experience, strengths, and any clarification notes where the vacancy or CV lacks detail.`;

    const matchResult = await runStructuredInteraction({
      systemInstruction: SYSTEM_BASE,
      input: prompt,
      thinkingLevel: 'medium',
      schema: {
        type: 'object',
        properties: {
          overallScore: { type: 'integer' },
          fitLabel: { type: 'string', enum: ['Strong Match', 'Good Match', 'Partial Match', 'Weak Match'] },
          executiveSummary: { type: 'string' },
          criteriaScores: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                criterion: { type: 'string' },
                weight: { type: 'integer' },
                score: { type: 'integer' },
                status: { type: 'string', enum: ['Strong', 'Partial', 'Gap', 'Unverified'] },
                cvEvidence: { type: 'string' },
                vacancyExpectation: { type: 'string' },
                rationale: { type: 'string' },
              },
              required: [
                'criterion',
                'weight',
                'score',
                'status',
                'cvEvidence',
                'vacancyExpectation',
                'rationale',
              ],
            },
          },
          relevantExperience: { type: 'array', items: { type: 'string' } },
          strengths: { type: 'array', items: { type: 'string' } },
          missingSkills: { type: 'array', items: { type: 'string' } },
          claimsRequiringVerification: { type: 'array', items: { type: 'string' } },
          clarificationNotes: { type: 'array', items: { type: 'string' } },
        },
        required: [
          'overallScore',
          'fitLabel',
          'executiveSummary',
          'criteriaScores',
          'relevantExperience',
          'strengths',
          'missingSkills',
          'claimsRequiringVerification',
          'clarificationNotes',
        ],
      },
    });

    res.json(matchResult);
  } catch (err) {
    sendApiError(res, err, 'Failed to match candidate CV with vacancy.');
  }
});

// Step 6 & 7: Generate customised interview questions + answer guides
app.post('/api/questions/generate', async (req: Request, res: Response) => {
  try {
    const { department, designation, organizationalTier, vacancy, cvAnalysis, matchResult, questionCount } = req.body ?? {};
    const targetCount = Math.min(Math.max(Number(questionCount) || 14, 10), 20);
    const isSeniorOrExec = /Senior Management|Executive Leadership|C-Suite/i.test(String(organizationalTier || ''));

    const prompt = `Generate ${targetCount} deeply customised, unbiased, professional interview questions AND full answer guides for this specific candidate and vacancy.

Target Role:
- Department: ${String(department || '')}
- Designation: ${String(designation || '')}
- Organisational Tier: ${String(organizationalTier || '')}

Vacancy Requirements:
${JSON.stringify(vacancy || {})}

Candidate CV Analysis:
${JSON.stringify(cvAnalysis || {})}

CV-to-Vacancy Match & Verification Flags:
${JSON.stringify(matchResult || {})}

Mandatory Question Rules:
1. NEVER generate generic textbook questions when a CV-specific question can be asked. Reference the candidate's actual employers, projects, software tools, achievements, gaps, or verification claims explicitly.
2. Cover ALL required categories across the ${targetCount} questions:
   - "CV-Specific" (at least 2-3 probing exact CV claims, gaps, or achievements)
   - "Technical" (calibrated to the exact department & software/stack)
   - "Functional" (core departmental workflow mastery)
   - "Practical" (realistic hands-on scenario or deliverable)
   - "Situational" (hypothetical job challenge tied to this role)
   - "Behavioural" (past-experience STAR prompt)
   - "Analytical" (problem-solving, trade-offs, data/metrics interpretation)
   - "Leadership" (${isSeniorOrExec ? 'at least 2 questions on multi-team governance & culture' : 'scaled appropriately: self-leadership, peer mentoring, or team coaching'})
   - "Industry-Specific" (tied to the vacancy's industry/regulations)
   - "Strategic" (${isSeniorOrExec ? 'at least 2 board-level / P&L / transformation strategy questions' : '1 question connecting the role to broader departmental outcomes'})
3. Adjust difficulty appropriately to ${String(organizationalTier || 'Professional / Specialist')}.
4. For EVERY question, include:
   - expectedAnswerPoints: 3 to 5 flexible, substantive concepts (explicitly NOT restricting valid answers to one exact wording).
   - followUpQuestions: 2 sharp probing follow-ups.
   - evaluationCriteria: clear descriptions of "strong", "acceptable", and "weak" responses.
   - linkedTo: the exact CV claim, employer, skill, or vacancy requirement it tests.
   - verifiedClaim: true if this question specifically probes a claim flagged for verification.
5. Maintain strictly unbiased, non-discriminatory phrasing.`;

    const result = await runStructuredInteraction<{ questions: Array<Record<string, unknown>> }>({
      systemInstruction: SYSTEM_BASE,
      input: prompt,
      thinkingLevel: 'high',
      schema: {
        type: 'object',
        properties: {
          questions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                category: {
                  type: 'string',
                  enum: [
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
                  ],
                },
                difficulty: {
                  type: 'string',
                  enum: ['Foundational', 'Intermediate', 'Advanced', 'Executive'],
                },
                question: { type: 'string' },
                linkedTo: { type: 'string' },
                rationale: { type: 'string' },
                expectedAnswerPoints: { type: 'array', items: { type: 'string' } },
                followUpQuestions: { type: 'array', items: { type: 'string' } },
                evaluationCriteria: {
                  type: 'object',
                  properties: {
                    strong: { type: 'string' },
                    acceptable: { type: 'string' },
                    weak: { type: 'string' },
                  },
                  required: ['strong', 'acceptable', 'weak'],
                },
                verifiedClaim: { type: 'boolean' },
              },
              required: [
                'id',
                'category',
                'difficulty',
                'question',
                'linkedTo',
                'rationale',
                'expectedAnswerPoints',
                'followUpQuestions',
                'evaluationCriteria',
                'verifiedClaim',
              ],
            },
          },
        },
        required: ['questions'],
      },
    });

    const normalized = (result.questions || []).map((q, idx) => ({
      ...q,
      id: `q-${Date.now()}-${idx + 1}`,
      interviewerNote: '',
      interviewerScore: null,
      isCustom: false,
    }));

    res.json({ questions: normalized });
  } catch (err) {
    sendApiError(res, err, 'Failed to generate customised interview questions.');
  }
});

// Regenerate a single question in place
app.post('/api/questions/regenerate-one', async (req: Request, res: Response) => {
  try {
    const { department, designation, organizationalTier, vacancy, cvAnalysis, category, previousQuestion, existingQuestions } = req.body ?? {};

    const prompt = `Generate ONE fresh, deeply customised interview question AND answer guide in the category "${String(category || 'CV-Specific')}" to replace an existing question.
Department: ${String(department || '')}
Designation: ${String(designation || '')}
Tier: ${String(organizationalTier || '')}
Vacancy: ${JSON.stringify(vacancy || {})}
CV Analysis: ${JSON.stringify(cvAnalysis || {})}
Question to replace (do NOT repeat): ${String(previousQuestion || '')}
Other existing questions (avoid duplicating): ${JSON.stringify((existingQuestions || []).slice(0, 16))}

Keep expectedAnswerPoints flexible (do not demand one exact wording).`;

    const q = await runStructuredInteraction<Record<string, unknown>>({
      systemInstruction: SYSTEM_BASE,
      input: prompt,
      thinkingLevel: 'low',
      schema: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            enum: [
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
            ],
          },
          difficulty: {
            type: 'string',
            enum: ['Foundational', 'Intermediate', 'Advanced', 'Executive'],
          },
          question: { type: 'string' },
          linkedTo: { type: 'string' },
          rationale: { type: 'string' },
          expectedAnswerPoints: { type: 'array', items: { type: 'string' } },
          followUpQuestions: { type: 'array', items: { type: 'string' } },
          evaluationCriteria: {
            type: 'object',
            properties: {
              strong: { type: 'string' },
              acceptable: { type: 'string' },
              weak: { type: 'string' },
            },
            required: ['strong', 'acceptable', 'weak'],
          },
          verifiedClaim: { type: 'boolean' },
        },
        required: [
          'category',
          'difficulty',
          'question',
          'linkedTo',
          'rationale',
          'expectedAnswerPoints',
          'followUpQuestions',
          'evaluationCriteria',
          'verifiedClaim',
        ],
      },
    });

    res.json({ question: q });
  } catch (err) {
    sendApiError(res, err, 'Failed to regenerate question.');
  }
});

// Step 8: Structured candidate evaluation
app.post('/api/evaluate', async (req: Request, res: Response) => {
  try {
    const {
      department,
      designation,
      organizationalTier,
      vacancy,
      cvAnalysis,
      matchResult,
      questions,
      interviewerOverallObservations,
    } = req.body ?? {};

    const scoredQuestions = Array.isArray(questions)
      ? questions.map((q: Record<string, unknown>) => ({
          category: q.category,
          difficulty: q.difficulty,
          question: q.question,
          linkedTo: q.linkedTo,
          verifiedClaim: q.verifiedClaim,
          interviewerScoreOutOf5: q.interviewerScore,
          interviewerNote: q.interviewerNote,
        }))
      : [];

    const prompt = `Produce a structured, transparent, evidence-based candidate evaluation combining CV profile matching and recorded interviewer evidence.

Target Role:
- Department: ${String(department || '')}
- Designation: ${String(designation || '')}
- Organisational Tier: ${String(organizationalTier || '')}

Vacancy: ${JSON.stringify(vacancy || {})}
CV Analysis: ${JSON.stringify(cvAnalysis || {})}
Match Result Summary: ${JSON.stringify({
      overallScore: matchResult?.overallScore,
      fitLabel: matchResult?.fitLabel,
      strengths: matchResult?.strengths,
      missingSkills: matchResult?.missingSkills,
      claimsRequiringVerification: matchResult?.claimsRequiringVerification,
    })}
Interview Questions, Scores (1-5 or null if not scored), and Interviewer Notes:
${JSON.stringify(scoredQuestions)}
Overall Interviewer Observations: ${String(interviewerOverallObservations || 'None provided yet.')}

Evaluation Instructions:
1. Evaluate these 6 competencies (maxScore = 10 for each; score from 0 to 10):
   - Technical Knowledge
   - Relevant Experience
   - Practical Understanding
   - Communication
   - Analytical Ability
   - Leadership (set applicable=false ONLY for Entry & Training or Junior individual-contributor roles where leadership is not expected; explain why)
2. IMPORTANT: Distinguish clearly between what was observed in the interview notes/scores vs. what is inferred from the CV. If interviewer notes/scores are missing for a competency, explicitly state "Pending live interview evidence — preliminary score reflects CV documentation only" in reasoning and do NOT fabricate interview quotes!
3. Compute overallWeightedScore (0-100) consistently from the applicable competencies.
4. Provide a transparent recommendation ("Strongly Recommend", "Recommend", "Conditional / Proceed with Caution", "Hold / Additional Round", or "Do Not Proceed") and concise rationale.
5. Include a biasAndFairnessNote explicitly confirming the assessment excludes protected personal traits and that the final hiring decision remains with the authorised human recruitment team.`;

    const evaluation = await runStructuredInteraction<Record<string, unknown>>({
      systemInstruction: SYSTEM_BASE,
      input: prompt,
      thinkingLevel: 'high',
      schema: {
        type: 'object',
        properties: {
          overallWeightedScore: { type: 'integer' },
          recommendation: {
            type: 'string',
            enum: [
              'Strongly Recommend',
              'Recommend',
              'Conditional / Proceed with Caution',
              'Hold / Additional Round',
              'Do Not Proceed',
            ],
          },
          recommendationRationale: { type: 'string' },
          competencies: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                competency: { type: 'string' },
                applicable: { type: 'boolean' },
                score: { type: 'integer' },
                maxScore: { type: 'integer' },
                evidenceSummary: { type: 'string' },
                reasoning: { type: 'string' },
                strengthsObserved: { type: 'array', items: { type: 'string' } },
                concernsObserved: { type: 'array', items: { type: 'string' } },
              },
              required: [
                'competency',
                'applicable',
                'score',
                'maxScore',
                'evidenceSummary',
                'reasoning',
                'strengthsObserved',
                'concernsObserved',
              ],
            },
          },
          keyStrengths: { type: 'array', items: { type: 'string' } },
          developmentAreasOrRisks: { type: 'array', items: { type: 'string' } },
          claimsVerifiedSummary: { type: 'array', items: { type: 'string' } },
          biasAndFairnessNote: { type: 'string' },
        },
        required: [
          'overallWeightedScore',
          'recommendation',
          'recommendationRationale',
          'competencies',
          'keyStrengths',
          'developmentAreasOrRisks',
          'claimsVerifiedSummary',
          'biasAndFairnessNote',
        ],
      },
    });

    res.json({
      evaluation: {
        ...evaluation,
        interviewerOverallObservations: String(interviewerOverallObservations || ''),
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    sendApiError(res, err, 'Failed to generate candidate evaluation.');
  }
});

// Mount Vite in development, static dist in production
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meridian Hire server listening on http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
