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
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">LLM Evaluation Framework</h1>
          <p className="text-gray-600 mt-2">
            Upload use cases and rubrics to evaluate LLM models using Claude as a judge
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Configuration */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">1. Upload Data</h2>

              <div className="space-y-4">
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
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
                  <p className="text-sm font-medium text-red-800">Validation Errors:</p>
                  <ul className="mt-1 text-sm text-red-700 list-disc list-inside">
                    {validationErrors.map((err, idx) => (
                      <li key={idx}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                <p className="text-sm font-medium text-blue-800">CSV Format:</p>
                <p className="text-xs text-blue-700 mt-1">
                  <strong>Use Cases:</strong> id, name, prompt, expected_behavior
                </p>
                <p className="text-xs text-blue-700">
                  <strong>Rubric:</strong> use_case_id, criteria, max_points, description
                </p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">2. Select Models</h2>
              <ModelSelector
                models={availableModels}
                selectedModels={selectedModels}
                onSelectionChange={setSelectedModels}
              />
            </div>

            <button
              onClick={handleEvaluate}
              disabled={!canEvaluate || isEvaluating}
              className={`w-full py-3 px-4 rounded-lg font-medium text-white transition-colors ${
                canEvaluate && !isEvaluating
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              {isEvaluating ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  {evaluationProgress || 'Evaluating...'}
                </span>
              ) : (
                'Run Evaluation'
              )}
            </button>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800">{error}</p>
              </div>
            )}
          </div>

          {/* Right Column - Preview and Results */}
          <div className="space-y-6">
            {(useCases.length > 0 || rubric.length > 0) && !results && (
              <div className="bg-white rounded-lg shadow p-6">
                <RubricPreview useCases={useCases} rubric={rubric} />
              </div>
            )}

            {results && (
              <div className="bg-white rounded-lg shadow p-6">
                <ResultsTable results={results} />
              </div>
            )}

            {!results && useCases.length === 0 && rubric.length === 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-center py-12 text-gray-500">
                  <svg
                    className="w-16 h-16 mx-auto mb-4 text-gray-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <p className="text-lg font-medium">No data uploaded yet</p>
                  <p className="text-sm">Upload use cases and rubric CSVs to get started</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
