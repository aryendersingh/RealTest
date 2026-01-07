import Papa from 'papaparse';
import { UseCase, RubricItem } from './types';

export interface ParseResult<T> {
  data: T[];
  errors: string[];
}

export function parseUseCasesCSV(csvContent: string): ParseResult<UseCase> {
  const errors: string[] = [];
  const result = Papa.parse(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim().toLowerCase().replace(/\s+/g, '_'),
  });

  if (result.errors.length > 0) {
    errors.push(...result.errors.map((e) => `Row ${e.row}: ${e.message}`));
  }

  const requiredColumns = ['id', 'name', 'prompt', 'expected_behavior'];
  const headers = result.meta.fields || [];
  const missingColumns = requiredColumns.filter((col) => !headers.includes(col));

  if (missingColumns.length > 0) {
    errors.push(`Missing required columns: ${missingColumns.join(', ')}`);
    return { data: [], errors };
  }

  const useCases: UseCase[] = (result.data as Record<string, string>[]).map((row, index) => {
    if (!row.id) errors.push(`Row ${index + 2}: Missing id`);
    if (!row.name) errors.push(`Row ${index + 2}: Missing name`);
    if (!row.prompt) errors.push(`Row ${index + 2}: Missing prompt`);

    return {
      id: String(row.id || ''),
      name: String(row.name || ''),
      prompt: String(row.prompt || ''),
      expected_behavior: String(row.expected_behavior || ''),
    };
  });

  return { data: useCases, errors };
}

export function parseRubricCSV(csvContent: string): ParseResult<RubricItem> {
  const errors: string[] = [];
  const result = Papa.parse(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim().toLowerCase().replace(/\s+/g, '_'),
  });

  if (result.errors.length > 0) {
    errors.push(...result.errors.map((e) => `Row ${e.row}: ${e.message}`));
  }

  const requiredColumns = ['use_case_id', 'criteria', 'max_points', 'description'];
  const headers = result.meta.fields || [];
  const missingColumns = requiredColumns.filter((col) => !headers.includes(col));

  if (missingColumns.length > 0) {
    errors.push(`Missing required columns: ${missingColumns.join(', ')}`);
    return { data: [], errors };
  }

  const rubricItems: RubricItem[] = (result.data as Record<string, string>[]).map((row, index) => {
    const maxPoints = parseInt(row.max_points, 10);
    if (isNaN(maxPoints)) {
      errors.push(`Row ${index + 2}: max_points must be a number`);
    }

    return {
      use_case_id: String(row.use_case_id || ''),
      criteria: String(row.criteria || ''),
      max_points: isNaN(maxPoints) ? 0 : maxPoints,
      description: String(row.description || ''),
    };
  });

  return { data: rubricItems, errors };
}

export function validateRubricAgainstUseCases(
  useCases: UseCase[],
  rubric: RubricItem[]
): string[] {
  const errors: string[] = [];
  const useCaseIds = new Set(useCases.map((uc) => uc.id));

  rubric.forEach((item, index) => {
    if (!useCaseIds.has(item.use_case_id)) {
      errors.push(
        `Rubric row ${index + 1}: use_case_id "${item.use_case_id}" does not match any use case`
      );
    }
  });

  useCases.forEach((useCase) => {
    const criteria = rubric.filter((r) => r.use_case_id === useCase.id);
    if (criteria.length === 0) {
      errors.push(`Use case "${useCase.name}" (id: ${useCase.id}) has no rubric criteria`);
    }
  });

  return errors;
}
