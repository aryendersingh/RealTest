'use client';

import { ModelConfig } from '@/lib/types';

interface ModelSelectorProps {
  models: ModelConfig[];
  selectedModels: string[];
  onSelectionChange: (selected: string[]) => void;
}

export function ModelSelector({ models, selectedModels, onSelectionChange }: ModelSelectorProps) {
  const handleToggle = (modelId: string) => {
    if (selectedModels.includes(modelId)) {
      onSelectionChange(selectedModels.filter((id) => id !== modelId));
    } else {
      onSelectionChange([...selectedModels, modelId]);
    }
  };

  const handleSelectAll = () => {
    if (selectedModels.length === models.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(models.map((m) => m.id));
    }
  };

  const groupedModels = models.reduce((acc, model) => {
    if (!acc[model.provider]) acc[model.provider] = [];
    acc[model.provider].push(model);
    return acc;
  }, {} as Record<string, ModelConfig[]>);

  const providerConfig: Record<string, { name: string; color: string; bgColor: string }> = {
    openai: { name: 'OpenAI', color: 'text-emerald-400', bgColor: 'bg-emerald-500/10' },
    anthropic: { name: 'Anthropic', color: 'text-orange-400', bgColor: 'bg-orange-500/10' },
    google: { name: 'Google', color: 'text-blue-400', bgColor: 'bg-blue-500/10' },
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-[var(--text-muted)]">
          {selectedModels.length} of {models.length} selected
        </span>
        <button
          onClick={handleSelectAll}
          className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          {selectedModels.length === models.length ? 'Deselect All' : 'Select All'}
        </button>
      </div>

      {models.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 rounded-full bg-[var(--surface)] flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            No models available
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Configure API keys in your environment
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedModels).map(([provider, providerModels]) => {
            const config = providerConfig[provider] || { name: provider, color: 'text-gray-400', bgColor: 'bg-gray-500/10' };
            return (
              <div key={provider} className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className={`provider-badge ${provider}`}>
                    {config.name}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {providerModels.map((model) => {
                    const isSelected = selectedModels.includes(model.id);
                    return (
                      <label
                        key={model.id}
                        className={`model-card ${isSelected ? 'selected' : ''} flex items-center gap-3`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggle(model.id)}
                          className="custom-checkbox"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-sm font-medium text-white">{model.name}</span>
                        </div>
                        {isSelected && (
                          <svg className="w-4 h-4 text-indigo-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedModels.length > 0 && (
        <div className="mt-4 pt-4 border-t border-[var(--border)]">
          <div className="flex flex-wrap gap-2">
            {selectedModels.map((modelId) => {
              const model = models.find((m) => m.id === modelId);
              if (!model) return null;
              return (
                <span
                  key={modelId}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/15 text-indigo-300 rounded-lg text-xs font-medium"
                >
                  {model.name}
                  <button
                    onClick={() => handleToggle(modelId)}
                    className="hover:text-white transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
