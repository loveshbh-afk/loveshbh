import { Download, FileJson, Printer } from 'lucide-react';
import type { HumanDecision, HumanDecisionRecord, RecruitmentAssessment } from '../types/recruitment';
import { buildMarkdownReport, downloadTextFile } from '../utils/exportReport';
import { StepNavigationFooter } from './StepNavigationFooter';

interface Step9ReportProps {
  assessment: RecruitmentAssessment;
  onUpdateHumanDecision: (patch: Partial<HumanDecisionRecord>) => void;
  onBack: () => void;
  onDuplicateForNewCandidate: () => void;
}

const HUMAN_DECISIONS: HumanDecision[] = [
  'Pending Human Review',
  'Advance to Next Round',
  'Extend Offer',
  'Hold in Talent Pool',
  'Do Not Advance',
];

export function Step9Report({
  assessment,
  onUpdateHumanDecision,
  onBack,
  onDuplicateForNewCandidate,
}: Step9ReportProps) {
  const safeSlug = (assessment.cvAnalysis?.candidateLabel || 'candidate')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const handleDownloadMarkdown = () => {
    const md = buildMarkdownReport(assessment);
    downloadTextFile(md, `interview-report-${safeSlug || 'candidate'}.md`, 'text/markdown;charset=utf-8');
  };

  const handleDownloadJson = () => {
    downloadTextFile(
      JSON.stringify(assessment, null, 2),
      `interview-report-${safeSlug || 'candidate'}.json`,
      'application/json;charset=utf-8'
    );
  };

  const handlePrint = () => {
    window.print();
  };

  const candidateName = assessment.cvAnalysis?.candidateLabel || 'Candidate name not stated';
  const roleTitle = assessment.vacancy.title || assessment.designation || 'Untitled Vacancy';

  return (
    <div>
      {/* Action Toolbar (Hidden in print) */}
      <div className="mb-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-medium text-accent mb-2">
            Step 9 of 9 · Final Dossier
          </p>
          <h1 className="text-2xl sm:text-[32px] font-semibold tracking-tight text-ink leading-tight">
            Candidate interview report
          </h1>
          <p className="mt-2 text-[15px] text-ink-muted max-w-2xl leading-relaxed">
            Review the complete assessment record below, enter the authorised human hiring decision, and print or export for archival review.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 py-2.5 px-4 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-2 py-2.5 px-3.5 rounded-md border border-line bg-surface text-sm font-medium text-ink hover:bg-canvas cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Markdown
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-2 py-2.5 px-3.5 rounded-md border border-line bg-surface text-sm font-medium text-ink hover:bg-canvas cursor-pointer whitespace-nowrap"
          >
            <FileJson className="w-4 h-4" />
            JSON
          </button>
        </div>
      </div>

      {/* Printable Report Dossier */}
      <div className="print-clean rounded-lg border border-line bg-surface p-6 sm:p-8 space-y-8">
        {/* Report Header */}
        <header className="pb-6 border-b border-line flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 print-break-avoid">
          <div>
            <p className="text-xs font-medium text-ink-subtle mb-1">
              Confidential Candidate Interview Report · Meridian Hire
            </p>
            <h2 className="text-2xl font-semibold text-ink">{candidateName}</h2>
            <p className="mt-1 text-sm text-ink-muted">
              {roleTitle} · {assessment.department || 'Department not stated'} · {assessment.organizationalTier}
            </p>
          </div>
          <div className="sm:text-right text-xs text-ink-muted space-y-1 font-mono tabular-nums">
            <p>Updated: {new Date(assessment.updatedAt).toLocaleDateString()}</p>
            <p>
              CV Match:{' '}
              <span className="font-semibold text-ink">
                {assessment.matchResult ? `${assessment.matchResult.overallScore}/100` : 'Pending'}
              </span>
            </p>
            <p>
              Evaluation:{' '}
              <span className="font-semibold text-ink">
                {assessment.evaluation ? `${assessment.evaluation.overallWeightedScore}/100` : 'Pending'}
              </span>
            </p>
          </div>
        </header>

        {/* 1. Vacancy Details */}
        <section className="print-break-avoid">
          <h3 className="text-base font-semibold text-ink pb-2 border-b border-line mb-4">
            01. Vacancy requirements
          </h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3 text-sm">
            <div>
              <dt className="text-xs text-ink-subtle">Department</dt>
              <dd className="text-ink font-medium">{assessment.department || 'Not specified'}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-subtle">Designation &amp; tier</dt>
              <dd className="text-ink font-medium">
                {assessment.designation || 'Not specified'} · {assessment.organizationalTier}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-subtle">Experience required</dt>
              <dd className="text-ink tabular-nums">
                {assessment.vacancy.experienceMin || '—'} to {assessment.vacancy.experienceMax || '—'} years
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-subtle">Education</dt>
              <dd className="text-ink">{assessment.vacancy.education || 'Not specified'}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-subtle">Industry</dt>
              <dd className="text-ink">{assessment.vacancy.industry || 'Not specified'}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-subtle">Location &amp; reporting</dt>
              <dd className="text-ink">
                {assessment.vacancy.location || 'Not specified'}
                {assessment.vacancy.workMode ? ` (${assessment.vacancy.workMode})` : ''}
                {assessment.vacancy.reportingTo ? ` · Reports to ${assessment.vacancy.reportingTo}` : ''}
              </dd>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <dt className="text-xs text-ink-subtle">Required skills &amp; software</dt>
              <dd className="text-ink">
                {[assessment.vacancy.technicalSkills, assessment.vacancy.softwareTools]
                  .filter(Boolean)
                  .join(' · ') || 'Not specified'}
              </dd>
            </div>
            {assessment.vacancy.responsibilities && (
              <div className="sm:col-span-2 lg:col-span-3">
                <dt className="text-xs text-ink-subtle">Key responsibilities</dt>
                <dd className="text-ink whitespace-pre-line leading-relaxed mt-0.5">
                  {assessment.vacancy.responsibilities}
                </dd>
              </div>
            )}
          </dl>
        </section>

        {/* 2. CV Analysis */}
        <section className="print-break-avoid">
          <h3 className="text-base font-semibold text-ink pb-2 border-b border-line mb-4">
            02. Candidate CV analysis
          </h3>
          {assessment.cvAnalysis ? (
            <div className="space-y-4 text-sm">
              <p className="text-ink leading-relaxed">{assessment.cvAnalysis.summary}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-ink-muted mb-1">Qualifications</p>
                  <p className="text-ink">
                    {assessment.cvAnalysis.qualifications.join('; ') || 'Not stated in CV.'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink-muted mb-1">Certifications</p>
                  <p className="text-ink">
                    {assessment.cvAnalysis.certifications.join('; ') || 'None listed.'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink-muted mb-1">Technical skills</p>
                  <p className="text-ink">
                    {assessment.cvAnalysis.technicalSkills.join(' · ') || 'Not listed.'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink-muted mb-1">Software &amp; tools</p>
                  <p className="text-ink">
                    {assessment.cvAnalysis.softwareKnowledge.join(' · ') || 'Not listed.'}
                  </p>
                </div>
              </div>
              {assessment.cvAnalysis.verificationFlags.length > 0 && (
                <div className="p-3.5 rounded-md border border-amber-200 bg-amber-50/50">
                  <p className="text-xs font-semibold text-amber-950 mb-1">Claims flagged for verification</p>
                  <ul className="space-y-1 text-[13px] text-amber-950">
                    {assessment.cvAnalysis.verificationFlags.map((f, i) => (
                      <li key={i}>• {f}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-ink-subtle">No CV has been analysed for this assessment yet.</p>
          )}
        </section>

        {/* 3. Matching Score */}
        {assessment.matchResult && (
          <section className="print-break-avoid">
            <div className="flex items-baseline justify-between pb-2 border-b border-line mb-4">
              <h3 className="text-base font-semibold text-ink">03. CV-to-vacancy match</h3>
              <p className="font-mono text-sm font-semibold tabular-nums text-accent">
                {assessment.matchResult.overallScore}/100 · {assessment.matchResult.fitLabel}
              </p>
            </div>
            <p className="text-sm text-ink leading-relaxed mb-4">{assessment.matchResult.executiveSummary}</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="border-b border-line text-xs text-ink-muted">
                    <th className="py-2 pr-3">Criterion</th>
                    <th className="py-2 px-2 text-right">Weight</th>
                    <th className="py-2 px-2 text-right">Score</th>
                    <th className="py-2 px-2">Status</th>
                    <th className="py-2 pl-3">Supporting evidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {assessment.matchResult.criteriaScores.map((c, i) => (
                    <tr key={i} className="align-top">
                      <td className="py-2.5 pr-3 font-medium text-ink whitespace-nowrap">{c.criterion}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums text-ink-muted">{c.weight}%</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums font-medium text-ink">{c.score}</td>
                      <td className="py-2.5 px-2 text-xs font-medium text-ink-muted">{c.status}</td>
                      <td className="py-2.5 pl-3 text-ink-muted">{c.cvEvidence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 4. Questions, Expected Answers, Observations & Scores */}
        <section>
          <h3 className="text-base font-semibold text-ink pb-2 border-b border-line mb-4">
            04. Customised questions, expected answers &amp; scores
          </h3>
          {assessment.questions.length > 0 ? (
            <div className="divide-y divide-line">
              {assessment.questions.map((q, idx) => (
                <article key={q.id} className="py-4 first:pt-0 last:pb-0 print-break-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-xs text-ink-subtle">
                      <span className="font-mono font-semibold text-ink tabular-nums">Q{idx + 1}</span> · {q.category} · {q.difficulty}
                      {q.verifiedClaim ? ' · Claim verification' : ''}
                    </p>
                    <p className="font-mono text-xs font-semibold tabular-nums text-ink">
                      Score: {q.interviewerScore !== null ? `${q.interviewerScore}/5` : 'Not scored'}
                    </p>
                  </div>
                  <h4 className="mt-1 text-[14.5px] font-semibold text-ink">{q.question}</h4>
                  <p className="mt-1.5 text-[12.5px] text-ink-muted">
                    <span className="font-medium text-ink">Expected points:</span>{' '}
                    {q.expectedAnswerPoints.join('; ')}
                  </p>
                  <p className="mt-1 text-[12.5px] text-ink-muted">
                    <span className="font-medium text-ink">Interviewer observations:</span>{' '}
                    {q.interviewerNote || 'No observations recorded.'}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-subtle">No interview questions generated yet.</p>
          )}
        </section>

        {/* 5. Evaluation */}
        <section className="print-break-avoid">
          <div className="flex items-baseline justify-between pb-2 border-b border-line mb-4">
            <h3 className="text-base font-semibold text-ink">05. Structured competency evaluation</h3>
            {assessment.evaluation && (
              <p className="font-mono text-sm font-semibold tabular-nums text-accent">
                {assessment.evaluation.overallWeightedScore}/100 · {assessment.evaluation.recommendation}
              </p>
            )}
          </div>
          {assessment.evaluation ? (
            <div className="space-y-4">
              <p className="text-sm text-ink leading-relaxed">
                {assessment.evaluation.recommendationRationale}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px] border-collapse">
                  <thead>
                    <tr className="border-b border-line text-xs text-ink-muted">
                      <th className="py-2 pr-3">Competency</th>
                      <th className="py-2 px-3 text-right">Score</th>
                      <th className="py-2 pl-3">Reasoning</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {assessment.evaluation.competencies.map((c) => (
                      <tr key={c.competency} className="align-top">
                        <td className="py-2.5 pr-3 font-medium text-ink whitespace-nowrap">{c.competency}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-ink whitespace-nowrap">
                          {c.applicable ? `${c.score}/${c.maxScore}` : 'N/A'}
                        </td>
                        <td className="py-2.5 pl-3 text-ink-muted">{c.reasoning}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {assessment.evaluation.interviewerOverallObservations && (
                <div className="text-sm">
                  <p className="text-xs font-semibold text-ink-muted mb-1">Overall interviewer observations</p>
                  <p className="text-ink leading-relaxed">{assessment.evaluation.interviewerOverallObservations}</p>
                </div>
              )}
              <p className="text-xs text-ink-subtle italic">{assessment.evaluation.biasAndFairnessNote}</p>
            </div>
          ) : (
            <p className="text-sm text-ink-subtle">Run Step 8 to populate structured competency scoring and recommendations.</p>
          )}
        </section>

        {/* 6. Authorised Human Decision Sign-Off */}
        <section className="pt-6 border-t border-line print-break-avoid">
          <h3 className="text-base font-semibold text-ink mb-1">
            06. Authorised human hiring decision
          </h3>
          <p className="text-xs text-ink-muted mb-4">
            AI analysis supports structured evaluation only. Final hiring decisions belong solely to the authorised recruitment team.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="dec-status" className="block text-xs font-medium text-ink-muted mb-1">
                Final decision
              </label>
              <select
                id="dec-status"
                value={assessment.humanDecision.decision}
                onChange={(e) => onUpdateHumanDecision({ decision: e.target.value as HumanDecision })}
                className="w-full px-3 py-2 rounded-md border border-line bg-surface text-sm text-ink"
              >
                {HUMAN_DECISIONS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dec-name" className="block text-xs font-medium text-ink-muted mb-1">
                Authorised reviewer name
              </label>
              <input
                id="dec-name"
                type="text"
                value={assessment.humanDecision.reviewerName}
                onChange={(e) => onUpdateHumanDecision({ reviewerName: e.target.value })}
                placeholder="Full name"
                className="w-full px-3 py-2 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle"
              />
            </div>

            <div>
              <label htmlFor="dec-title" className="block text-xs font-medium text-ink-muted mb-1">
                Title / role
              </label>
              <input
                id="dec-title"
                type="text"
                value={assessment.humanDecision.reviewerTitle}
                onChange={(e) => onUpdateHumanDecision({ reviewerTitle: e.target.value })}
                placeholder="e.g. Hiring Manager / HR Head"
                className="w-full px-3 py-2 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle"
              />
            </div>

            <div>
              <label htmlFor="dec-date" className="block text-xs font-medium text-ink-muted mb-1">
                Decision date
              </label>
              <input
                id="dec-date"
                type="date"
                value={assessment.humanDecision.decisionDate}
                onChange={(e) => onUpdateHumanDecision({ decisionDate: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-line bg-surface text-sm text-ink tabular-nums"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <label htmlFor="dec-comments" className="block text-xs font-medium text-ink-muted mb-1">
                Final sign-off comments
              </label>
              <textarea
                id="dec-comments"
                rows={2}
                value={assessment.humanDecision.comments}
                onChange={(e) => onUpdateHumanDecision({ comments: e.target.value })}
                placeholder="Add rationale for final decision, compensation band alignment, or next-round panel instructions..."
                className="w-full px-3 py-2 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle"
              />
            </div>
          </div>
        </section>
      </div>

      <StepNavigationFooter
        onBack={onBack}
        backLabel="Evaluation"
        onNext={onDuplicateForNewCandidate}
        nextLabel="Assess Another Candidate for This Role"
      />
    </div>
  );
}
