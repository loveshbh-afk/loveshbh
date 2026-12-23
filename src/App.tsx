import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { Step1Department } from './components/Step1Department';
import { Step2Designation } from './components/Step2Designation';
import { Step3Vacancy } from './components/Step3Vacancy';
import { Step4CvUpload } from './components/Step4CvUpload';
import { Step5Match } from './components/Step5Match';
import { Step6Questions } from './components/Step6Questions';
import { Step7AnswerGuides } from './components/Step7AnswerGuides';
import { Step8Evaluation } from './components/Step8Evaluation';
import { Step9Report } from './components/Step9Report';
import { SavedAssessmentsView } from './components/SavedAssessmentsView';
import { WORKFLOW_STEPS, createEmptyAssessment } from './data/catalog';
import type {
  CVAnalysis,
  CVMatchResult,
  CandidateEvaluation,
  ClarificationItem,
  HumanDecisionRecord,
  InterviewQuestion,
  OrganizationalTier,
  RecruitmentAssessment,
  VacancyRequirements,
} from './types/recruitment';

const STORAGE_KEY = 'meridian_hire_assessments_v1';

function loadInitialAssessments(): RecruitmentAssessment[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [savedList, setSavedList] = useState<RecruitmentAssessment[]>(() => {
    const loaded = loadInitialAssessments();
    return loaded.length > 0 ? loaded : [createEmptyAssessment()];
  });
  const [activeId, setActiveId] = useState<string>(() => savedList[0].id);
  const [activeView, setActiveView] = useState<'workflow' | 'saved'>('workflow');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const active = savedList.find((a) => a.id === activeId) ?? savedList[0];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedList));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedList]);

  const mutateActive = (
    updater: (prev: RecruitmentAssessment) => RecruitmentAssessment
  ) => {
    setSavedList((prev) =>
      prev.map((item) => {
        if (item.id !== active.id) return item;
        const next = updater(item);
        return { ...next, updatedAt: new Date().toISOString() };
      })
    );
  };

  const markComplete = (prev: RecruitmentAssessment, stepNum: number): number[] => {
    if (prev.completedSteps.includes(stepNum)) return prev.completedSteps;
    return [...prev.completedSteps, stepNum];
  };

  const goToStep = (step: number) => {
    const clamped = Math.min(Math.max(step, 1), 9);
    setActiveView('workflow');
    mutateActive((prev) => ({ ...prev, currentStep: clamped }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewAssessment = () => {
    const fresh = createEmptyAssessment();
    setSavedList((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setActiveView('workflow');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDuplicateVacancy = (sourceId: string) => {
    const source = savedList.find((a) => a.id === sourceId);
    if (!source) return;
    const base = createEmptyAssessment();
    const cloned: RecruitmentAssessment = {
      ...base,
      department: source.department,
      isCustomDepartment: source.isCustomDepartment,
      designation: source.designation,
      isCustomDesignation: source.isCustomDesignation,
      organizationalTier: source.organizationalTier,
      vacancy: { ...source.vacancy },
      clarifications: [...source.clarifications],
      completedSteps: [1, 2, 3],
      currentStep: 4,
    };
    setSavedList((prev) => [cloned, ...prev]);
    setActiveId(cloned.id);
    setActiveView('workflow');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteAssessment = (id: string) => {
    setSavedList((prev) => {
      const remaining = prev.filter((a) => a.id !== id);
      if (remaining.length === 0) {
        const fresh = createEmptyAssessment();
        setActiveId(fresh.id);
        return [fresh];
      }
      if (id === activeId) {
        setActiveId(remaining[0].id);
      }
      return remaining;
    });
  };

  const currentStepMeta =
    WORKFLOW_STEPS.find((s) => s.num === active.currentStep) ?? WORKFLOW_STEPS[0];

  // Filter saved count to records that have at least a department or candidate
  const meaningfulSavedCount = savedList.filter(
    (a) => a.department || a.cvAnalysis || a.vacancy.title
  ).length;

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      <Sidebar
        activeView={activeView}
        currentStep={active.currentStep}
        completedSteps={active.completedSteps}
        savedCount={meaningfulSavedCount}
        department={active.department}
        designation={active.designation}
        candidateName={active.cvAnalysis?.candidateLabel || ''}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectStep={goToStep}
        onOpenSaved={() => setActiveView('saved')}
        onNewAssessment={handleNewAssessment}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header */}
        <header className="h-16 px-4 sm:px-8 border-b border-line bg-surface flex items-center justify-between gap-4 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-md text-ink-muted hover:text-ink hover:bg-canvas"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-sm text-ink-muted truncate">
              <span className="font-medium text-ink">
                {activeView === 'saved'
                  ? 'Saved Assessments'
                  : `${currentStepMeta.num}. ${currentStepMeta.fullTitle}`}
              </span>
              {activeView === 'workflow' && active.department && (
                <span className="hidden sm:inline">
                  {' '}
                  · {active.department}
                  {active.designation ? ` / ${active.designation}` : ''}
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setActiveView((v) => (v === 'saved' ? 'workflow' : 'saved'))
              }
              className="py-1.5 px-3 rounded-md border border-line bg-surface text-xs font-medium text-ink hover:bg-canvas cursor-pointer whitespace-nowrap"
            >
              {activeView === 'saved' ? 'Back to Workflow' : `Saved (${meaningfulSavedCount})`}
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 px-4 sm:px-8 lg:px-12 py-8 lg:py-10 w-full max-w-[1160px] mx-auto">
          {activeView === 'saved' ? (
            <SavedAssessmentsView
              assessments={savedList}
              activeId={active.id}
              onOpen={(id) => {
                setActiveId(id);
                setActiveView('workflow');
              }}
              onDuplicateVacancy={handleDuplicateVacancy}
              onDelete={handleDeleteAssessment}
              onNew={handleNewAssessment}
            />
          ) : (
            <>
              {active.currentStep === 1 && (
                <Step1Department
                  selectedDepartment={active.department}
                  isCustomDepartment={active.isCustomDepartment}
                  onSelect={(department, isCustomDepartment) =>
                    mutateActive((prev) => ({
                      ...prev,
                      department,
                      isCustomDepartment,
                      completedSteps: markComplete(prev, 1),
                    }))
                  }
                  onContinue={() => goToStep(2)}
                />
              )}

              {active.currentStep === 2 && (
                <Step2Designation
                  department={active.department}
                  selectedDesignation={active.designation}
                  isCustomDesignation={active.isCustomDesignation}
                  organizationalTier={active.organizationalTier}
                  onSelect={(designation, organizationalTier, isCustomDesignation) =>
                    mutateActive((prev) => ({
                      ...prev,
                      designation,
                      organizationalTier,
                      isCustomDesignation,
                      completedSteps: markComplete(prev, 2),
                    }))
                  }
                  onTierChange={(organizationalTier: OrganizationalTier) =>
                    mutateActive((prev) => ({ ...prev, organizationalTier }))
                  }
                  onBack={() => goToStep(1)}
                  onContinue={() => goToStep(3)}
                />
              )}

              {active.currentStep === 3 && (
                <Step3Vacancy
                  department={active.department}
                  designation={active.designation}
                  organizationalTier={active.organizationalTier}
                  vacancy={active.vacancy}
                  clarifications={active.clarifications}
                  onChangeVacancy={(patch: Partial<VacancyRequirements>) =>
                    mutateActive((prev) => ({
                      ...prev,
                      vacancy: { ...prev.vacancy, ...patch },
                      completedSteps: markComplete(prev, 3),
                    }))
                  }
                  onChangeClarifications={(clarifications: ClarificationItem[]) =>
                    mutateActive((prev) => ({ ...prev, clarifications }))
                  }
                  onBack={() => goToStep(2)}
                  onContinue={() => goToStep(4)}
                />
              )}

              {active.currentStep === 4 && (
                <Step4CvUpload
                  department={active.department}
                  designation={active.designation}
                  organizationalTier={active.organizationalTier}
                  cvAnalysis={active.cvAnalysis}
                  onAnalyzed={(cvAnalysis: CVAnalysis) =>
                    mutateActive((prev) => ({
                      ...prev,
                      cvAnalysis,
                      matchResult: null,
                      evaluation: null,
                      completedSteps: markComplete(prev, 4),
                    }))
                  }
                  onBack={() => goToStep(3)}
                  onContinue={() => goToStep(5)}
                />
              )}

              {active.currentStep === 5 && (
                <Step5Match
                  department={active.department}
                  designation={active.designation}
                  organizationalTier={active.organizationalTier}
                  vacancy={active.vacancy}
                  cvAnalysis={active.cvAnalysis}
                  matchResult={active.matchResult}
                  onMatched={(matchResult: CVMatchResult) =>
                    mutateActive((prev) => ({
                      ...prev,
                      matchResult,
                      completedSteps: markComplete(prev, 5),
                    }))
                  }
                  onBack={() => goToStep(4)}
                  onContinue={() => goToStep(6)}
                />
              )}

              {active.currentStep === 6 && (
                <Step6Questions
                  department={active.department}
                  designation={active.designation}
                  organizationalTier={active.organizationalTier}
                  vacancy={active.vacancy}
                  cvAnalysis={active.cvAnalysis}
                  matchResult={active.matchResult}
                  questions={active.questions}
                  onSetQuestions={(questions: InterviewQuestion[]) =>
                    mutateActive((prev) => ({
                      ...prev,
                      questions,
                      completedSteps: markComplete(prev, 6),
                    }))
                  }
                  onUpdateQuestion={(id, patch) =>
                    mutateActive((prev) => ({
                      ...prev,
                      questions: prev.questions.map((q) =>
                        q.id === id ? { ...q, ...patch } : q
                      ),
                    }))
                  }
                  onDeleteQuestion={(id) =>
                    mutateActive((prev) => ({
                      ...prev,
                      questions: prev.questions.filter((q) => q.id !== id),
                    }))
                  }
                  onAddCustomQuestion={(q) =>
                    mutateActive((prev) => ({
                      ...prev,
                      questions: [...prev.questions, q],
                      completedSteps: markComplete(prev, 6),
                    }))
                  }
                  onBack={() => goToStep(5)}
                  onContinue={() => goToStep(7)}
                />
              )}

              {active.currentStep === 7 && (
                <Step7AnswerGuides
                  questions={active.questions}
                  onUpdateQuestion={(id, patch) =>
                    mutateActive((prev) => ({
                      ...prev,
                      questions: prev.questions.map((q) =>
                        q.id === id ? { ...q, ...patch } : q
                      ),
                      completedSteps: markComplete(prev, 7),
                    }))
                  }
                  onBack={() => goToStep(6)}
                  onContinue={() => goToStep(8)}
                />
              )}

              {active.currentStep === 8 && (
                <Step8Evaluation
                  department={active.department}
                  designation={active.designation}
                  organizationalTier={active.organizationalTier}
                  vacancy={active.vacancy}
                  cvAnalysis={active.cvAnalysis}
                  matchResult={active.matchResult}
                  questions={active.questions}
                  evaluation={active.evaluation}
                  onSetEvaluation={(evaluation: CandidateEvaluation) =>
                    mutateActive((prev) => ({
                      ...prev,
                      evaluation,
                      completedSteps: markComplete(prev, 8),
                    }))
                  }
                  onBack={() => goToStep(7)}
                  onContinue={() => {
                    mutateActive((prev) => ({
                      ...prev,
                      completedSteps: markComplete(prev, 9),
                    }));
                    goToStep(9);
                  }}
                />
              )}

              {active.currentStep === 9 && (
                <Step9Report
                  assessment={active}
                  onUpdateHumanDecision={(patch: Partial<HumanDecisionRecord>) =>
                    mutateActive((prev) => ({
                      ...prev,
                      humanDecision: { ...prev.humanDecision, ...patch },
                      completedSteps: markComplete(prev, 9),
                    }))
                  }
                  onBack={() => goToStep(8)}
                  onDuplicateForNewCandidate={() => handleDuplicateVacancy(active.id)}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
