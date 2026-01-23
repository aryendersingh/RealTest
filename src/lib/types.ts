export interface UseCase {
  id: string;
  name: string;
  prompt: string;
  expected_behavior: string;
}

export interface RubricItem {
  use_case_id: string;
  criteria: string;
  max_points: number;
  description: string;
}

export interface ModelConfig {
  id: string;
  name: string;
  provider: 'openai' | 'anthropic' | 'google';
  modelId: string;
}

export interface CriteriaScore {
  criteria: string;
  score: number;
  maxPoints: number;
}

export interface UseCaseResult {
  useCaseId: string;
  useCaseName: string;
  modelId: string;
  modelName: string;
  response: string;
  scores: CriteriaScore[];
  totalScore: number;
  maxPossible: number;
}

export interface EvaluationResult {
  results: UseCaseResult[];
  summary: {
    modelScores: Record<string, number>;
    modelMaxScores: Record<string, number>;
    totalPossible: number;
  };
}

export interface EvaluationRequest {
  useCases: UseCase[];
  rubric: RubricItem[];
  models: string[];
}

export const AVAILABLE_MODELS: ModelConfig[] = [
  // OpenAI Models (2025-2026)
  { id: 'gpt-5.2', name: 'GPT-5.2', provider: 'openai', modelId: 'gpt-5.2' },
  { id: 'gpt-5.2-turbo', name: 'GPT-5.2 Turbo', provider: 'openai', modelId: 'gpt-5.2-turbo' },
  { id: 'gpt-5.2-mini', name: 'GPT-5.2 Mini', provider: 'openai', modelId: 'gpt-5.2-mini' },
  { id: 'gpt-5', name: 'GPT-5', provider: 'openai', modelId: 'gpt-5' },
  { id: 'gpt-5-turbo', name: 'GPT-5 Turbo', provider: 'openai', modelId: 'gpt-5-turbo' },
  { id: 'gpt-5-mini', name: 'GPT-5 Mini', provider: 'openai', modelId: 'gpt-5-mini' },
  { id: 'gpt-4.1', name: 'GPT-4.1', provider: 'openai', modelId: 'gpt-4.1' },
  { id: 'gpt-4.1-mini', name: 'GPT-4.1 Mini', provider: 'openai', modelId: 'gpt-4.1-mini' },
  { id: 'gpt-4.1-nano', name: 'GPT-4.1 Nano', provider: 'openai', modelId: 'gpt-4.1-nano' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'openai', modelId: 'gpt-4o' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'openai', modelId: 'gpt-4o-mini' },
  { id: 'o1', name: 'O1', provider: 'openai', modelId: 'o1' },
  { id: 'o1-mini', name: 'O1 Mini', provider: 'openai', modelId: 'o1-mini' },
  { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', provider: 'openai', modelId: 'gpt-4-turbo' },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'openai', modelId: 'gpt-3.5-turbo' },

  // Anthropic Claude Models (2026)
  { id: 'claude-opus-4-5', name: 'Claude Opus 4.5', provider: 'anthropic', modelId: 'claude-opus-4-5-20251101' },
  { id: 'claude-sonnet-4-5', name: 'Claude Sonnet 4.5', provider: 'anthropic', modelId: 'claude-sonnet-4-5-20250929' },
  { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5', provider: 'anthropic', modelId: 'claude-haiku-4-5-20251001' },
  { id: 'claude-3-haiku', name: 'Claude 3 Haiku', provider: 'anthropic', modelId: 'claude-3-haiku-20240307' },

  // Google Gemini Models (2026)
  // Gemini 3 Series (Preview - Latest)
  { id: 'gemini-3-pro-preview', name: 'Gemini 3 Pro Preview', provider: 'google', modelId: 'gemini-3-pro-preview' },
  { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash Preview', provider: 'google', modelId: 'gemini-3-flash-preview' },
  { id: 'gemini-3-pro-image-preview', name: 'Gemini 3 Pro Image Preview', provider: 'google', modelId: 'gemini-3-pro-image-preview' },

  // Gemini 2.5 Series (Stable)
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', provider: 'google', modelId: 'gemini-2.5-pro' },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', provider: 'google', modelId: 'gemini-2.5-flash' },

  // Gemini 2.0 Series (Stable)
  { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', provider: 'google', modelId: 'gemini-2.0-flash' },
];
