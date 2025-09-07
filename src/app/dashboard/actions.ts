"use server";

import { predictRainfall, type RainfallPredictionInput, type RainfallPredictionOutput } from '@/ai/flows/rainfall-prediction';

export async function getRainPrediction(
  data: RainfallPredictionInput
): Promise<{ data?: RainfallPredictionOutput; error?: string }> {
  try {
    const result = await predictRainfall(data);
    return { data: result };
  } catch (error) {
    console.error(error);
    return { error: 'An unexpected error occurred. Please try again.' };
  }
}
