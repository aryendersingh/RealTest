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

  return (
    <div className="w-full">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">Preview</h3>
      <div className="space-y-4">
        {useCases.map((useCase) => (
          <div key={useCase.id} className="border rounded-lg p-4 bg-white">
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-medium text-gray-900">{useCase.name}</h4>
              <span className="text-sm text-gray-500">
                {getTotalPoints(useCase.id)} points total
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{useCase.prompt}</p>

            {rubric.length > 0 && (
              <div className="mt-3 border-t pt-3">
                <p className="text-xs font-medium text-gray-500 uppercase mb-2">Criteria</p>
                <div className="space-y-1">
                  {getRubricForUseCase(useCase.id).map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">{item.criteria}</span>
                      <span className="text-gray-500">{item.max_points} pts</span>
                    </div>
                  ))}
                  {getRubricForUseCase(useCase.id).length === 0 && (
                    <p className="text-sm text-yellow-600 italic">No criteria defined</p>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 p-3 bg-gray-100 rounded-lg">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Total Use Cases:</span>
          <span className="font-medium">{useCases.length}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Total Criteria:</span>
          <span className="font-medium">{rubric.length}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Max Points Possible:</span>
          <span className="font-medium">{rubric.reduce((sum, r) => sum + r.max_points, 0)}</span>
        </div>
      </div>
    </div>
  );
}
