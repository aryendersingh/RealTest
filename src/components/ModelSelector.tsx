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

  const providerNames: Record<string, string> = {
    openai: 'OpenAI',
    anthropic: 'Anthropic',
    google: 'Google',
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <label className="block text-sm font-medium text-gray-700">Select Models to Evaluate</label>
        <button
          onClick={handleSelectAll}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          {selectedModels.length === models.length ? 'Deselect All' : 'Select All'}
        </button>
      </div>

      {models.length === 0 ? (
        <p className="text-sm text-gray-500 italic">
          No models available. Please configure API keys in your environment.
        </p>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedModels).map(([provider, providerModels]) => (
            <div key={provider} className="border rounded-lg p-3">
              <h4 className="text-sm font-semibold text-gray-600 mb-2">
                {providerNames[provider] || provider}
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {providerModels.map((model) => (
                  <label
                    key={model.id}
                    className={`flex items-center p-2 rounded cursor-pointer transition-colors ${
                      selectedModels.includes(model.id)
                        ? 'bg-blue-100 border border-blue-300'
                        : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedModels.includes(model.id)}
                      onChange={() => handleToggle(model.id)}
                      className="mr-2"
                    />
                    <span className="text-sm">{model.name}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="mt-2 text-sm text-gray-500">
        {selectedModels.length} model{selectedModels.length !== 1 ? 's' : ''} selected
      </p>
    </div>
  );
}
