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

  const getScoreClass = (percentage: number) => {
    if (percentage >= 80) return 'excellent';
    if (percentage >= 60) return 'good';
    return 'poor';
  };

  const getRankBadge = (idx: number) => {
    if (idx === 0) return 'gold';
    if (idx === 1) return 'silver';
    if (idx === 2) return 'bronze';
    return '';
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-white">Evaluation Results</h3>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {sortedModels.length} models evaluated across {new Set(results.results.map(r => r.useCaseId)).size} use cases
          </p>
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'score' | 'name')}
          className="px-4 py-2 bg-[var(--surface)] border border-[var(--border)] rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
        >
          <option value="score">Sort by Score</option>
          <option value="name">Sort by Name</option>
        </select>
      </div>

      {/* Podium Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {sortedModels.slice(0, 3).map((item, idx) => (
          <div
            key={item.model}
            className={`relative p-5 rounded-xl border transition-all ${
              idx === 0
                ? 'bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/30'
                : idx === 1
                ? 'bg-gradient-to-br from-slate-400/10 to-slate-500/10 border-slate-400/30'
                : 'bg-gradient-to-br from-orange-700/10 to-orange-800/10 border-orange-700/30'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`rank-badge ${getRankBadge(idx)}`}>
                {idx + 1}
              </div>
              <span className={`score-badge ${getScoreClass(item.percentage)}`}>
                {item.percentage.toFixed(1)}%
              </span>
            </div>
            <h4 className="font-semibold text-white text-lg truncate">{item.model}</h4>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              {item.score} / {item.maxScore} points
            </p>
            <div className="mt-3 progress-bar">
              <div
                className="progress-bar-fill"
                style={{ width: `${item.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Full Results Table */}
      <div className="rounded-xl border border-[var(--border)] overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th className="w-12">Rank</th>
              <th>Model</th>
              <th className="text-right">Score</th>
              <th className="text-right">Percentage</th>
              <th className="text-center w-24">Details</th>
            </tr>
          </thead>
          <tbody>
            {sortedModels.map((item, idx) => (
              <>
                <tr key={item.model}>
                  <td>
                    <span className={`rank-badge ${getRankBadge(idx)}`} style={{ width: 28, height: 28, fontSize: 12 }}>
                      {idx + 1}
                    </span>
                  </td>
                  <td>
                    <span className="font-medium text-white">{item.model}</span>
                  </td>
                  <td className="text-right text-[var(--text-secondary)]">
                    {item.score} / {item.maxScore}
                  </td>
                  <td className="text-right">
                    <span className={`score-badge ${getScoreClass(item.percentage)}`}>
                      {item.percentage.toFixed(1)}%
                    </span>
                  </td>
                  <td className="text-center">
                    <button
                      onClick={() => setExpandedRow(expandedRow === item.model ? null : item.model)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        expandedRow === item.model
                          ? 'bg-indigo-500/20 text-indigo-300'
                          : 'text-[var(--text-muted)] hover:text-white hover:bg-[var(--surface)]'
                      }`}
                    >
                      {expandedRow === item.model ? (
                        <>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                          </svg>
                          Hide
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                          Show
                        </>
                      )}
                    </button>
                  </td>
                </tr>
                {expandedRow === item.model && (
                  <tr key={`${item.model}-details`}>
                    <td colSpan={5} className="!p-0">
                      <div className="p-6 bg-[var(--surface)] border-t border-[var(--border)]">
                        <div className="space-y-4">
                          {getResultsForModel(item.model).map((result) => (
                            <div
                              key={result.useCaseId}
                              className="p-4 rounded-xl bg-[var(--background)] border border-[var(--border)]"
                            >
                              <div className="flex items-start justify-between mb-4">
                                <div>
                                  <h5 className="font-semibold text-white">{result.useCaseName}</h5>
                                  <p className="text-sm text-[var(--text-muted)]">Use Case #{result.useCaseId}</p>
                                </div>
                                <span className={`score-badge ${getScoreClass((result.totalScore / result.maxPossible) * 100)}`}>
                                  {result.totalScore} / {result.maxPossible} pts
                                </span>
                              </div>

                              {/* Response Preview */}
                              <div className="mb-4">
                                <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                                  Model Response
                                </p>
                                <div className="p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] max-h-32 overflow-y-auto">
                                  <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap font-mono">
                                    {result.response.slice(0, 500)}
                                    {result.response.length > 500 && (
                                      <span className="text-[var(--text-muted)]">... (truncated)</span>
                                    )}
                                  </p>
                                </div>
                              </div>

                              {/* Criteria Scores */}
                              <div>
                                <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-3">
                                  Scoring Breakdown
                                </p>
                                <div className="space-y-3">
                                  {result.scores.map((score, scoreIdx) => {
                                    const scorePercentage = (score.score / score.maxPoints) * 100;
                                    return (
                                      <div key={scoreIdx} className="p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
                                        <div className="flex items-center justify-between mb-2">
                                          <span className="font-medium text-white text-sm">{score.criteria}</span>
                                          <span className={`text-sm font-bold ${
                                            scorePercentage >= 70 ? 'text-emerald-400' :
                                            scorePercentage >= 40 ? 'text-yellow-400' : 'text-red-400'
                                          }`}>
                                            {score.score} / {score.maxPoints}
                                          </span>
                                        </div>
                                        <div className="progress-bar mb-2">
                                          <div
                                            className="progress-bar-fill"
                                            style={{ width: `${scorePercentage}%` }}
                                          />
                                        </div>
                                        <p className="text-xs text-[var(--text-muted)] italic">
                                          {score.reasoning}
                                        </p>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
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
