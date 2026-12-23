import { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileText, Loader2, Upload } from 'lucide-react';
import type {
  ClarificationItem,
  OrganizationalTier,
  VacancyRequirements,
} from '../types/recruitment';
import { clarifyVacancy, extractJobDescription, fileToBase64 } from '../services/api';
import { StepNavigationFooter } from './StepNavigationFooter';

interface Step3VacancyProps {
  department: string;
  designation: string;
  organizationalTier: OrganizationalTier;
  vacancy: VacancyRequirements;
  clarifications: ClarificationItem[];
  onChangeVacancy: (patch: Partial<VacancyRequirements>) => void;
  onChangeClarifications: (items: ClarificationItem[]) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function Step3Vacancy({
  department,
  designation,
  organizationalTier,
  vacancy,
  clarifications,
  onChangeVacancy,
  onChangeClarifications,
  onBack,
  onContinue,
}: Step3VacancyProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [jdPasteText, setJdPasteText] = useState(vacancy.rawJdText || '');
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setStatusMessage('');
    setExtracting(true);
    try {
      const base64Data = await fileToBase64(file);
      const res = await extractJobDescription({
        department,
        designation,
        organizationalTier,
        fileName: file.name,
        mimeType: file.type || (file.name.toLowerCase().endsWith('.docx') ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'text/plain'),
        base64Data,
      });
      onChangeVacancy({
        ...res.vacancy,
        sourceFileName: res.sourceFileName,
        rawJdText: res.rawJdText,
      });
      onChangeClarifications(res.clarifications || []);
      setStatusMessage(`Extracted vacancy details from ${res.sourceFileName}. Review and edit any fields below.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read the Job Description.');
    } finally {
      setExtracting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleExtractPasted = async () => {
    if (!jdPasteText.trim()) return;
    setError('');
    setStatusMessage('');
    setExtracting(true);
    try {
      const res = await extractJobDescription({
        department,
        designation,
        organizationalTier,
        fileName: 'Pasted Job Description',
        rawText: jdPasteText,
      });
      onChangeVacancy({
        ...res.vacancy,
        sourceFileName: 'Pasted Job Description',
        rawJdText: jdPasteText.slice(0, 1200),
      });
      onChangeClarifications(res.clarifications || []);
      setShowPasteBox(false);
      setStatusMessage('Extracted vacancy details from pasted text. Review and refine below.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract requirements from pasted text.');
    } finally {
      setExtracting(false);
    }
  };

  const handleCheckMissing = async () => {
    setError('');
    setStatusMessage('');
    setChecking(true);
    try {
      const res = await clarifyVacancy({
        department,
        designation,
        organizationalTier,
        vacancy,
      });
      onChangeClarifications(res.clarifications || []);
      if ((res.clarifications || []).length === 0) {
        setStatusMessage('All essential vacancy details are clearly defined and ready for CV matching.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not check vacancy details.');
    } finally {
      setChecking(false);
    }
  };

  const canContinue = Boolean(
    vacancy.title.trim() ||
      vacancy.responsibilities.trim() ||
      vacancy.technicalSkills.trim() ||
      vacancy.experienceMin.trim()
  );

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-medium text-accent mb-2">
          Step 3 of 9 · {department} · {designation} · {organizationalTier}
        </p>
        <h1 className="text-2xl sm:text-[32px] font-semibold tracking-tight text-ink leading-tight">
          Collect vacancy requirements
        </h1>
        <p className="mt-2.5 text-[15px] text-ink-muted max-w-2xl leading-relaxed">
          Upload a Job Description (PDF, DOCX, TXT, or image) to auto-populate requirements, or enter them manually below.
        </p>
      </div>

      {/* Upload / Paste JD Zone */}
      <div className="mb-6 p-5 rounded-lg border border-dashed border-line-strong bg-surface">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-ink">
                {vacancy.sourceFileName ? `Imported: ${vacancy.sourceFileName}` : 'Optional: Import Job Description'}
              </h2>
              <p className="mt-0.5 text-[13px] text-ink-muted">
                Accepts PDF, Word (.docx), TXT, MD, PNG, or JPG up to 10 MB. Missing fields remain blank for manual confirmation.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp"
              onChange={(e) => handleFileSelected(e.target.files?.[0])}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={extracting}
              className="inline-flex items-center gap-2 py-2 px-3.5 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {extracting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              {extracting ? 'Reading JD...' : 'Upload JD'}
            </button>
            <button
              type="button"
              onClick={() => setShowPasteBox((v) => !v)}
              className="py-2 px-3.5 rounded-md border border-line bg-surface text-sm font-medium text-ink hover:bg-canvas cursor-pointer whitespace-nowrap"
            >
              {showPasteBox ? 'Hide Text Box' : 'Paste JD Text'}
            </button>
          </div>
        </div>

        {showPasteBox && (
          <div className="mt-4 pt-4 border-t border-line space-y-3">
            <textarea
              rows={5}
              value={jdPasteText}
              onChange={(e) => setJdPasteText(e.target.value)}
              placeholder="Paste the complete Job Description here..."
              className="w-full px-3 py-2.5 rounded-md border border-line bg-canvas text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:bg-surface"
            />
            <button
              type="button"
              onClick={handleExtractPasted}
              disabled={extracting || !jdPasteText.trim()}
              className="inline-flex items-center gap-2 py-2 px-4 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-45 cursor-pointer"
            >
              {extracting && <Loader2 className="w-4 h-4 animate-spin" />}
              Extract Requirements
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-md border border-red-200 bg-red-50 flex items-start gap-2.5 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {statusMessage && (
        <div className="mb-5 p-3.5 rounded-md border border-emerald-200 bg-emerald-50 flex items-start gap-2.5 text-sm text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Structured Manual Form */}
      <div className="p-6 rounded-lg border border-line bg-surface space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-line">
          <h2 className="text-[15px] font-semibold text-ink">Role specifications</h2>
          <button
            type="button"
            onClick={handleCheckMissing}
            disabled={checking}
            className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-md border border-line bg-canvas text-xs font-medium text-ink hover:border-line-strong disabled:opacity-50 cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            {checking && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Check for missing details
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="vac-title" className="block text-xs font-medium text-ink-muted mb-1.5">
              Vacancy title
            </label>
            <input
              id="vac-title"
              type="text"
              value={vacancy.title}
              onChange={(e) => onChangeVacancy({ title: e.target.value })}
              placeholder={`e.g. ${designation} — ${department}`}
              className="w-full px-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="vac-exp-min" className="block text-xs font-medium text-ink-muted mb-1.5">
                Min experience (yrs)
              </label>
              <input
                id="vac-exp-min"
                type="text"
                value={vacancy.experienceMin}
                onChange={(e) => onChangeVacancy({ experienceMin: e.target.value })}
                placeholder="e.g. 5"
                className="w-full px-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink tabular-nums placeholder:text-ink-subtle focus:border-accent"
              />
            </div>
            <div>
              <label htmlFor="vac-exp-max" className="block text-xs font-medium text-ink-muted mb-1.5">
                Max experience (yrs)
              </label>
              <input
                id="vac-exp-max"
                type="text"
                value={vacancy.experienceMax}
                onChange={(e) => onChangeVacancy({ experienceMax: e.target.value })}
                placeholder="e.g. 9"
                className="w-full px-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink tabular-nums placeholder:text-ink-subtle focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="vac-edu" className="block text-xs font-medium text-ink-muted mb-1.5">
              Required education &amp; certifications
            </label>
            <input
              id="vac-edu"
              type="text"
              value={vacancy.education}
              onChange={(e) => onChangeVacancy({ education: e.target.value })}
              placeholder="e.g. CA, CPA, B.Tech, MBA (Finance)"
              className="w-full px-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle focus:border-accent"
            />
          </div>

          <div>
            <label htmlFor="vac-industry" className="block text-xs font-medium text-ink-muted mb-1.5">
              Industry / sector
            </label>
            <input
              id="vac-industry"
              type="text"
              value={vacancy.industry}
              onChange={(e) => onChangeVacancy({ industry: e.target.value })}
              placeholder="e.g. Manufacturing, SaaS, FMCG, Healthcare"
              className="w-full px-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label htmlFor="vac-loc" className="block text-xs font-medium text-ink-muted mb-1.5">
                Location
              </label>
              <input
                id="vac-loc"
                type="text"
                value={vacancy.location}
                onChange={(e) => onChangeVacancy({ location: e.target.value })}
                placeholder="e.g. Mumbai / London"
                className="w-full px-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle focus:border-accent"
              />
            </div>
            <div>
              <label htmlFor="vac-mode" className="block text-xs font-medium text-ink-muted mb-1.5">
                Work mode
              </label>
              <select
                id="vac-mode"
                value={vacancy.workMode}
                onChange={(e) => onChangeVacancy({ workMode: e.target.value as VacancyRequirements['workMode'] })}
                className="w-full px-2.5 py-2.5 rounded-md border border-line bg-surface text-sm text-ink focus:border-accent"
              >
                <option value="">Select</option>
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="vac-rep" className="block text-xs font-medium text-ink-muted mb-1.5">
              Reporting to
            </label>
            <input
              id="vac-rep"
              type="text"
              value={vacancy.reportingTo}
              onChange={(e) => onChangeVacancy({ reportingTo: e.target.value })}
              placeholder="e.g. VP Finance / CFO"
              className="w-full px-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle focus:border-accent"
            />
          </div>

          <div>
            <label htmlFor="vac-team" className="block text-xs font-medium text-ink-muted mb-1.5">
              Team size managed (if any)
            </label>
            <input
              id="vac-team"
              type="text"
              value={vacancy.teamSizeManaged}
              onChange={(e) => onChangeVacancy({ teamSizeManaged: e.target.value })}
              placeholder="e.g. Individual contributor or 6 direct reports"
              className="w-full px-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle focus:border-accent"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="vac-tech" className="block text-xs font-medium text-ink-muted mb-1.5">
              Core technical &amp; functional skills
            </label>
            <textarea
              id="vac-tech"
              rows={2}
              value={vacancy.technicalSkills}
              onChange={(e) => onChangeVacancy({ technicalSkills: e.target.value })}
              placeholder="e.g. Financial consolidation, Ind AS / IFRS, statutory audits, budgeting & variance analysis"
              className="w-full px-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle focus:border-accent"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="vac-tools" className="block text-xs font-medium text-ink-muted mb-1.5">
              Software, ERP, or platforms required
            </label>
            <input
              id="vac-tools"
              type="text"
              value={vacancy.softwareTools}
              onChange={(e) => onChangeVacancy({ softwareTools: e.target.value })}
              placeholder="e.g. SAP S/4HANA, Power BI, TallyPrime, Excel (Advanced)"
              className="w-full px-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle focus:border-accent"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="vac-resp" className="block text-xs font-medium text-ink-muted mb-1.5">
              Key job responsibilities
            </label>
            <textarea
              id="vac-resp"
              rows={4}
              value={vacancy.responsibilities}
              onChange={(e) => onChangeVacancy({ responsibilities: e.target.value })}
              placeholder="Outline primary deliverables, recurring cycles, stakeholder interactions, and KPIs..."
              className="w-full px-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle focus:border-accent"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="vac-add" className="block text-xs font-medium text-ink-muted mb-1.5">
              Additional role-specific criteria (optional)
            </label>
            <input
              id="vac-add"
              type="text"
              value={vacancy.additionalCriteria}
              onChange={(e) => onChangeVacancy({ additionalCriteria: e.target.value })}
              placeholder="e.g. Multi-site travel, regulatory licensing, language required for clients"
              className="w-full px-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle focus:border-accent"
            />
          </div>
        </div>
      </div>

      {/* Missing Details Clarifications */}
      {clarifications.length > 0 && (
        <div className="mt-6 p-5 rounded-lg border border-amber-200 bg-amber-50/70">
          <h3 className="text-sm font-semibold text-amber-950">
            Clarification requested for sharper matching
          </h3>
          <p className="mt-1 text-xs text-amber-900/80">
            Adding these details above helps avoid vague questions and produces stronger evidence alignment.
          </p>
          <ul className="mt-3 divide-y divide-amber-200/70">
            {clarifications.map((item, i) => (
              <li key={`${item.field}-${i}`} className="py-2.5 first:pt-0 last:pb-0">
                <p className="text-sm font-medium text-amber-950">
                  {item.field} · <span className="text-xs font-normal text-amber-800">{item.priority}</span>
                </p>
                <p className="text-[13px] text-amber-900 mt-0.5">{item.question}</p>
                <p className="text-xs text-amber-800/80 mt-0.5">{item.whyItMatters}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <StepNavigationFooter
        onBack={onBack}
        backLabel="Designation"
        onNext={onContinue}
        nextLabel="Continue to Upload CV"
        nextDisabled={!canContinue}
        helperText={!canContinue ? 'Enter a vacancy title, skills, or responsibilities (or upload a JD).' : undefined}
      />
    </div>
  );
}
