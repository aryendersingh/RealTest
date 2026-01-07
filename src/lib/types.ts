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
  reasoning: string;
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
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'openai', modelId: 'gpt-4o' },
  { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', provider: 'openai', modelId: 'gpt-4-turbo' },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'openai', modelId: 'gpt-3.5-turbo' },
  { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'anthropic', modelId: 'claude-3-5-sonnet-20241022' },
  { id: 'claude-3-opus', name: 'Claude 3 Opus', provider: 'anthropic', modelId: 'claude-3-opus-20240229' },
  { id: 'claude-3-haiku', name: 'Claude 3 Haiku', provider: 'anthropic', modelId: 'claude-3-haiku-20240307' },
  { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', provider: 'google', modelId: 'gemini-1.5-pro' },
  { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', provider: 'google', modelId: 'gemini-1.5-flash' },
];
