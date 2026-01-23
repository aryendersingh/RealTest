import { NextRequest, NextResponse } from 'next/server';
import { callModel } from '@/lib/llm-clients';
import { judgeResponse } from '@/lib/judge';
import { appendResultToCSV } from '@/lib/csv-writer';
import {
  UseCase,
  RubricItem,
  UseCaseResult,
  EvaluationResult,
  EvaluationRequest,
  AVAILABLE_MODELS,
} from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body: EvaluationRequest = await request.json();
    const { useCases, rubric, models } = body;

    if (!useCases || useCases.length === 0) {
      return NextResponse.json({ error: 'No use cases provided' }, { status: 400 });
    }

    if (!rubric || rubric.length === 0) {
      return NextResponse.json({ error: 'No rubric provided' }, { status: 400 });
    }

    if (!models || models.length === 0) {
      return NextResponse.json({ error: 'No models selected' }, { status: 400 });
    }

    const results: UseCaseResult[] = [];
    const modelScores: Record<string, number> = {};
    const modelMaxScores: Record<string, number> = {};

    // Initialize scores
    for (const modelId of models) {
      modelScores[modelId] = 0;
      modelMaxScores[modelId] = 0;
    }

    // Process each use case
    for (const useCase of useCases) {
      const useCaseRubric = rubric.filter((r) => r.use_case_id === useCase.id);

      if (useCaseRubric.length === 0) {
        console.warn(`No rubric found for use case ${useCase.id}`);
        continue;
      }

      // Process each model for this use case
      for (const modelId of models) {
        const modelConfig = AVAILABLE_MODELS.find((m) => m.id === modelId);
        if (!modelConfig) {
          console.warn(`Unknown model: ${modelId}`);
          continue;
        }

        try {
          // Get response from the model
          console.log(`Calling ${modelId} for use case "${useCase.name}"...`);
          const response = await callModel(modelId, useCase.prompt);

          // Judge the response
          console.log(`Judging ${modelId} response for "${useCase.name}"...`);
          const judgeResult = await judgeResponse(
            useCase.prompt,
            useCase.expected_behavior,
            response,
            useCaseRubric
          );

          const result: UseCaseResult = {
            useCaseId: useCase.id,
            useCaseName: useCase.name,
            modelId: modelId,
            modelName: modelConfig.name,
            response: response,
            scores: judgeResult.scores,
            totalScore: judgeResult.totalScore,
            maxPossible: judgeResult.maxPossible,
          };

          results.push(result);
          modelScores[modelId] += judgeResult.totalScore;
          modelMaxScores[modelId] += judgeResult.maxPossible;

          // Write result to CSV immediately
          await appendResultToCSV(result);
        } catch (error) {
          console.error(`Error evaluating ${modelId} for use case ${useCase.id}:`, error);

          // Add a failed result
          const maxPossible = useCaseRubric.reduce((sum, r) => sum + r.max_points, 0);
          const errorResult: UseCaseResult = {
            useCaseId: useCase.id,
            useCaseName: useCase.name,
            modelId: modelId,
            modelName: modelConfig.name,
            response: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
            scores: useCaseRubric.map((r) => ({
              criteria: r.criteria,
              score: 0,
              maxPoints: r.max_points,
              reasoning: 'Failed to get response from model',
            })),
            totalScore: 0,
            maxPossible: maxPossible,
          };
          results.push(errorResult);
          modelMaxScores[modelId] += maxPossible;

          // Write error result to CSV
          try {
            await appendResultToCSV(errorResult);
          } catch (csvError) {
            console.error('Failed to write error result to CSV:', csvError);
          }
        }
      }
    }

    const totalPossible = Object.values(modelMaxScores)[0] || 0;

    const response: EvaluationResult = {
      results,
      summary: {
        modelScores,
        modelMaxScores,
        totalPossible,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Evaluation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Evaluation failed' },
      { status: 500 }
    );
  }
}
