'use client';

import { useState, useEffect } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { ModelSelector } from '@/components/ModelSelector';
import { RubricPreview } from '@/components/RubricPreview';
import { ResultsTable } from '@/components/ResultsTable';
import { parseUseCasesCSV, parseRubricCSV, validateRubricAgainstUseCases } from '@/lib/csv-parser';
import { UseCase, RubricItem, ModelConfig, EvaluationResult } from '@/lib/types';

export default function Home() {
  const [useCases, setUseCases] = useState<UseCase[]>([]);
  const [rubric, setRubric] = useState<RubricItem[]>([]);
  const [useCaseErrors, setUseCaseErrors] = useState<string[]>([]);
  const [rubricErrors, setRubricErrors] = useState<string[]>([]);
  const [availableModels, setAvailableModels] = useState<ModelConfig[]>([]);
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationProgress, setEvaluationProgress] = useState<string>('');
  const [results, setResults] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/models')
      .then((res) => res.json())
      .then((data) => setAvailableModels(data.models || []))
      .catch(console.error);
  }, []);

  const handleUseCasesUpload = (content: string) => {
    const result = parseUseCasesCSV(content);
    setUseCases(result.data);
    setUseCaseErrors(result.errors);
    setResults(null);
  };

  const handleRubricUpload = (content: string) => {
    const result = parseRubricCSV(content);
    setRubric(result.data);
    setRubricErrors(result.errors);
    setResults(null);
  };

  const validationErrors = useCases.length > 0 && rubric.length > 0
    ? validateRubricAgainstUseCases(useCases, rubric)
    : [];

  const canEvaluate =
    useCases.length > 0 &&
    rubric.length > 0 &&
    selectedModels.length > 0 &&
    useCaseErrors.length === 0 &&
    rubricErrors.length === 0 &&
    validationErrors.length === 0;

  const handleEvaluate = async () => {
    if (!canEvaluate) return;

    setIsEvaluating(true);
    setError(null);
    setEvaluationProgress('Starting evaluation...');

    try {
      const response = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          useCases,
          rubric,
          models: selectedModels,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Evaluation failed');
      }

      const data = await response.json();
      setResults(data);
      setEvaluationProgress('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-animated">
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-10">
        {/* Header */}
        <header className="mb-12 fade-in">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center shadow-lg">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-4xl font-bold gradient-text">LLM Evaluation Framework</h1>
              <p className="text-[var(--text-secondary)] mt-1">
                Benchmark and compare LLM performance with Claude as your AI judge
              </p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left Column - Configuration */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upload Section */}
            <div className="glass-card p-6 slide-up" style={{ animationDelay: '0.1s' }}>
              <div className="section-header">
                <div className="section-number">1</div>
                <h2 className="text-xl font-semibold text-white">Upload Data</h2>
              </div>

              <div className="space-y-5">
                <FileUpload
                  label="Use Cases CSV"
                  onFileContent={handleUseCasesUpload}
                  error={useCaseErrors.length > 0 ? useCaseErrors.join(', ') : undefined}
                />

                <FileUpload
                  label="Rubric CSV"
                  onFileContent={handleRubricUpload}
                  error={rubricErrors.length > 0 ? rubricErrors.join(', ') : undefined}
                />
              </div>

              {validationErrors.length > 0 && (
                <div className="mt-5 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                  <p className="text-sm font-medium text-red-400 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    Validation Errors
                  </p>
                  <ul className="mt-2 text-sm text-red-300/80 space-y-1">
                    {validationErrors.map((err, idx) => (
                      <li key={idx}>• {err}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-5 p-4 bg-[var(--surface)] border border-[var(--border)] rounded-xl">
                <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">CSV Format Reference</p>
                <div className="space-y-1 text-sm text-[var(--text-secondary)]">
                  <p><span className="text-indigo-400 font-medium">Use Cases:</span> id, name, prompt, expected_behavior</p>
                  <p><span className="text-pink-400 font-medium">Rubric:</span> use_case_id, criteria, max_points, description</p>
                </div>
              </div>
            </div>

            {/* Model Selection */}
            <div className="glass-card p-6 slide-up" style={{ animationDelay: '0.2s' }}>
              <div className="section-header">
                <div className="section-number">2</div>
                <h2 className="text-xl font-semibold text-white">Select Models</h2>
              </div>
              <ModelSelector
                models={availableModels}
                selectedModels={selectedModels}
                onSelectionChange={setSelectedModels}
              />
            </div>

            {/* Evaluate Button */}
            <button
              onClick={handleEvaluate}
              disabled={!canEvaluate || isEvaluating}
              className={`w-full btn-primary text-lg slide-up ${isEvaluating ? 'pulse-glow' : ''}`}
              style={{ animationDelay: '0.3s' }}
            >
              {isEvaluating ? (
                <span className="flex items-center justify-center gap-3">
                  <div className="spinner" />
                  {evaluationProgress || 'Evaluating models...'}
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Run Evaluation
                </span>
              )}
            </button>

            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl slide-up">
                <p className="text-red-400 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  {error}
                </p>
              </div>
            )}
          </div>

          {/* Right Column - Preview and Results */}
          <div className="lg:col-span-3 space-y-6">
            {(useCases.length > 0 || rubric.length > 0) && !results && (
              <div className="glass-card p-6 slide-up" style={{ animationDelay: '0.2s' }}>
                <RubricPreview useCases={useCases} rubric={rubric} />
              </div>
            )}

            {results && (
              <div className="glass-card p-6 slide-up">
                <ResultsTable results={results} />
              </div>
            )}

            {!results && useCases.length === 0 && rubric.length === 0 && (
              <div className="glass-card p-6 slide-up" style={{ animationDelay: '0.2s' }}>
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <svg className="w-10 h-10 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">No data uploaded yet</h3>
                  <p className="text-[var(--text-muted)] max-w-sm mx-auto">
                    Upload your use cases and rubric CSV files to start evaluating LLM models
                  </p>
                  <div className="mt-8 flex items-center justify-center gap-8 text-sm text-[var(--text-muted)]">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                        <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <span>Use Cases</span>
                    </div>
                    <div className="text-[var(--border-light)]">+</div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-pink-500/20 flex items-center justify-center">
                        <svg className="w-4 h-4 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                      </div>
                      <span>Rubric</span>
                    </div>
                    <div className="text-[var(--border-light)]">=</div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                        <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                      </div>
                      <span>Results</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-[var(--text-muted)] text-sm fade-in">
          <p>Powered by Claude AI as the evaluation judge</p>
        </footer>
      </div>
    </main>
  );
}
