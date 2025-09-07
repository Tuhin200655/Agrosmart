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
import { CloudRain, Loader2, MapPin } from "lucide-react";

const formSchema = z.object({
  location: z.string().min(2, {
    message: "Location must be at least 2 characters.",
  }),
});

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
        <CardDescription>Get a rainfall forecast for the next few days.</CardDescription>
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
          {prediction && (
            <div className="text-center space-y-2">
                <p className="text-4xl font-bold font-headline text-primary">{prediction.rainProbability ?? 0}%</p>
                <p className="text-sm text-muted-foreground">chance of rain</p>
                <p className="text-sm">{prediction.forecast}</p>
            </div>
          )}
          {!isLoading && !error && !prediction && (
            <p className="text-sm text-muted-foreground">Enter a location to see the prediction.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
