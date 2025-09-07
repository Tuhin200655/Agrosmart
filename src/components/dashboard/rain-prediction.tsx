"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { getRainPrediction } from "@/app/dashboard/actions";
import type { RainfallPredictionOutput } from "@/ai/flows/rainfall-prediction";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { CloudRain, Loader2, MapPin, Sun, Cloudy, Cloud, Wind } from "lucide-react";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  location: z.string().min(2, {
    message: "Location must be at least 2 characters.",
  }),
});

const weatherIcons: { [key: string]: React.ReactNode } = {
    'Sunny': <Sun className="h-6 w-6 text-yellow-400" />,
    'Partly Cloudy': <Cloudy className="h-6 w-6 text-gray-400" />,
    'Cloudy': <Cloud className="h-6 w-6 text-gray-500" />,
    'Light Showers': <CloudRain className="h-6 w-6 text-sky-400" />,
    'Heavy Rain': <CloudRain className="h-6 w-6 text-sky-600" />,
    'Windy': <Wind className="h-6 w-6 text-gray-400" />,
    default: <Cloud className="h-6 w-6 text-gray-400" />
};

const getWeatherIcon = (weather: string) => {
    const lowerCaseWeather = weather.toLowerCase();
    if (lowerCaseWeather.includes('rain') || lowerCaseWeather.includes('shower')) return weatherIcons['Light Showers'];
    if (lowerCaseWeather.includes('sunny')) return weatherIcons['Sunny'];
    if (lowerCaseWeather.includes('partly cloudy')) return weatherIcons['Partly Cloudy'];
    if (lowerCaseWeather.includes('cloudy')) return weatherIcons['Cloudy'];
    if (lowerCaseWeather.includes('windy')) return weatherIcons['Windy'];
    return weatherIcons.default;
}

export function RainPrediction() {
  const [prediction, setPrediction] = useState<RainfallPredictionOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: "Sunnyvale",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setPrediction(null);
    const result = await getRainPrediction(values);
    if (result.error) {
      setError(result.error);
    } else if (result.data) {
      setPrediction(result.data);
    }
    setIsLoading(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CloudRain className="h-5 w-5 text-muted-foreground" />
          Rainfall Prediction
        </CardTitle>
        <CardDescription>Get a 7-day rainfall forecast for your location.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start gap-2">
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem className="flex-grow">
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input placeholder="Enter location, e.g., London" {...field} className="pl-9" />
                    </FormControl>
                  </div>
                  <FormMessage className="pl-2" />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading} className="bg-accent hover:bg-accent/90">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Predict"}
            </Button>
          </form>
        </Form>
        <div className="mt-6 min-h-[6rem] rounded-lg border bg-background p-4 flex items-center justify-center">
          {isLoading && <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />}
          {error && <p className="text-sm text-destructive">{error}</p>}
          {prediction && prediction.weeklyForecast && (
            <div className="w-full grid grid-cols-4 sm:grid-cols-7 gap-2 text-center">
                {prediction.weeklyForecast.map((day, index) => (
                    <div key={index} className={cn("flex flex-col items-center justify-start p-2 rounded-lg", index === 0 ? "bg-accent/20" : "")}>
                        <p className="font-semibold text-sm">{index === 0 ? "Today" : day.day.substring(0, 3)}</p>
                        <div className="my-2">
                            {getWeatherIcon(day.weather)}
                        </div>
                        <p className="text-xs font-bold text-primary">{day.rainProbability ?? 0}%</p>
                    </div>
                ))}
            </div>
          )}
          {!isLoading && !error && !prediction && (
            <p className="text-sm text-muted-foreground">Enter a location to see the 7-day forecast.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
