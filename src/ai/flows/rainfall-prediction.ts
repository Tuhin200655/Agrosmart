'use server';

/**
 * @fileOverview Rainfall prediction AI agent.
 *
 * - predictRainfall - A function that predicts rainfall probability for a week.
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

const DailyForecastSchema = z.object({
    day: z.string().describe("The day of the week (e.g., 'Monday')."),
    rainProbability: z.number().nullable().describe('The probability of rain for that day, as a percentage (0-100). Null if no rain is expected.'),
    weather: z.string().describe("A brief description of the weather (e.g., 'Sunny', 'Light Showers', 'Partly Cloudy')."),
});

const RainfallPredictionOutputSchema = z.object({
  weeklyForecast: z.array(DailyForecastSchema).describe('An array of 7-day weather forecast.'),
});
export type RainfallPredictionOutput = z.infer<typeof RainfallPredictionOutputSchema>;

export async function predictRainfall(input: RainfallPredictionInput): Promise<RainfallPredictionOutput> {
  return rainfallPredictionFlow(input);
}

const getWeatherForecast = ai.defineTool({
  name: 'getWeatherForecast',
  description: 'Retrieves the 7-day weather forecast for a given location.',
  inputSchema: z.object({
    location: z.string().describe('The location to get the weather forecast for.'),
  }),
  outputSchema: z.object({
    weeklyForecast: z.array(DailyForecastSchema).describe('An array of 7-day weather forecast objects.'),
  }),
},
async input => {
    // This is a placeholder implementation.
    console.log(`Calling weather API for ${input.location}`);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDay = new Date().getDay();
    const nextSevenDays = Array.from({length: 7}, (_, i) => days[(currentDay + i) % 7]);

    if (input.location.toLowerCase() === 'sunnyvale') {
      return {
        weeklyForecast: nextSevenDays.map((day, i) => ({
          day,
          rainProbability: i < 2 ? 0 : (i < 4 ? 10 : 5),
          weather: i < 2 ? 'Sunny' : (i < 4 ? 'Partly Cloudy' : 'Sunny'),
        })),
      };
    } else if (input.location.toLowerCase() === 'london') {
      return {
        weeklyForecast: nextSevenDays.map((day, i) => ({
          day,
          rainProbability: i < 3 ? 80 : (i < 5 ? 60 : 40),
          weather: i < 3 ? 'Heavy Rain' : (i < 5 ? 'Light Showers' : 'Partly Cloudy'),
        })),
      };
    } else {
      return {
        weeklyForecast: nextSevenDays.map((day, i) => ({
          day,
          rainProbability: Math.floor(Math.random() * 40),
          weather: ['Partly Cloudy', 'Cloudy', 'Sunny'][i % 3],
        })),
      };
    }
  }
);

const prompt = ai.definePrompt({
  name: 'rainfallPredictionPrompt',
  input: {schema: RainfallPredictionInputSchema},
  output: {schema: RainfallPredictionOutputSchema},
  tools: [getWeatherForecast],
  prompt: `You are a weather forecaster. Use the getWeatherForecast tool to get the 7-day rainfall probability for the given location.

Location: {{{location}}}

Return the weekly forecast as a JSON object that conforms to the RainfallPredictionOutputSchema schema.`,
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
