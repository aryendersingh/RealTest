'use client';

import { useState } from 'react';
import { EvaluationResult, UseCaseResult } from '@/lib/types';

interface ResultsTableProps {
  results: EvaluationResult;
}

export function ResultsTable({ results }: ResultsTableProps) {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'score' | 'name'>('score');

  const { summary } = results;

  const sortedModels = Object.entries(summary.modelScores)
    .map(([model, score]) => ({
      model,
      score,
      maxScore: summary.modelMaxScores[model],
      percentage: (score / summary.modelMaxScores[model]) * 100,
    }))
    .sort((a, b) => (sortBy === 'score' ? b.percentage - a.percentage : a.model.localeCompare(b.model)));

  const getResultsForModel = (modelId: string): UseCaseResult[] => {
    return results.results.filter((r) => r.modelId === modelId);
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600 bg-green-100';
    if (percentage >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Evaluation Results</h3>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'score' | 'name')}
          className="text-sm border rounded px-2 py-1"
        >
          <option value="score">Sort by Score</option>
          <option value="name">Sort by Name</option>
        </select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {sortedModels.slice(0, 4).map((item, idx) => (
          <div
            key={item.model}
            className={`p-3 rounded-lg border ${idx === 0 ? 'border-yellow-400 bg-yellow-50' : 'bg-white'}`}
          >
            <p className="text-xs text-gray-500 uppercase">
              {idx === 0 ? 'Top Model' : `#${idx + 1}`}
            </p>
            <p className="font-medium text-gray-900 truncate">{item.model}</p>
            <p className={`text-lg font-bold ${getScoreColor(item.percentage).split(' ')[0]}`}>
              {item.percentage.toFixed(1)}%
            </p>
          </div>
        ))}
      </div>

      {/* Detailed Table */}
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Model</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Score</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Percentage</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-600">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {sortedModels.map((item) => (
              <>
                <tr key={item.model} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{item.model}</td>
                  <td className="px-4 py-3 text-right text-gray-600">
                    {item.score} / {item.maxScore}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={`px-2 py-1 rounded text-sm font-medium ${getScoreColor(item.percentage)}`}
                    >
                      {item.percentage.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() =>
                        setExpandedRow(expandedRow === item.model ? null : item.model)
                      }
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      {expandedRow === item.model ? 'Hide' : 'Show'}
                    </button>
                  </td>
                </tr>
                {expandedRow === item.model && (
                  <tr key={`${item.model}-details`}>
                    <td colSpan={4} className="px-4 py-4 bg-gray-50">
                      <div className="space-y-4">
                        {getResultsForModel(item.model).map((result) => (
                          <div key={result.useCaseId} className="border rounded p-3 bg-white">
                            <div className="flex justify-between items-start mb-2">
                              <h5 className="font-medium text-gray-900">{result.useCaseName}</h5>
                              <span className="text-sm text-gray-500">
                                {result.totalScore} / {result.maxPossible} pts
                              </span>
                            </div>
                            <div className="mb-3">
                              <p className="text-xs text-gray-500 uppercase mb-1">Response</p>
                              <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded max-h-32 overflow-y-auto">
                                {result.response.slice(0, 500)}
                                {result.response.length > 500 && '...'}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 uppercase mb-1">Scores</p>
                              <div className="space-y-1">
                                {result.scores.map((score, idx) => (
                                  <div key={idx} className="flex items-start gap-2 text-sm">
                                    <span className="font-medium text-gray-700 min-w-[120px]">
                                      {score.criteria}:
                                    </span>
                                    <span
                                      className={`font-bold ${
                                        score.score / score.maxPoints >= 0.7
                                          ? 'text-green-600'
                                          : score.score / score.maxPoints >= 0.4
                                          ? 'text-yellow-600'
                                          : 'text-red-600'
                                      }`}
                                    >
                                      {score.score}/{score.maxPoints}
                                    </span>
                                    <span className="text-gray-500 text-xs">
                                      ({score.reasoning})
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
