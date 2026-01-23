import { promises as fs } from 'fs';
import { join } from 'path';
import Papa from 'papaparse';
import { UseCaseResult } from './types';

export interface CSVResultRow {
  timestamp: string;
  use_case_id: string;
  use_case_name: string;
  model_id: string;
  model_name: string;
  total_score: number;
  max_possible: number;
  percentage: string;
  response: string;
  criteria_scores: string; // JSON string of scores array
}

/**
 * Appends an evaluation result to the output CSV file.
 * Creates the file with headers if it doesn't exist.
 */
export async function appendResultToCSV(result: UseCaseResult): Promise<void> {
  try {
    // Use a results directory in the project root
    const resultsDir = join(process.cwd(), 'evaluation_results');
    await fs.mkdir(resultsDir, { recursive: true });

    const outputPath = join(resultsDir, 'evaluation_results.csv');

    // Check if file exists
    let fileExists = false;
    try {
      await fs.access(outputPath);
      fileExists = true;
    } catch {
      fileExists = false;
    }

    // Prepare the row data
    const percentage = result.maxPossible > 0
      ? ((result.totalScore / result.maxPossible) * 100).toFixed(2)
      : '0.00';

    const row: CSVResultRow = {
      timestamp: new Date().toISOString(),
      use_case_id: result.useCaseId,
      use_case_name: result.useCaseName,
      model_id: result.modelId,
      model_name: result.modelName,
      total_score: result.totalScore,
      max_possible: result.maxPossible,
      percentage: percentage + '%',
      response: result.response.replace(/\n/g, ' ').replace(/"/g, '""'), // Escape quotes and newlines
      criteria_scores: JSON.stringify(result.scores),
    };

    // Convert to CSV
    const csv = Papa.unparse([row], {
      header: !fileExists,
      columns: [
        'timestamp',
        'use_case_id',
        'use_case_name',
        'model_id',
        'model_name',
        'total_score',
        'max_possible',
        'percentage',
        'response',
        'criteria_scores',
      ],
    });

    // Append to file (or create new file with headers)
    await fs.appendFile(outputPath, csv + '\n');

    console.log(`✓ Result appended to ${outputPath}`);
  } catch (error) {
    console.error('Error writing to CSV:', error);
    throw error;
  }
}

/**
 * Gets the path to the output CSV file
 */
export function getOutputCSVPath(): string {
  return join(process.cwd(), 'evaluation_results', 'evaluation_results.csv');
}
