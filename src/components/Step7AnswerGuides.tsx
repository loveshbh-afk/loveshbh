import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { InterviewQuestion } from '../types/recruitment';
import { StepNavigationFooter } from './StepNavigationFooter';

interface Step7AnswerGuidesProps {
  questions: InterviewQuestion[];
  onUpdateQuestion: (id: string, patch: Partial<InterviewQuestion>) => void;
  onBack: () => void;
  onContinue: () => void;
}

const SCORE_LABELS: Record<number, string> = {
  1: 'Poor',
  2: 'Below Bar',
  3: 'Acceptable',
  4: 'Strong',
  5: 'Exceptional',
};

export function Step7AnswerGuides({
  questions,
  onUpdateQuestion,
  onBack,
  onContinue,
}: Step7AnswerGuidesProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(questions.slice(0, 3).map((q) => q.id))
  );
  const [filterMode, setFilterMode] = useState<'all' | 'unscored' | 'scored' | 'verify'>('all');

  const scoredCount = questions.filter((q) => q.interviewerScore !== null).length;

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (filterMode === 'unscored') return q.interviewerScore === null;
      if (filterMode === 'scored') return q.interviewerScore !== null;
      if (filterMode === 'verify') return Boolean(q.verifiedClaim);
      return true;
    });
  }, [questions, filterMode]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setExpandedIds(new Set(questions.map((q) => q.id)));
  const collapseAll = () => setExpandedIds(new Set());

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-accent mb-2">
            Step 7 of 9 · Interviewer Guide &amp; Live Scoring
          </p>
          <h1 className="text-2xl sm:text-[32px] font-semibold tracking-tight text-ink leading-tight">
            Answer guides &amp; live scoring
          </h1>
          <p className="mt-2.5 text-[15px] text-ink-muted max-w-2xl leading-relaxed">
            Expected answer points represent substantive concepts, not a single required wording. Record observations and a 1–5 score for each question during or after the interview.
          </p>
        </div>

        <div className="text-left sm:text-right shrink-0">
          <p className="text-xs text-ink-muted">Scoring progress</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-ink">
            {scoredCount} / {questions.length}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'all', label: `All (${questions.length})` },
            { key: 'unscored', label: `Unscored (${questions.length - scoredCount})` },
            { key: 'scored', label: `Scored (${scoredCount})` },
            { key: 'verify', label: 'Claim Checks' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilterMode(tab.key as typeof filterMode)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                filterMode === tab.key
                  ? 'bg-accent text-white'
                  : 'bg-surface border border-line text-ink-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs font-medium">
          <button
            type="button"
            onClick={expandAll}
            className="text-accent hover:underline cursor-pointer whitespace-nowrap"
          >
            Expand all
          </button>
          <span className="text-line-strong" aria-hidden="true">|</span>
          <button
            type="button"
            onClick={collapseAll}
            className="text-ink-muted hover:text-ink cursor-pointer whitespace-nowrap"
          >
            Collapse all
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((q) => {
          const idx = questions.findIndex((x) => x.id === q.id) + 1;
          const isOpen = expandedIds.has(q.id);
          return (
            <article key={q.id} className="rounded-lg border border-line bg-surface overflow-hidden">
              <button
                type="button"
                onClick={() => toggleExpand(q.id)}
                className="w-full text-left p-5 flex items-start justify-between gap-4 hover:bg-canvas/50 cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-ink-subtle flex flex-wrap items-center gap-x-1.5">
                    <span className="font-mono font-medium tabular-nums text-ink">Q{idx}</span>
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
                    {q.interviewerScore !== null && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-medium tabular-nums text-emerald-700">
                          Scored {q.interviewerScore}/5 ({SCORE_LABELS[q.interviewerScore]})
                        </span>
                      </>
                    )}
                  </p>
                  <h3 className="mt-1.5 text-[15px] font-semibold text-ink leading-snug">
                    {q.question}
                  </h3>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-5 h-5 text-ink-subtle shrink-0 mt-0.5" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-ink-subtle shrink-0 mt-0.5" />
                )}
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-4 border-t border-line space-y-5">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div>
                      <h4 className="text-xs font-semibold text-ink-muted mb-2">
                        Expected answer points (flexible wording)
                      </h4>
                      <ul className="space-y-1.5 text-[13.5px] text-ink leading-relaxed">
                        {q.expectedAnswerPoints.map((pt, i) => (
                          <li key={i}>• {pt}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-xs font-semibold text-ink-muted mb-2">
                        Follow-up probing questions
                      </h4>
                      <ul className="space-y-1.5 text-[13.5px] text-ink-muted leading-relaxed">
                        {q.followUpQuestions.map((fu, i) => (
                          <li key={i}>• {fu}</li>
                        ))}
                      </ul>
                      <p className="mt-3 text-xs text-ink-subtle">
                        <span className="font-medium text-ink-muted">Focus:</span> {q.linkedTo}
                      </p>
                    </div>
                  </div>

                  {/* Rubric */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-line text-[12.5px]">
                    <div>
                      <p className="font-semibold text-emerald-800 mb-1">Strong response</p>
                      <p className="text-ink-muted leading-relaxed">{q.evaluationCriteria.strong}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-amber-800 mb-1">Acceptable response</p>
                      <p className="text-ink-muted leading-relaxed">{q.evaluationCriteria.acceptable}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-red-800 mb-1">Weak / concern</p>
                      <p className="text-ink-muted leading-relaxed">{q.evaluationCriteria.weak}</p>
                    </div>
                  </div>

                  {/* Live Interviewer Rating & Notes */}
                  <div className="pt-4 border-t border-line space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <span className="text-xs font-semibold text-ink">Interviewer score</span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((val) => {
                          const active = q.interviewerScore === val;
                          return (
                            <button
                              key={val}
                              type="button"
                              onClick={() =>
                                onUpdateQuestion(q.id, {
                                  interviewerScore: active ? null : val,
                                })
                              }
                              className={`px-3 py-1.5 rounded-md border text-xs font-medium cursor-pointer tabular-nums whitespace-nowrap ${
                                active
                                  ? 'bg-accent border-accent text-white'
                                  : 'bg-canvas border-line text-ink-muted hover:text-ink hover:border-line-strong'
                              }`}
                            >
                              {val} · {SCORE_LABELS[val]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label htmlFor={`note-${q.id}`} className="block text-xs font-medium text-ink-muted mb-1">
                        Interviewer observations &amp; candidate response notes
                      </label>
                      <textarea
                        id={`note-${q.id}`}
                        rows={2}
                        value={q.interviewerNote}
                        onChange={(e) => onUpdateQuestion(q.id, { interviewerNote: e.target.value })}
                        placeholder="Record specific examples, accuracy, gaps, or verification outcomes..."
                        className="w-full px-3 py-2 rounded-md border border-line bg-canvas text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:bg-surface"
                      />
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="p-8 rounded-lg border border-dashed border-line bg-surface text-center text-sm text-ink-muted">
            No questions match this filter.
          </div>
        )}
      </div>

      <StepNavigationFooter
        onBack={onBack}
        backLabel="Question Bank"
        onNext={onContinue}
        nextLabel="Continue to Evaluation"
      />
    </div>
  );
}
