import { useState } from 'react';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import type {
  CVAnalysis,
  CVMatchResult,
  OrganizationalTier,
  VacancyRequirements,
} from '../types/recruitment';
import { matchCvWithVacancy } from '../services/api';
import { StepNavigationFooter } from './StepNavigationFooter';

interface Step5MatchProps {
  department: string;
  designation: string;
  organizationalTier: OrganizationalTier;
  vacancy: VacancyRequirements;
  cvAnalysis: CVAnalysis | null;
  matchResult: CVMatchResult | null;
  onMatched: (result: CVMatchResult) => void;
  onBack: () => void;
  onContinue: () => void;
}

function getStatusColor(status: 'Strong' | 'Partial' | 'Gap' | 'Unverified'): string {
  if (status === 'Strong') return 'text-emerald-700';
  if (status === 'Partial') return 'text-amber-700';
  if (status === 'Unverified') return 'text-slate-600';
  return 'text-red-700';
}

function getBarColor(score: number): string {
  if (score >= 75) return 'bg-emerald-600';
  if (score >= 50) return 'bg-amber-600';
  return 'bg-red-600';
}

export function Step5Match({
  department,
  designation,
  organizationalTier,
  vacancy,
  cvAnalysis,
  matchResult,
  onMatched,
  onBack,
  onContinue,
}: Step5MatchProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRunMatch = async () => {
    if (!cvAnalysis) return;
    setError('');
    setLoading(true);
    try {
      const res = await matchCvWithVacancy({
        department,
        designation,
        organizationalTier,
        vacancy,
        cvAnalysis,
      });
      onMatched(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compute CV-to-vacancy match.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-accent mb-2">
            Step 5 of 9 · {cvAnalysis?.candidateLabel || 'Candidate'} vs. {vacancy.title || designation}
          </p>
          <h1 className="text-2xl sm:text-[32px] font-semibold tracking-tight text-ink leading-tight">
            CV-to-vacancy match analysis
          </h1>
          <p className="mt-2.5 text-[15px] text-ink-muted max-w-2xl leading-relaxed">
            Every criterion score cites explicit evidence from the candidate CV and compares it transparently against the stated vacancy requirements.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunMatch}
          disabled={loading || !cvAnalysis}
          className="inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          {loading ? 'Comparing Profile...' : matchResult ? 'Re-run Match' : 'Run Match Analysis'}
        </button>
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-md border border-red-200 bg-red-50 flex items-start gap-2.5 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!matchResult && !loading && (
        <div className="p-10 rounded-lg border border-dashed border-line-strong bg-surface text-center">
          <h2 className="text-base font-semibold text-ink">
            {cvAnalysis ? 'Ready to compare CV against vacancy' : 'Upload a candidate CV first'}
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted max-w-md mx-auto">
            {cvAnalysis
              ? 'Run the matching engine to generate a transparent weighted score, missing skills inventory, and claim verification checklist.'
              : 'Complete Step 4 to analyse the candidate CV before running the vacancy match.'}
          </p>
          {cvAnalysis && (
            <button
              type="button"
              onClick={handleRunMatch}
              className="mt-5 inline-flex items-center gap-2 py-2.5 px-5 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover cursor-pointer"
            >
              Run Match Analysis
            </button>
          )}
        </div>
      )}

      {loading && (
        <div className="p-10 rounded-lg border border-line bg-surface flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 text-accent animate-spin" />
          <p className="text-sm font-medium text-ink">Evaluating criteria against CV evidence...</p>
          <p className="text-xs text-ink-subtle">Calculating weighted match breakdown and verification priorities.</p>
        </div>
      )}

      {matchResult && !loading && (
        <div className="space-y-6">
          {/* Score Header */}
          <div className="p-6 rounded-lg border border-line bg-surface grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-3 md:border-r md:border-line md:pr-6">
              <p className="text-xs font-medium text-ink-muted">Weighted match score</p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-mono text-4xl font-semibold tabular-nums text-ink">
                  {matchResult.overallScore}
                </span>
                <span className="font-mono text-sm text-ink-subtle">/100</span>
              </div>
              <p className="mt-1 text-sm font-medium text-accent">{matchResult.fitLabel}</p>
            </div>
            <div className="md:col-span-9">
              <p className="text-[14.5px] text-ink leading-relaxed">{matchResult.executiveSummary}</p>
            </div>
          </div>

          {/* Transparent Criteria Matrix */}
          <div className="rounded-lg border border-line bg-surface overflow-hidden">
            <div className="px-6 py-4 border-b border-line">
              <h2 className="text-[15px] font-semibold text-ink">Evidence-based scoring breakdown</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-line bg-canvas text-xs font-medium text-ink-muted">
                    <th className="py-3 px-6 whitespace-nowrap">Criterion</th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">Weight</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Score</th>
                    <th className="py-3 px-3 whitespace-nowrap">Status</th>
                    <th className="py-3 px-6 min-w-[260px]">Supporting CV evidence &amp; expectation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-sm">
                  {matchResult.criteriaScores.map((row, idx) => (
                    <tr key={idx} className="align-top hover:bg-canvas/60">
                      <td className="py-4 px-6 font-medium text-ink whitespace-nowrap">
                        {row.criterion}
                      </td>
                      <td className="py-4 px-3 text-right font-mono tabular-nums text-ink-muted whitespace-nowrap">
                        {row.weight}%
                      </td>
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <div className="flex flex-col items-end gap-1">
                          <span className="font-mono font-semibold tabular-nums text-ink">
                            {row.score}
                          </span>
                          <div className="w-16 h-1.5 rounded-full bg-line overflow-hidden">
                            <div
                              className={`h-full rounded-full ${getBarColor(row.score)}`}
                              style={{ width: `${Math.min(Math.max(row.score, 0), 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className={`py-4 px-3 text-xs font-semibold whitespace-nowrap ${getStatusColor(row.status)}`}>
                        {row.status}
                      </td>
                      <td className="py-4 px-6 space-y-1.5 text-[13px] leading-relaxed">
                        <p className="text-ink"><span className="font-medium text-ink-muted">CV evidence:</span> {row.cvEvidence}</p>
                        <p className="text-ink-muted"><span className="font-medium">Required:</span> {row.vacancyExpectation}</p>
                        <p className="text-ink-subtle text-xs">{row.rationale}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Strengths / Gaps / Claims */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="p-5 rounded-lg border border-line bg-surface">
              <h3 className="text-sm font-semibold text-ink">Key strengths &amp; alignment</h3>
              <ul className="mt-3 space-y-2 text-[13.5px] text-ink-muted">
                {matchResult.strengths.map((s, i) => (
                  <li key={i} className="leading-relaxed">• {s}</li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-lg border border-line bg-surface">
              <h3 className="text-sm font-semibold text-ink">Missing or unverified skills</h3>
              {matchResult.missingSkills.length > 0 ? (
                <ul className="mt-3 space-y-2 text-[13.5px] text-ink-muted">
                  {matchResult.missingSkills.map((m, i) => (
                    <li key={i} className="leading-relaxed">• {m}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-[13.5px] text-ink-subtle">No critical skill gaps identified from CV documentation.</p>
              )}
            </div>

            <div className="p-5 rounded-lg border border-amber-200 bg-amber-50/60">
              <h3 className="text-sm font-semibold text-amber-950">Claims to verify in interview</h3>
              {matchResult.claimsRequiringVerification.length > 0 ? (
                <ul className="mt-3 space-y-2 text-[13.5px] text-amber-950/90">
                  {matchResult.claimsRequiringVerification.map((c, i) => (
                    <li key={i} className="leading-relaxed">• {c}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-[13.5px] text-amber-900">All major claims appear clearly documented.</p>
              )}
            </div>
          </div>

          {matchResult.relevantExperience.length > 0 && (
            <div className="p-5 rounded-lg border border-line bg-surface">
              <h3 className="text-sm font-semibold text-ink">Directly relevant experience</h3>
              <ul className="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-[13.5px] text-ink-muted">
                {matchResult.relevantExperience.map((item, i) => (
                  <li key={i}>• {item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <StepNavigationFooter
        onBack={onBack}
        backLabel="Upload CV"
        onNext={onContinue}
        nextLabel="Continue to Interview Questions"
        nextDisabled={!cvAnalysis}
        helperText={!matchResult && cvAnalysis ? 'Running Match Analysis first produces sharper verification questions.' : undefined}
      />
    </div>
  );
}
