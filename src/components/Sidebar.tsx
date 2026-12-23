import { Check, FolderOpen, Plus, X } from 'lucide-react';
import { WORKFLOW_STEPS } from '../data/catalog';

interface SidebarProps {
  activeView: 'workflow' | 'saved';
  currentStep: number;
  completedSteps: number[];
  savedCount: number;
  department: string;
  designation: string;
  candidateName: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectStep: (step: number) => void;
  onOpenSaved: () => void;
  onNewAssessment: () => void;
}

export function Sidebar({
  activeView,
  currentStep,
  completedSteps,
  savedCount,
  department,
  designation,
  candidateName,
  mobileOpen,
  onCloseMobile,
  onSelectStep,
  onOpenSaved,
  onNewAssessment,
}: SidebarProps) {
  const sidebarBody = (
    <div className="flex h-full flex-col bg-surface border-r border-line">
      <div className="flex items-center justify-between px-5 h-16 border-b border-line shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className="shrink-0 text-accent"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="20" height="20" rx="5" fill="currentColor" />
            <path
              d="M7 16V8h2.2l2.8 4.4L14.8 8H17v8h-2v-4.7l-2.3 3.5h-1.4L9 11.3V16H7z"
              fill="#FFFFFF"
            />
          </svg>
          <span className="font-display text-[15px] font-semibold tracking-tight text-ink whitespace-nowrap truncate">
            Meridian Hire
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-canvas"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 py-4 border-b border-line shrink-0">
        <button
          type="button"
          onClick={() => {
            onNewAssessment();
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4 shrink-0" />
          New Assessment
        </button>

        {(department || designation || candidateName) && (
          <div className="mt-3 pt-3 border-t border-line text-xs text-ink-muted space-y-1">
            {department && (
              <p className="truncate font-medium text-ink">
                {department}
                {designation ? ` · ${designation}` : ''}
              </p>
            )}
            {candidateName && (
              <p className="truncate text-ink-subtle">{candidateName}</p>
            )}
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Assessment steps">
        <p className="px-2.5 mb-2 text-xs font-medium text-ink-subtle">
          Workflow
        </p>
        <ul className="space-y-0.5">
          {WORKFLOW_STEPS.map((step) => {
            const isActive = activeView === 'workflow' && currentStep === step.num;
            const isDone = completedSteps.includes(step.num);
            return (
              <li key={step.num}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectStep(step.num);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-md text-left text-[13.5px] cursor-pointer ${
                    isActive
                      ? 'bg-accent-soft text-accent font-medium'
                      : 'text-ink-muted hover:bg-canvas hover:text-ink'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded flex items-center justify-center shrink-0 text-[11px] font-mono tabular-nums ${
                      isActive
                        ? 'bg-accent text-white'
                        : isDone
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-canvas text-ink-subtle border border-line'
                    }`}
                  >
                    {isDone && !isActive ? (
                      <Check className="w-3 h-3" strokeWidth={2.5} />
                    ) : (
                      step.num
                    )}
                  </span>
                  <span className="truncate">{step.title}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 pt-4 border-t border-line">
          <button
            type="button"
            onClick={() => {
              onOpenSaved();
              onCloseMobile();
            }}
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-left text-[13.5px] cursor-pointer ${
              activeView === 'saved'
                ? 'bg-accent-soft text-accent font-medium'
                : 'text-ink-muted hover:bg-canvas hover:text-ink'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <FolderOpen className="w-4 h-4 shrink-0" />
              <span className="truncate">Saved Assessments</span>
            </span>
            <span className="font-mono text-xs tabular-nums text-ink-subtle">
              {savedCount}
            </span>
          </button>
        </div>
      </nav>

      <div className="px-5 py-3.5 border-t border-line text-[11.5px] text-ink-subtle leading-relaxed shrink-0">
        Human hiring teams retain final selection authority for every candidate.
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-[260px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen no-print">
        {sidebarBody}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[272px] max-w-[85vw] h-full shadow-xl">
            {sidebarBody}
          </div>
        </div>
      )}
    </>
  );
}
