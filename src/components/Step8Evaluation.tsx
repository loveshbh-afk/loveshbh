import { useState } from 'react';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import type {
  CVAnalysis,
  CVMatchResult,
  CandidateEvaluation,
  InterviewQuestion,
  OrganizationalTier,
  VacancyRequirements,
} from '../types/recruitment';
import { evaluateCandidate } from '../services/api';
import { StepNavigationFooter } from './StepNavigationFooter';

interface Step8EvaluationProps {
  department: string;
  designation: string;
  organizationalTier: OrganizationalTier;
  vacancy: VacancyRequirements;
  cvAnalysis: CVAnalysis | null;
  matchResult: CVMatchResult | null;
  questions: InterviewQuestion[];
  evaluation: CandidateEvaluation | null;
  onSetEvaluation: (ev: CandidateEvaluation) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function Step8Evaluation({
  department,
  designation,
  organizationalTier,
  vacancy,
  cvAnalysis,
  matchResult,
  questions,
  evaluation,
  onSetEvaluation,
  onBack,
  onContinue,
}: Step8EvaluationProps) {
  const [observations, setObservations] = useState(
    evaluation?.interviewerOverallObservations || ''
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const scoredCount = questions.filter((q) => q.interviewerScore !== null).length;

  const handleGenerate = async () => {
    if (!cvAnalysis) return;
    setError('');
    setLoading(true);
    try {
      const res = await evaluateCandidate({
        department,
        designation,
        organizationalTier,
        vacancy,
        cvAnalysis,
        matchResult,
        questions,
        interviewerOverallObservations: observations,
      });
      onSetEvaluation(res.evaluation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate candidate evaluation.');
    } finally {
      setLoading(false);
    }
  };

  const handleOverrideScore = (idx: number, newScore: number) => {
    if (!evaluation) return;
    const clamped = Math.min(Math.max(newScore, 0), 10);
    const updated = evaluation.competencies.map((c, i) =>
      i === idx ? { ...c, score: clamped } : c
    );
    const applicable = updated.filter((c) => c.applicable);
    const total = applicable.reduce((sum, c) => sum + (c.score / (c.maxScore || 10)) * 100, 0);
    const overallWeightedScore = applicable.length ? Math.round(total / applicable.length) : 0;

    onSetEvaluation({
      ...evaluation,
      competencies: updated,
      overallWeightedScore,
      interviewerOverallObservations: observations,
    });
  };

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-medium text-accent mb-2">
          Step 8 of 9 · {cvAnalysis?.candidateLabel || 'Candidate'}
        </p>
        <h1 className="text-2xl sm:text-[32px] font-semibold tracking-tight text-ink leading-tight">
          Structured candidate evaluation
        </h1>
        <p className="mt-2.5 text-[15px] text-ink-muted max-w-2xl leading-relaxed">
          Synthesise CV evidence, recorded question scores ({scoredCount} of {questions.length} scored), and overall interviewer observations into a transparent competency assessment. You may manually adjust any score below.
        </p>
      </div>

      {/* Overall Interviewer Observations */}
      <div className="p-6 rounded-lg border border-line bg-surface space-y-4">
        <div>
          <label htmlFor="overall-obs" className="block text-sm font-semibold text-ink mb-1">
            Overall interviewer observations
          </label>
          <p className="text-[13px] text-ink-muted mb-2.5">
            Summarise key impressions of clarity, depth, practical judgement, ownership, and any claims clarified or unresolved during the interview.
          </p>
          <textarea
            id="overall-obs"
            rows={4}
            value={observations}
            onChange={(e) => {
              const val = e.target.value;
              setObservations(val);
              if (evaluation) {
                onSetEvaluation({ ...evaluation, interviewerOverallObservations: val });
              }
            }}
            placeholder="Record overall interview observations (no protected or non-job-related personal remarks)..."
            className="w-full px-3 py-2.5 rounded-md border border-line bg-canvas text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:bg-surface"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-xs text-ink-subtle">
            {scoredCount === 0
              ? 'No question scores recorded yet — evaluation will clearly flag CV-only items as preliminary.'
              : `${scoredCount} question score${scoredCount === 1 ? '' : 's'} will be incorporated alongside CV evidence.`}
          </p>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading || !cvAnalysis}
            className="inline-flex items-center gap-2 py-2.5 px-5 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            {loading ? 'Evaluating...' : evaluation ? 'Re-run Evaluation' : 'Generate Evaluation'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-5 p-3.5 rounded-md border border-red-200 bg-red-50 flex items-start gap-2.5 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="mt-6 p-10 rounded-lg border border-line bg-surface flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 text-accent animate-spin" />
          <p className="text-sm font-medium text-ink">Building evidence-based competency evaluation...</p>
          <p className="text-xs text-ink-subtle">Separating verified interview evidence from preliminary CV documentation.</p>
        </div>
      )}

      {evaluation && !loading && (
        <div className="mt-6 space-y-6">
          {/* Summary */}
          <div className="p-6 rounded-lg border border-line bg-surface grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-3 md:border-r md:border-line md:pr-6">
              <p className="text-xs font-medium text-ink-muted">Overall competency score</p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-mono text-4xl font-semibold tabular-nums text-ink">
                  {evaluation.overallWeightedScore}
                </span>
                <span className="font-mono text-sm text-ink-subtle">/100</span>
              </div>
              <p className="mt-1 text-sm font-medium text-accent">{evaluation.recommendation}</p>
            </div>
            <div className="md:col-span-9 space-y-2">
              <p className="text-xs font-semibold text-ink-muted">AI-assisted recommendation rationale</p>
              <p className="text-[14.5px] text-ink leading-relaxed">
                {evaluation.recommendationRationale}
              </p>
            </div>
          </div>

          {/* Competencies Table with Human Override */}
          <div className="rounded-lg border border-line bg-surface overflow-hidden">
            <div className="px-6 py-4 border-b border-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
              <h2 className="text-[15px] font-semibold text-ink">Competency assessment matrix</h2>
              <p className="text-xs text-ink-subtle">Adjust any score (0–10) to apply human reviewer calibration.</p>
            </div>
            <div className="divide-y divide-line">
              {evaluation.competencies.map((comp, idx) => (
                <div key={comp.competency} className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-3">
                    <h3 className="text-[14.5px] font-semibold text-ink">{comp.competency}</h3>
                    {comp.applicable ? (
                      <div className="mt-2 flex items-center gap-3">
                        <input
                          type="range"
                          min={0}
                          max={comp.maxScore || 10}
                          step={1}
                          value={comp.score}
                          onChange={(e) => handleOverrideScore(idx, Number(e.target.value))}
                          aria-label={`${comp.competency} score`}
                          className="w-28 accent-accent cursor-pointer"
                        />
                        <span className="font-mono text-sm font-semibold tabular-nums text-ink whitespace-nowrap">
                          {comp.score}/{comp.maxScore || 10}
                        </span>
                      </div>
                    ) : (
                      <p className="mt-1 text-xs text-ink-subtle">Not applicable for this tier</p>
                    )}
                  </div>

                  <div className="lg:col-span-9 space-y-1.5 text-[13.5px] leading-relaxed">
                    <p className="text-ink"><span className="font-medium text-ink-muted">Evidence:</span> {comp.evidenceSummary}</p>
                    <p className="text-ink-muted">{comp.reasoning}</p>
                    {(comp.strengthsObserved.length > 0 || comp.concernsObserved.length > 0) && (
                      <div className="pt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        {comp.strengthsObserved.length > 0 && (
                          <p className="text-emerald-800">
                            <span className="font-semibold">Strengths:</span> {comp.strengthsObserved.join('; ')}
                          </p>
                        )}
                        {comp.concernsObserved.length > 0 && (
                          <p className="text-amber-900">
                            <span className="font-semibold">Watch areas:</span> {comp.concernsObserved.join('; ')}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-5 rounded-lg border border-line bg-surface">
              <h3 className="text-sm font-semibold text-ink">Key strengths</h3>
              <ul className="mt-2.5 space-y-1.5 text-[13.5px] text-ink-muted">
                {evaluation.keyStrengths.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
            <div className="p-5 rounded-lg border border-line bg-surface">
              <h3 className="text-sm font-semibold text-ink">Risks &amp; development areas</h3>
              <ul className="mt-2.5 space-y-1.5 text-[13.5px] text-ink-muted">
                {evaluation.developmentAreasOrRisks.map((r, i) => (
                  <li key={i}>• {r}</li>
                ))}
              </ul>
            </div>
          </div>

          {evaluation.claimsVerifiedSummary.length > 0 && (
            <div className="p-5 rounded-lg border border-line bg-surface">
              <h3 className="text-sm font-semibold text-ink">Claim verification summary</h3>
              <ul className="mt-2.5 space-y-1.5 text-[13.5px] text-ink-muted">
                {evaluation.claimsVerifiedSummary.map((item, i) => (
                  <li key={i}>• {item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="p-4 rounded-md border border-line bg-canvas text-xs text-ink-muted leading-relaxed">
            <span className="font-semibold text-ink">Governance &amp; fairness note: </span>
            {evaluation.biasAndFairnessNote}
          </div>
        </div>
      )}

      <StepNavigationFooter
        onBack={onBack}
        backLabel="Answer Guides"
        onNext={onContinue}
        nextLabel="Continue to Final Report"
      />
    </div>
  );
}
