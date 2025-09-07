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
  description: 'Retrieves the 7-day weather forecast for a given location using a weather API.',
  inputSchema: z.object({
    location: z.string().describe('The location to get the weather forecast for.'),
  }),
  outputSchema: z.object({
    weeklyForecast: z.array(DailyForecastSchema).describe('An array of 7-day weather forecast objects.'),
  }),
},
async ({ location }) => {
    const apiKey = process.env.WEATHER_API_KEY;
    
    // Fallback to mock data if API key is not present
    if (!apiKey) {
      console.warn("WEATHER_API_KEY is not set. Using mock data.");
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const currentDay = new Date().getDay();
      const nextSevenDays = Array.from({length: 7}, (_, i) => days[(currentDay + i) % 7]);
      return {
          weeklyForecast: nextSevenDays.map((day, i) => ({
            day,
            rainProbability: Math.floor(Math.random() * 40),
            weather: ['Partly Cloudy', 'Cloudy', 'Sunny'][i % 3],
          })),
      };
    }

    try {
      // Step 1: Geocode location to get latitude and longitude
      const geoResponse = await fetch(`http://api.openweathermap.org/geo/1.0/direct?q=${location}&limit=1&appid=${apiKey}`);
      if (!geoResponse.ok) {
        throw new Error(`Failed to geocode location: ${geoResponse.statusText}`);
      }
      const geoData = await geoResponse.json();
      if (!geoData || geoData.length === 0) {
        throw new Error(`Could not find location: ${location}`);
      }
      const { lat, lon } = geoData[0];

      // Step 2: Get 7-day forecast using latitude and longitude
      // Note: onecall 3.0 is a subscription-based API. onecall 2.5 is used here.
      const forecastResponse = await fetch(`https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&exclude=current,minutely,hourly,alerts&appid=${apiKey}&units=metric`);
      if (!forecastResponse.ok) {
          throw new Error(`Failed to fetch weather forecast: ${forecastResponse.statusText}`);
      }
      const forecastData = await forecastResponse.json();
      
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

      const weeklyForecast = forecastData.daily.slice(0, 7).map((day: any) => {
        const date = new Date(day.dt * 1000);
        const dayOfWeek = days[date.getUTCDay()];
        
        return {
          day: dayOfWeek,
          rainProbability: day.pop ? Math.round(day.pop * 100) : 0, // Probability of precipitation
          weather: day.weather[0]?.main || 'Clear', // e.g., 'Rain', 'Clouds'
        };
      });

      return { weeklyForecast };

    } catch (error: any) {
        console.error("Weather API call failed:", error.message);
        throw new Error("Failed to retrieve real-time weather data. Please check the API key and location.");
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
