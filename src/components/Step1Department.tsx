import { useMemo, useState } from 'react';
import { Check, Plus, Search } from 'lucide-react';
import { DEPARTMENTS } from '../data/catalog';
import { StepNavigationFooter } from './StepNavigationFooter';

interface Step1DepartmentProps {
  selectedDepartment: string;
  isCustomDepartment: boolean;
  onSelect: (department: string, isCustom: boolean) => void;
  onContinue: () => void;
}

export function Step1Department({
  selectedDepartment,
  isCustomDepartment,
  onSelect,
  onContinue,
}: Step1DepartmentProps) {
  const [search, setSearch] = useState('');
  const [customInput, setCustomInput] = useState(isCustomDepartment ? selectedDepartment : '');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return DEPARTMENTS;
    return DEPARTMENTS.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.typicalFunctions.some((f) => f.toLowerCase().includes(q))
    );
  }, [search]);

  const handleUseCustom = () => {
    const value = customInput.trim();
    if (!value) return;
    onSelect(value, true);
  };

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-medium text-accent mb-2">
          Step 1 of 9 · Vacancy Intake
        </p>
        <h1 className="text-2xl sm:text-[32px] font-semibold tracking-tight text-ink leading-tight">
          Which department&apos;s vacancy is your company looking to fill?
        </h1>
        <p className="mt-2.5 text-[15px] text-ink-muted max-w-2xl leading-relaxed">
          Select an existing department below or enter a custom department name. Every subsequent analysis, matching criterion, and interview question adapts to this function.
        </p>
      </div>

      <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter departments or functions..."
            className="w-full pl-9 pr-3 py-2.5 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-ink-subtle focus:border-accent"
          />
        </div>
        {selectedDepartment && (
          <p className="text-sm text-ink-muted">
            Selected: <span className="font-semibold text-ink">{selectedDepartment}</span>
            {isCustomDepartment ? ' (Custom)' : ''}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((dept) => {
          const isSelected = !isCustomDepartment && selectedDepartment === dept.name;
          return (
            <button
              key={dept.name}
              type="button"
              onClick={() => onSelect(dept.name, false)}
              className={`group text-left p-4 rounded-lg border cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'border-accent bg-accent-soft/60'
                  : 'border-line bg-surface hover:border-line-strong'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-[15px] font-semibold text-ink">{dept.name}</h2>
                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-accent text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" strokeWidth={2.5} />
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-[13px] text-ink-muted leading-relaxed">
                  {dept.description}
                </p>
              </div>
              <p className="mt-3 text-xs text-ink-subtle">
                {dept.typicalFunctions.join(' · ')}
              </p>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="py-8 text-center border border-dashed border-line rounded-lg bg-surface">
          <p className="text-sm text-ink-muted">
            No preset department matches &ldquo;{search}&rdquo;. You can add it below as a custom department.
          </p>
        </div>
      )}

      <div className="mt-6 p-5 rounded-lg border border-line bg-surface">
        <h2 className="text-sm font-semibold text-ink">Other or custom department</h2>
        <p className="mt-1 text-[13px] text-ink-muted">
          Add any specialised unit not listed above (for example, Internal Audit, Regulatory Affairs, Investor Relations, R&amp;D, or Clinical Operations).
        </p>
        <div className="mt-3.5 flex flex-col sm:flex-row gap-2.5 max-w-xl">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleUseCustom();
              }
            }}
            placeholder="Enter custom department name"
            className="flex-1 px-3 py-2.5 rounded-md border border-line bg-canvas text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:bg-surface"
          />
          <button
            type="button"
            onClick={handleUseCustom}
            disabled={!customInput.trim()}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-md border border-line-strong bg-surface text-sm font-medium text-ink hover:bg-canvas disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Use Department
          </button>
        </div>
      </div>

      <StepNavigationFooter
        onNext={onContinue}
        nextLabel="Continue to Designation"
        nextDisabled={!selectedDepartment.trim()}
        helperText={!selectedDepartment ? 'Select or enter a department to continue.' : undefined}
      />
    </div>
  );
}
