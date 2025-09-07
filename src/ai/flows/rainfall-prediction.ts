'use server';

/**
 * @fileOverview Rainfall prediction AI agent.
 *
 * - predictRainfall - A function that predicts rainfall probability.
 * - RainfallPredictionInput - The input type for the predictRainfall function.
 * - RainfallPredictionOutput - The return type for the predictRainfall function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RainfallPredictionInputSchema = z.object({
  location: z
    .string()
    .describe('The location for which to predict rainfall, e.g., city name.'),
});
export type RainfallPredictionInput = z.infer<typeof RainfallPredictionInputSchema>;

const RainfallPredictionOutputSchema = z.object({
  rainProbability: z
    .number()
    .describe(
      'The probability of rain in the coming days, expressed as a percentage (0-100).' + ' null if rain is not expected'
    )
    .nullable(),
  forecast: z
    .string()
    .describe('A short description of the weather forecast for the next few days.'),
});
export type RainfallPredictionOutput = z.infer<typeof RainfallPredictionOutputSchema>;

export async function predictRainfall(input: RainfallPredictionInput): Promise<RainfallPredictionOutput> {
  return rainfallPredictionFlow(input);
}

const getWeatherForecast = ai.defineTool({
  name: 'getWeatherForecast',
  description: 'Retrieves the weather forecast for a given location.',
  inputSchema: z.object({
    location: z.string().describe('The location to get the weather forecast for.'),
  }),
  outputSchema: z.object({
    forecast: z.string().describe('A detailed weather forecast for the next few days.'),
    rainProbability: z
      .number()
      .nullable()
      .describe('The probability of rain in the coming days, expressed as a percentage (0-100). null if rain is not expected'),
  }),
},
async input => {
    // TODO: Replace with a real weather API call.
    // This is a placeholder implementation.
    console.log(`Calling weather API for ${input.location}`);
    if (input.location === 'Sunnyvale') {
      return {forecast: 'Sunny with no chance of rain.', rainProbability: 0};
    } else if (input.location === 'London') {
      return {forecast: 'Light showers expected in the next few days.', rainProbability: 60};
    } else {
      return {forecast: 'Partly cloudy with a slight chance of rain.', rainProbability: 30};
    }
  }
);

const prompt = ai.definePrompt({
  name: 'rainfallPredictionPrompt',
  input: {schema: RainfallPredictionInputSchema},
  output: {schema: RainfallPredictionOutputSchema},
  tools: [getWeatherForecast],
  prompt: `You are a weather forecaster, use getWeatherForecast tool, to predict rainfall probability for the next few days for the given location.

Location: {{{location}}}

Based on the weather forecast, what is the probability of rain in the coming days (as a percentage) and give a short weather forecast description?

Output should be a JSON object that conforms to the RainfallPredictionOutputSchema schema.

Consider to set the rainProbability to null if it is not raining.`,
});

const rainfallPredictionFlow = ai.defineFlow(
  {
    name: 'rainfallPredictionFlow',
    inputSchema: RainfallPredictionInputSchema,
    outputSchema: RainfallPredictionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
