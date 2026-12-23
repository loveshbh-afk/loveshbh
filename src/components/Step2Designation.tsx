import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { DESIGNATION_TIERS, inferTierFromDesignation } from '../data/catalog';
import type { OrganizationalTier } from '../types/recruitment';
import { StepNavigationFooter } from './StepNavigationFooter';

interface Step2DesignationProps {
  department: string;
  selectedDesignation: string;
  isCustomDesignation: boolean;
  organizationalTier: OrganizationalTier;
  onSelect: (designation: string, tier: OrganizationalTier, isCustom: boolean) => void;
  onTierChange: (tier: OrganizationalTier) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function Step2Designation({
  department,
  selectedDesignation,
  isCustomDesignation,
  organizationalTier,
  onSelect,
  onTierChange,
  onBack,
  onContinue,
}: Step2DesignationProps) {
  const [customInput, setCustomInput] = useState(isCustomDesignation ? selectedDesignation : '');

  const handleUseCustom = () => {
    const val = customInput.trim();
    if (!val) return;
    const inferred = inferTierFromDesignation(val);
    onSelect(val, inferred, true);
  };

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-medium text-accent mb-2">
          Step 2 of 9 · {department || 'Department'}
        </p>
        <h1 className="text-2xl sm:text-[32px] font-semibold tracking-tight text-ink leading-tight">
          Select the required designation and level
        </h1>
        <p className="mt-2.5 text-[15px] text-ink-muted max-w-2xl leading-relaxed">
          Question complexity, leadership weighting, and strategic evaluation depth calibrate automatically to the selected organisational tier — from Trainee to CXO.
        </p>
      </div>

      <div className="space-y-6">
        {DESIGNATION_TIERS.map((group) => {
          const isTierActive = organizationalTier === group.tier;
          return (
            <section
              key={group.tier}
              className="pb-6 border-b border-line last:border-b-0 last:pb-0"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-3">
                <h2 className="text-[15px] font-semibold text-ink">{group.tier}</h2>
                <p className="text-xs text-ink-subtle max-w-xl sm:text-right">
                  {group.complexitySummary}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {group.designations.map((role) => {
                  const selected = !isCustomDesignation && selectedDesignation === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => onSelect(role, group.tier, false)}
                      className={`inline-flex items-center gap-1.5 py-2 px-3.5 rounded-md border text-sm cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'border-accent bg-accent text-white font-medium'
                          : isTierActive
                            ? 'border-line-strong bg-surface text-ink hover:border-accent'
                            : 'border-line bg-surface text-ink-muted hover:text-ink hover:border-line-strong'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />}
                      {role}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-6 p-5 rounded-lg border border-line bg-surface space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Custom designation</h2>
          <p className="mt-1 text-[13px] text-ink-muted">
            Enter any company-specific title (for example, Chartered Accountant – Indirect Tax, Principal DevOps Architect, or Regional Credit Head).
          </p>
          <div className="mt-3 flex flex-col sm:flex-row gap-2.5 max-w-xl">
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
              placeholder="Enter custom designation"
              className="flex-1 px-3 py-2.5 rounded-md border border-line bg-canvas text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:bg-surface"
            />
            <button
              type="button"
              onClick={handleUseCustom}
              disabled={!customInput.trim()}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-md border border-line-strong bg-surface text-sm font-medium text-ink hover:bg-canvas disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Use Designation
            </button>
          </div>
        </div>

        {selectedDesignation && (
          <div className="pt-4 border-t border-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-sm text-ink-muted">
              Active role: <span className="font-semibold text-ink">{selectedDesignation}</span>
              {isCustomDesignation ? ' (Custom)' : ''}
            </p>
            <div className="flex items-center gap-2.5">
              <label htmlFor="tier-override" className="text-xs font-medium text-ink-muted whitespace-nowrap">
                Assessment tier
              </label>
              <select
                id="tier-override"
                value={organizationalTier}
                onChange={(e) => onTierChange(e.target.value as OrganizationalTier)}
                className="px-3 py-1.5 rounded-md border border-line bg-surface text-sm text-ink"
              >
                {DESIGNATION_TIERS.map((t) => (
                  <option key={t.tier} value={t.tier}>
                    {t.tier}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      <StepNavigationFooter
        onBack={onBack}
        backLabel="Department"
        onNext={onContinue}
        nextLabel="Continue to Vacancy Details"
        nextDisabled={!selectedDesignation.trim()}
        helperText={!selectedDesignation ? 'Select or enter a designation to continue.' : undefined}
      />
    </div>
  );
}
