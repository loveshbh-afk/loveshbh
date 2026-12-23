import { useMemo, useState } from 'react';
import { AlertCircle, Loader2, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { ALL_QUESTION_CATEGORIES } from '../data/catalog';
import type {
  CVAnalysis,
  CVMatchResult,
  InterviewQuestion,
  OrganizationalTier,
  QuestionCategory,
  QuestionDifficulty,
  VacancyRequirements,
} from '../types/recruitment';
import { generateInterviewQuestions, regenerateSingleQuestion } from '../services/api';
import { StepNavigationFooter } from './StepNavigationFooter';

interface Step6QuestionsProps {
  department: string;
  designation: string;
  organizationalTier: OrganizationalTier;
  vacancy: VacancyRequirements;
  cvAnalysis: CVAnalysis | null;
  matchResult: CVMatchResult | null;
  questions: InterviewQuestion[];
  onSetQuestions: (qs: InterviewQuestion[]) => void;
  onUpdateQuestion: (id: string, patch: Partial<InterviewQuestion>) => void;
  onDeleteQuestion: (id: string) => void;
  onAddCustomQuestion: (q: InterviewQuestion) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function Step6Questions({
  department,
  designation,
  organizationalTier,
  vacancy,
  cvAnalysis,
  matchResult,
  questions,
  onSetQuestions,
  onUpdateQuestion,
  onDeleteQuestion,
  onAddCustomQuestion,
  onBack,
  onContinue,
}: Step6QuestionsProps) {
  const [questionCount, setQuestionCount] = useState(14);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [onlyVerify, setOnlyVerify] = useState(false);
  const [loading, setLoading] = useState(false);
  const [regenId, setRegenId] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Custom question form
  const [showAddForm, setShowAddForm] = useState(false);
  const [customCategory, setCustomCategory] = useState<QuestionCategory>('Technical');
  const [customDifficulty, setCustomDifficulty] = useState<QuestionDifficulty>('Intermediate');
  const [customText, setCustomText] = useState('');
  const [customLinked, setCustomLinked] = useState('');

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (categoryFilter !== 'All' && q.category !== categoryFilter) return false;
      if (onlyVerify && !q.verifiedClaim) return false;
      return true;
    });
  }, [questions, categoryFilter, onlyVerify]);

  const handleGenerate = async () => {
    if (!cvAnalysis) return;
    setError('');
    setLoading(true);
    try {
      const res = await generateInterviewQuestions({
        department,
        designation,
        organizationalTier,
        vacancy,
        cvAnalysis,
        matchResult,
        questionCount,
      });
      onSetQuestions(res.questions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate interview questions.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerateOne = async (target: InterviewQuestion) => {
    if (!cvAnalysis) return;
    setError('');
    setRegenId(target.id);
    try {
      const res = await regenerateSingleQuestion({
        department,
        designation,
        organizationalTier,
        vacancy,
        cvAnalysis,
        category: target.category,
        previousQuestion: target.question,
        existingQuestions: questions.map((q) => q.question),
      });
      onUpdateQuestion(target.id, {
        ...res.question,
        interviewerNote: '',
        interviewerScore: null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to regenerate question.');
    } finally {
      setRegenId(null);
    }
  };

  const handleAddCustom = () => {
    if (!customText.trim()) return;
    onAddCustomQuestion({
      id: `custom-${Date.now()}`,
      category: customCategory,
      difficulty: customDifficulty,
      question: customText.trim(),
      linkedTo: customLinked.trim() || 'Hiring team custom requirement',
      rationale: 'Added manually by the recruitment team.',
      expectedAnswerPoints: [
        'Candidate addresses the core requirement with specific, real examples.',
        'Clear structure, sound judgement, and awareness of practical constraints.',
      ],
      followUpQuestions: ['What would you do differently if key assumptions changed?'],
      evaluationCriteria: {
        strong: 'Concrete, evidence-backed response aligned directly with role expectations.',
        acceptable: 'Reasonable approach with partial detail or limited measurable outcome.',
        weak: 'Vague, off-topic, or inconsistent with core responsibilities.',
      },
      interviewerNote: '',
      interviewerScore: null,
      isCustom: true,
    });
    setCustomText('');
    setCustomLinked('');
    setShowAddForm(false);
  };

  return (
    <div>
      <div className="mb-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-accent mb-2">
            Step 6 of 9 · {department} · {designation} · {organizationalTier}
          </p>
          <h1 className="text-2xl sm:text-[32px] font-semibold tracking-tight text-ink leading-tight">
            Customised interview questions
          </h1>
          <p className="mt-2.5 text-[15px] text-ink-muted max-w-2xl leading-relaxed">
            Tailored across all 10 question dimensions using the candidate&apos;s actual employment history, stated achievements, skill gaps, and organisational tier.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <select
            aria-label="Number of questions"
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="px-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink tabular-nums"
          >
            <option value={12}>12 questions</option>
            <option value={14}>14 questions</option>
            <option value={16}>16 questions</option>
            <option value={18}>18 questions</option>
          </select>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading || !cvAnalysis}
            className="inline-flex items-center gap-2 py-2.5 px-5 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            {loading ? 'Generating...' : questions.length ? 'Regenerate Set' : 'Generate Questions'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-md border border-red-200 bg-red-50 flex items-start gap-2.5 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!questions.length && !loading && (
        <div className="p-10 rounded-lg border border-dashed border-line-strong bg-surface text-center">
          <h2 className="text-base font-semibold text-ink">
            {cvAnalysis ? 'Ready to build role- & CV-specific question set' : 'Upload a candidate CV first'}
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted max-w-lg mx-auto">
            Questions span CV-Specific, Technical, Functional, Practical, Situational, Behavioural, Analytical, Leadership, Industry-Specific, and Strategic categories — each paired with a full answer guide.
          </p>
          {cvAnalysis && (
            <button
              type="button"
              onClick={handleGenerate}
              className="mt-5 inline-flex items-center gap-2 py-2.5 px-5 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover cursor-pointer"
            >
              Generate Customised Questions
            </button>
          )}
        </div>
      )}

      {loading && (
        <div className="p-10 rounded-lg border border-line bg-surface flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 text-accent animate-spin" />
          <p className="text-sm font-medium text-ink">Drafting customised interview questions &amp; evaluation rubrics...</p>
          <p className="text-xs text-ink-subtle">Anchoring questions to specific CV claims, vacancy deliverables, and tier complexity.</p>
        </div>
      )}

      {questions.length > 0 && !loading && (
        <>
          {/* Filter & Add Toolbar */}
          <div className="mb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCategoryFilter('All')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                  categoryFilter === 'All'
                    ? 'bg-accent text-white'
                    : 'bg-surface border border-line text-ink-muted hover:text-ink'
                }`}
              >
                All ({questions.length})
              </button>
              {ALL_QUESTION_CATEGORIES.filter((cat) => questions.some((q) => q.category === cat)).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                    categoryFilter === cat
                      ? 'bg-accent text-white'
                      : 'bg-surface border border-line text-ink-muted hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setOnlyVerify((v) => !v)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                  onlyVerify
                    ? 'bg-amber-700 text-white'
                    : 'bg-surface border border-line text-ink-muted hover:text-ink'
                }`}
              >
                Verification Only
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-md border border-line-strong bg-surface text-xs font-medium text-ink hover:bg-canvas cursor-pointer whitespace-nowrap self-start md:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Custom Question
            </button>
          </div>

          {showAddForm && (
            <div className="mb-5 p-5 rounded-lg border border-line bg-surface space-y-3">
              <h3 className="text-sm font-semibold text-ink">Add custom interview question</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value as QuestionCategory)}
                  className="px-3 py-2 rounded-md border border-line bg-surface text-sm text-ink"
                >
                  {ALL_QUESTION_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={customDifficulty}
                  onChange={(e) => setCustomDifficulty(e.target.value as QuestionDifficulty)}
                  className="px-3 py-2 rounded-md border border-line bg-surface text-sm text-ink"
                >
                  <option value="Foundational">Foundational</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Executive">Executive</option>
                </select>
                <input
                  type="text"
                  value={customLinked}
                  onChange={(e) => setCustomLinked(e.target.value)}
                  placeholder="Linked CV claim or skill (optional)"
                  className="px-3 py-2 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle"
                />
              </div>
              <textarea
                rows={2}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Write the exact interview question..."
                className="w-full px-3 py-2 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddCustom}
                  disabled={!customText.trim()}
                  className="py-2 px-4 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-45 cursor-pointer"
                >
                  Add Question
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="py-2 px-4 rounded-md border border-line bg-surface text-sm text-ink-muted hover:text-ink cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Question List */}
          <div className="rounded-lg border border-line bg-surface divide-y divide-line">
            {filtered.map((q) => {
              const index = questions.findIndex((x) => x.id === q.id) + 1;
              return (
                <article key={q.id} className="p-5 hover:bg-canvas/40">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-ink-subtle flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                        <span className="font-mono tabular-nums font-medium text-ink">Q{index}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-accent">{q.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{q.difficulty}</span>
                        {q.verifiedClaim && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-amber-800">Claim verification</span>
                          </>
                        )}
                      </p>
                      <h3 className="mt-1.5 text-[15.5px] font-medium text-ink leading-snug">
                        {q.question}
                      </h3>
                      <p className="mt-2 text-[13px] text-ink-muted leading-relaxed">
                        <span className="font-medium text-ink">Linked to:</span> {q.linkedTo} — {q.rationale}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {!q.isCustom && (
                        <button
                          type="button"
                          onClick={() => handleRegenerateOne(q)}
                          disabled={regenId === q.id}
                          title="Regenerate this question"
                          className="p-2 rounded-md text-ink-muted hover:text-ink hover:bg-canvas cursor-pointer disabled:opacity-45"
                        >
                          {regenId === q.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <RefreshCw className="w-4 h-4" />
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteQuestion(q.id)}
                        title="Remove question"
                        className="p-2 rounded-md text-ink-muted hover:text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
            {filtered.length === 0 && (
              <div className="p-8 text-center text-sm text-ink-muted">
                No questions match the current filter.
              </div>
            )}
          </div>
        </>
      )}

      <StepNavigationFooter
        onBack={onBack}
        backLabel="Profile Match"
        onNext={onContinue}
        nextLabel="Open Answer Guides & Scoring"
        nextDisabled={questions.length === 0}
        helperText={questions.length === 0 ? 'Generate questions to proceed to the answer guide workbench.' : undefined}
      />
    </div>
  );
}
