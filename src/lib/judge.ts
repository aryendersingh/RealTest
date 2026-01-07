import Anthropic from '@anthropic-ai/sdk';
import { RubricItem, CriteriaScore } from './types';

let anthropicClient: Anthropic | null = null;

function getAnthropicClient(): Anthropic {
  if (!anthropicClient) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not set for judge');
    anthropicClient = new Anthropic({ apiKey });
  }
  return anthropicClient;
}

interface JudgeResult {
  scores: CriteriaScore[];
  totalScore: number;
  maxPossible: number;
}

export async function judgeResponse(
  prompt: string,
  expectedBehavior: string,
  modelResponse: string,
  rubricItems: RubricItem[]
): Promise<JudgeResult> {
  const client = getAnthropicClient();

  const rubricText = rubricItems
    .map((r) => `- ${r.criteria} (${r.max_points} points): ${r.description}`)
    .join('\n');

  const judgePrompt = `You are an expert evaluator. Your task is to evaluate an LLM's response against a specific rubric.

## Original Prompt Given to the LLM:
${prompt}

## Expected Behavior:
${expectedBehavior}

## LLM's Response:
${modelResponse}

## Rubric Criteria:
${rubricText}

## Instructions:
Evaluate the response against each criterion in the rubric. For each criterion:
1. Assign a score from 0 to the maximum points allowed
2. Provide a brief reasoning for your score

Return your evaluation as a JSON object with this exact structure:
{
  "scores": [
    {
      "criteria": "criterion name",
      "score": <number>,
      "maxPoints": <number>,
      "reasoning": "brief explanation"
    }
  ]
}

Return ONLY the JSON object, no other text.`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    messages: [{ role: 'user', content: judgePrompt }],
  });

  const textBlock = response.content.find((block) => block.type === 'text');
  const responseText = textBlock && textBlock.type === 'text' ? textBlock.text : '';

  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    const scores: CriteriaScore[] = parsed.scores.map((s: CriteriaScore) => ({
      criteria: s.criteria,
      score: Math.min(Math.max(0, s.score), s.maxPoints),
      maxPoints: s.maxPoints,
      reasoning: s.reasoning,
    }));

    const totalScore = scores.reduce((sum, s) => sum + s.score, 0);
    const maxPossible = scores.reduce((sum, s) => sum + s.maxPoints, 0);

    return { scores, totalScore, maxPossible };
  } catch {
    console.error('Failed to parse judge response:', responseText);
    return {
      scores: rubricItems.map((r) => ({
        criteria: r.criteria,
        score: 0,
        maxPoints: r.max_points,
        reasoning: 'Failed to parse judge response',
      })),
      totalScore: 0,
      maxPossible: rubricItems.reduce((sum, r) => sum + r.max_points, 0),
    };
  }
}
