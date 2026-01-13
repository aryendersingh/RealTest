'use client';

import { UseCase, RubricItem } from '@/lib/types';

interface RubricPreviewProps {
  useCases: UseCase[];
  rubric: RubricItem[];
}

export function RubricPreview({ useCases, rubric }: RubricPreviewProps) {
  if (useCases.length === 0) {
    return null;
  }

  const getRubricForUseCase = (useCaseId: string) => {
    return rubric.filter((r) => r.use_case_id === useCaseId);
  };

  const getTotalPoints = (useCaseId: string) => {
    return getRubricForUseCase(useCaseId).reduce((sum, r) => sum + r.max_points, 0);
  };

  const totalMaxPoints = rubric.reduce((sum, r) => sum + r.max_points, 0);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-white">Data Preview</h3>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Review your uploaded configuration
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold gradient-text">{useCases.length}</p>
            <p className="text-xs text-[var(--text-muted)]">Use Cases</p>
          </div>
          <div className="w-px h-10 bg-[var(--border)]" />
          <div className="text-center">
            <p className="text-2xl font-bold gradient-text">{rubric.length}</p>
            <p className="text-xs text-[var(--text-muted)]">Criteria</p>
          </div>
          <div className="w-px h-10 bg-[var(--border)]" />
          <div className="text-center">
            <p className="text-2xl font-bold gradient-text">{totalMaxPoints}</p>
            <p className="text-xs text-[var(--text-muted)]">Max Points</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {useCases.map((useCase, idx) => {
          const useCaseRubric = getRubricForUseCase(useCase.id);
          const totalPoints = getTotalPoints(useCase.id);

          return (
            <div
              key={useCase.id}
              className="p-5 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--border-light)] transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-sm font-bold text-indigo-400">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="font-semibold text-white">{useCase.name}</h4>
                    <p className="text-xs text-[var(--text-muted)]">ID: {useCase.id}</p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-pink-500/15 text-pink-400 text-sm font-medium">
                  {totalPoints} pts
                </span>
              </div>

              <p className="text-sm text-[var(--text-secondary)] mb-4 line-clamp-2">
                {useCase.prompt}
              </p>

              {rubric.length > 0 && (
                <div className="pt-4 border-t border-[var(--border)]">
                  <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-3">
                    Evaluation Criteria ({useCaseRubric.length})
                  </p>
                  {useCaseRubric.length > 0 ? (
                    <div className="grid gap-2">
                      {useCaseRubric.map((item, itemIdx) => (
                        <div
                          key={itemIdx}
                          className="flex items-center justify-between p-3 rounded-lg bg-[var(--background)] border border-[var(--border)]"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-md bg-cyan-500/15 flex items-center justify-center">
                              <svg className="w-3.5 h-3.5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                            <span className="text-sm text-[var(--text-secondary)]">{item.criteria}</span>
                          </div>
                          <span className="text-sm font-medium text-cyan-400">{item.max_points} pts</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-yellow-400 text-sm">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <span>No criteria defined for this use case</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
