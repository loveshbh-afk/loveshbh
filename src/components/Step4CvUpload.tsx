import { useRef, useState } from 'react';
import { AlertCircle, FileUp, Loader2, RotateCcw } from 'lucide-react';
import type { CVAnalysis, OrganizationalTier } from '../types/recruitment';
import { analyzeCv, fileToBase64 } from '../services/api';
import { StepNavigationFooter } from './StepNavigationFooter';

interface Step4CvUploadProps {
  department: string;
  designation: string;
  organizationalTier: OrganizationalTier;
  cvAnalysis: CVAnalysis | null;
  onAnalyzed: (analysis: CVAnalysis) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function Step4CvUpload({
  department,
  designation,
  organizationalTier,
  cvAnalysis,
  onAnalyzed,
  onBack,
  onContinue,
}: Step4CvUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [rawText, setRawText] = useState('');
  const [showPaste, setShowPaste] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setLoading(true);
    try {
      const base64Data = await fileToBase64(file);
      const analysis = await analyzeCv({
        department,
        designation,
        organizationalTier,
        fileName: file.name,
        mimeType:
          file.type ||
          (file.name.toLowerCase().endsWith('.docx')
            ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            : 'text/plain'),
        base64Data,
      });
      onAnalyzed(analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyse CV.');
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAnalyzePaste = async () => {
    if (!rawText.trim()) return;
    setError('');
    setLoading(true);
    try {
      const analysis = await analyzeCv({
        department,
        designation,
        organizationalTier,
        fileName: 'Pasted CV',
        rawText,
      });
      onAnalyzed(analysis);
      setShowPaste(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyse pasted CV text.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-medium text-accent mb-2">
          Step 4 of 9 · {department} · {designation}
        </p>
        <h1 className="text-2xl sm:text-[32px] font-semibold tracking-tight text-ink leading-tight">
          Upload and analyse candidate CV
        </h1>
        <p className="mt-2.5 text-[15px] text-ink-muted max-w-2xl leading-relaxed">
          The entire document is read strictly for job-relevant evidence. Information not present in the CV is explicitly flagged rather than assumed, and protected personal characteristics are excluded.
        </p>
      </div>

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`p-8 rounded-lg border border-dashed text-center ${
          dragOver ? 'border-accent bg-accent-soft/50' : 'border-line-strong bg-surface'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp"
          onChange={(e) => handleFile(e.target.files?.[0])}
          className="hidden"
        />

        {loading ? (
          <div className="flex flex-col items-center gap-3 py-4">
            <Loader2 className="w-7 h-7 text-accent animate-spin" />
            <p className="text-sm font-medium text-ink">Reading complete CV and extracting factual profile...</p>
            <p className="text-xs text-ink-subtle">Checking employment history, qualifications, software tools, and claims to verify.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <FileUp className="w-7 h-7 text-accent mb-3" />
            <h2 className="text-[15px] font-semibold text-ink">
              {cvAnalysis ? 'Replace candidate CV' : 'Upload candidate CV'}
            </h2>
            <p className="mt-1 text-[13px] text-ink-muted max-w-md">
              Drag and drop a PDF, Word (.docx), TXT, MD, or scanned image (PNG/JPG) up to 10 MB.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 py-2.5 px-5 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover cursor-pointer whitespace-nowrap"
              >
                {cvAnalysis ? <RotateCcw className="w-4 h-4" /> : <FileUp className="w-4 h-4" />}
                {cvAnalysis ? 'Upload Different CV' : 'Choose CV File'}
              </button>
              <button
                type="button"
                onClick={() => setShowPaste((v) => !v)}
                className="py-2.5 px-4 rounded-md border border-line bg-surface text-sm font-medium text-ink hover:bg-canvas cursor-pointer whitespace-nowrap"
              >
                {showPaste ? 'Hide Text Box' : 'Paste CV Text'}
              </button>
            </div>
          </div>
        )}

        {showPaste && !loading && (
          <div className="mt-6 pt-5 border-t border-line text-left space-y-3">
            <label htmlFor="cv-paste" className="block text-xs font-medium text-ink-muted">
              Paste complete CV content
            </label>
            <textarea
              id="cv-paste"
              rows={8}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste the full resume or CV text here..."
              className="w-full px-3 py-2.5 rounded-md border border-line bg-canvas text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:bg-surface"
            />
            <button
              type="button"
              onClick={handleAnalyzePaste}
              disabled={!rawText.trim()}
              className="py-2 px-4 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-45 cursor-pointer"
            >
              Analyse Pasted CV
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-5 p-3.5 rounded-md border border-red-200 bg-red-50 flex items-start gap-2.5 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Analyzed Factual Dossier */}
      {cvAnalysis && (
        <div className="mt-8 space-y-6">
          <div className="p-6 rounded-lg border border-line bg-surface">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 pb-4 border-b border-line">
              <div>
                <h2 className="text-xl font-semibold text-ink">{cvAnalysis.candidateLabel}</h2>
                <p className="mt-1 text-sm text-ink-muted">
                  {cvAnalysis.currentOrLatestRole || 'Role not stated'}
                  {cvAnalysis.totalStatedExperience ? ` · ${cvAnalysis.totalStatedExperience}` : ''}
                  {cvAnalysis.sourceFileName ? ` · ${cvAnalysis.sourceFileName}` : ''}
                </p>
              </div>
              {cvAnalysis.contactEmail && (
                <p className="text-xs text-ink-subtle font-mono">{cvAnalysis.contactEmail}</p>
              )}
            </div>

            <p className="mt-4 text-[14.5px] text-ink leading-relaxed">{cvAnalysis.summary}</p>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-line">
              <div>
                <h3 className="text-xs font-semibold text-ink-muted mb-2.5">Qualifications</h3>
                {cvAnalysis.qualifications.length > 0 ? (
                  <ul className="space-y-1.5 text-sm text-ink">
                    {cvAnalysis.qualifications.map((item, i) => (
                      <li key={i} className="leading-relaxed">• {item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-ink-subtle">Not stated in CV.</p>
                )}
              </div>

              <div>
                <h3 className="text-xs font-semibold text-ink-muted mb-2.5">Certifications</h3>
                {cvAnalysis.certifications.length > 0 ? (
                  <ul className="space-y-1.5 text-sm text-ink">
                    {cvAnalysis.certifications.map((item, i) => (
                      <li key={i} className="leading-relaxed">• {item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-ink-subtle">None listed in CV.</p>
                )}
              </div>

              <div>
                <h3 className="text-xs font-semibold text-ink-muted mb-2">Technical &amp; functional skills</h3>
                <p className="text-sm text-ink leading-relaxed">
                  {cvAnalysis.technicalSkills.length > 0
                    ? cvAnalysis.technicalSkills.join(' · ')
                    : 'Not explicitly listed in CV.'}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-ink-muted mb-2">Software &amp; tool knowledge</h3>
                <p className="text-sm text-ink leading-relaxed">
                  {cvAnalysis.softwareKnowledge.length > 0
                    ? cvAnalysis.softwareKnowledge.join(' · ')
                    : 'Not explicitly listed in CV.'}
                </p>
              </div>
            </div>
          </div>

          {/* Employment History */}
          <div className="p-6 rounded-lg border border-line bg-surface">
            <h3 className="text-[15px] font-semibold text-ink mb-4">Employment history</h3>
            {cvAnalysis.employmentHistory.length > 0 ? (
              <div className="divide-y divide-line">
                {cvAnalysis.employmentHistory.map((job, idx) => (
                  <article key={idx} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                      <h4 className="text-[15px] font-semibold text-ink">
                        {job.role} <span className="font-normal text-ink-muted">at {job.organization}</span>
                      </h4>
                      <span className="text-xs font-mono tabular-nums text-ink-subtle whitespace-nowrap">
                        {job.duration || 'Dates not stated'}
                      </span>
                    </div>
                    {job.responsibilities.length > 0 && (
                      <ul className="mt-2.5 space-y-1 text-[13.5px] text-ink-muted">
                        {job.responsibilities.map((r, i) => (
                          <li key={i}>• {r}</li>
                        ))}
                      </ul>
                    )}
                    {job.achievements.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-line/60">
                        <p className="text-xs font-medium text-ink mb-1">Stated achievements</p>
                        <ul className="space-y-1 text-[13.5px] text-ink">
                          {job.achievements.map((a, i) => (
                            <li key={i}>• {a}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-subtle">No employment history entries detected in this document.</p>
            )}
          </div>

          {/* Key Achievements, Missing Info & Verification Flags */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-5 rounded-lg border border-amber-200 bg-amber-50/60">
              <h3 className="text-sm font-semibold text-amber-950">Claims &amp; details requiring verification</h3>
              {cvAnalysis.verificationFlags.length > 0 ? (
                <ul className="mt-2.5 space-y-1.5 text-[13.5px] text-amber-950/90">
                  {cvAnalysis.verificationFlags.map((flag, i) => (
                    <li key={i}>• {flag}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[13px] text-amber-900">No specific ambiguities flagged during initial review.</p>
              )}
            </div>

            <div className="p-5 rounded-lg border border-line bg-surface">
              <h3 className="text-sm font-semibold text-ink">Information not stated in CV</h3>
              {cvAnalysis.notStatedInCv.length > 0 ? (
                <ul className="mt-2.5 space-y-1.5 text-[13.5px] text-ink-muted">
                  {cvAnalysis.notStatedInCv.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[13px] text-ink-subtle">All standard factual fields were stated.</p>
              )}
            </div>
          </div>
        </div>
      )}

      <StepNavigationFooter
        onBack={onBack}
        backLabel="Vacancy Details"
        onNext={onContinue}
        nextLabel="Continue to Profile Match"
        nextDisabled={!cvAnalysis}
        helperText={!cvAnalysis ? 'Upload or paste a CV to complete analysis.' : undefined}
      />
    </div>
  );
}
