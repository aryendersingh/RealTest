import { NextResponse } from 'next/server';
import { getAvailableModels } from '@/lib/llm-clients';

export async function GET() {
  try {
    const models = getAvailableModels();
    return NextResponse.json({ models });
  } catch (error) {
    console.error('Error fetching models:', error);
    return NextResponse.json({ models: [], error: 'Failed to fetch models' }, { status: 500 });
  }
}
