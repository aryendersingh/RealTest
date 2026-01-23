import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { AVAILABLE_MODELS, ModelConfig } from './types';

let openaiClient: OpenAI | null = null;
let anthropicClient: Anthropic | null = null;
let googleClient: GoogleGenerativeAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error('OPENAI_API_KEY is not set');
    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
}

function getAnthropicClient(): Anthropic {
  if (!anthropicClient) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not set');
    anthropicClient = new Anthropic({ apiKey });
  }
  return anthropicClient;
}

function getGoogleClient(): GoogleGenerativeAI {
  if (!googleClient) {
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) throw new Error('GOOGLE_API_KEY is not set');
    googleClient = new GoogleGenerativeAI(apiKey);
  }
  return googleClient;
}

function getSystemPrompt(): string {
  return process.env.SYSTEM_PROMPT || 'You are a helpful assistant.';
}

export async function callModel(modelId: string, prompt: string): Promise<string> {
  const modelConfig = AVAILABLE_MODELS.find((m) => m.id === modelId);
  if (!modelConfig) {
    throw new Error(`Unknown model: ${modelId}`);
  }

  switch (modelConfig.provider) {
    case 'openai':
      return callOpenAI(modelConfig, prompt);
    case 'anthropic':
      return callAnthropic(modelConfig, prompt);
    case 'google':
      return callGoogle(modelConfig, prompt);
    default:
      throw new Error(`Unknown provider: ${modelConfig.provider}`);
  }
}

async function callOpenAI(model: ModelConfig, prompt: string): Promise<string> {
  const client = getOpenAIClient();
  const systemPrompt = getSystemPrompt();

  // O1 reasoning models and newer models (o3, gpt-4o, gpt-5.x) don't support system messages
  // and use max_completion_tokens instead of max_tokens
  const isO1Model = model.modelId.startsWith('o1');
  const usesMaxCompletionTokens = isO1Model ||
    model.modelId.startsWith('o3') ||
    model.modelId.startsWith('gpt-4o') ||
    model.modelId.startsWith('gpt-5');

  const messages = isO1Model
    ? [{ role: 'user', content: `${systemPrompt}\n\n${prompt}` }]
    : [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ];

  const response = await client.chat.completions.create({
    model: model.modelId,
    messages,
    ...(usesMaxCompletionTokens
      ? { max_completion_tokens: 4096 }
      : { max_tokens: 4096 }
    ),
  });
  return response.choices[0]?.message?.content || '';
}

async function callAnthropic(model: ModelConfig, prompt: string): Promise<string> {
  const client = getAnthropicClient();
  const systemPrompt = getSystemPrompt();
  const response = await client.messages.create({
    model: model.modelId,
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: 'user', content: prompt }],
  });
  const textBlock = response.content.find((block) => block.type === 'text');
  return textBlock && textBlock.type === 'text' ? textBlock.text : '';
}

async function callGoogle(model: ModelConfig, prompt: string): Promise<string> {
  const client = getGoogleClient();
  const systemPrompt = getSystemPrompt();
  const genModel = client.getGenerativeModel({
    model: model.modelId,
    systemInstruction: systemPrompt,
  });
  const result = await genModel.generateContent(prompt);
  const response = result.response;
  return response.text();
}

export function getAvailableModels(): ModelConfig[] {
  const available: ModelConfig[] = [];

  if (process.env.OPENAI_API_KEY) {
    available.push(...AVAILABLE_MODELS.filter((m) => m.provider === 'openai'));
  }
  if (process.env.ANTHROPIC_API_KEY) {
    available.push(...AVAILABLE_MODELS.filter((m) => m.provider === 'anthropic'));
  }
  if (process.env.GOOGLE_API_KEY) {
    available.push(...AVAILABLE_MODELS.filter((m) => m.provider === 'google'));
  }

  return available;
}
