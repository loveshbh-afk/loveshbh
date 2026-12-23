import { useMemo, useState } from 'react';
import { Copy, Search, Trash2 } from 'lucide-react';
import type { RecruitmentAssessment } from '../types/recruitment';

interface SavedAssessmentsViewProps {
  assessments: RecruitmentAssessment[];
  activeId: string;
  onOpen: (id: string) => void;
  onDuplicateVacancy: (id: string) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
}

export function SavedAssessmentsView({
  assessments,
  activeId,
  onOpen,
  onDuplicateVacancy,
  onDelete,
  onNew,
}: SavedAssessmentsViewProps) {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');

  const departments = useMemo(() => {
    const set = new Set<string>();
    assessments.forEach((a) => {
      if (a.department) set.add(a.department);
    });
    return Array.from(set).sort();
  }, [assessments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...assessments]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .filter((a) => {
        if (deptFilter !== 'All' && a.department !== deptFilter) return false;
        if (!q) return true;
        return (
          (a.cvAnalysis?.candidateLabel || '').toLowerCase().includes(q) ||
          (a.vacancy.title || '').toLowerCase().includes(q) ||
          a.department.toLowerCase().includes(q) ||
          a.designation.toLowerCase().includes(q)
        );
      });
  }, [assessments, search, deptFilter]);

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-accent mb-2">Assessment Library</p>
          <h1 className="text-2xl sm:text-[32px] font-semibold tracking-tight text-ink leading-tight">
            Saved candidate assessments
          </h1>
          <p className="mt-2 text-[15px] text-ink-muted max-w-2xl leading-relaxed">
            Stored locally in this browser. Compare candidate scores for the same role, resume any report, or clone a vacancy to evaluate another applicant.
          </p>
        </div>
        <button
          type="button"
          onClick={onNew}
          className="py-2.5 px-5 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover cursor-pointer whitespace-nowrap shrink-0"
        >
          New Assessment
        </button>
      </div>

      <div className="mb-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by candidate, role, or department..."
            className="w-full pl-9 pr-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle focus:border-accent"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          aria-label="Filter by department"
          className="px-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink"
        >
          <option value="All">All departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 rounded-lg border border-dashed border-line-strong bg-surface text-center">
          <h2 className="text-base font-semibold text-ink">No saved assessments found</h2>
          <p className="mt-1.5 text-sm text-ink-muted">
            {assessments.length === 0
              ? 'Start your first vacancy assessment to build a searchable candidate library.'
              : 'Adjust your search or department filter to view saved records.'}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-line bg-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-canvas text-xs font-medium text-ink-muted">
                  <th className="py-3 px-5 whitespace-nowrap">Candidate</th>
                  <th className="py-3 px-4 whitespace-nowrap">Role &amp; Department</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Match</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Eval</th>
                  <th className="py-3 px-4 whitespace-nowrap">Decision</th>
                  <th className="py-3 px-3 whitespace-nowrap">Updated</th>
                  <th className="py-3 px-5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-sm">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className={`hover:bg-canvas/60 ${item.id === activeId ? 'bg-accent-soft/30' : ''}`}
                  >
                    <td className="py-3.5 px-5 font-medium text-ink whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpen(item.id)}
                        className="text-left hover:text-accent hover:underline cursor-pointer"
                      >
                        {item.cvAnalysis?.candidateLabel || 'Untitled Candidate'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-ink-muted whitespace-nowrap">
                      <span className="text-ink">{item.vacancy.title || item.designation || 'Untitled role'}</span>
                      <span className="text-xs text-ink-subtle block">
                        {item.department || 'No department'} · {item.organizationalTier}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-ink whitespace-nowrap">
                      {item.matchResult ? `${item.matchResult.overallScore}%` : '—'}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-ink whitespace-nowrap">
                      {item.evaluation ? `${item.evaluation.overallWeightedScore}%` : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-ink-muted whitespace-nowrap">
                      {item.humanDecision.decision}
                    </td>
                    <td className="py-3.5 px-3 text-xs font-mono tabular-nums text-ink-subtle whitespace-nowrap">
                      {new Date(item.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onDuplicateVacancy(item.id)}
                          title="Reuse vacancy for a new candidate"
                          className="p-2 rounded-md text-ink-muted hover:text-ink hover:bg-canvas cursor-pointer"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item.id)}
                          title="Delete assessment"
                          className="p-2 rounded-md text-ink-muted hover:text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
