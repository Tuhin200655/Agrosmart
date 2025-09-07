"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Droplets, TrendingUp, Zap } from "lucide-react";

interface ReportsProps {
    totalWaterConsumed: number;
    estimatedWaterSaved: number;
    systemRuns: number;
}

export function Reports({ totalWaterConsumed, estimatedWaterSaved, systemRuns }: ReportsProps) {
    const [timeframe, setTimeframe] = useState<"weekly" | "monthly">("weekly");

    const getReportData = () => {
        // This is a mock-up. In a real app, you would fetch and calculate
        // data based on the selected timeframe. For this simulation,
        // we will just display the live-updating data.
        if (timeframe === 'weekly') {
            return {
                consumed: totalWaterConsumed,
                saved: estimatedWaterSaved,
                runs: systemRuns
            };
        } else { // monthly
             return {
                consumed: totalWaterConsumed * 4, // Simulate monthly
                saved: estimatedWaterSaved * 4,
                runs: systemRuns * 4
            };
        }
    }
    
    const data = getReportData();

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="space-y-1.5">
                        <CardTitle className="flex items-center gap-2">
                            <BarChart className="h-5 w-5 text-muted-foreground" />
                            Usage & Savings Report
                        </CardTitle>
                        <CardDescription>Analytics on your irrigation system's performance.</CardDescription>
                    </div>
                    <Tabs value={timeframe} onValueChange={(value) => setTimeframe(value as "weekly" | "monthly")} className="w-[200px]">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="weekly">Weekly</TabsTrigger>
                            <TabsTrigger value="monthly">Monthly</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
            </CardHeader>
            <CardContent>
                <TabsContent value={timeframe}>
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="flex flex-col items-center justify-center space-y-2 rounded-lg bg-card p-4 text-center">
                            <Droplets className="h-8 w-8 text-primary" />
                            <p className="text-sm text-muted-foreground">Total Water Consumed</p>
                            <p className="text-3xl font-bold font-headline">
                                {data.consumed.toFixed(0)}L
                            </p>
                        </div>
                        <div className="flex flex-col items-center justify-center space-y-2 rounded-lg bg-card p-4 text-center">
                            <TrendingUp className="h-8 w-8 text-accent" />
                            <p className="text-sm text-muted-foreground">Estimated Water Saved</p>
                            <p className="text-3xl font-bold font-headline text-accent">
                                 {data.saved.toFixed(0)}L
                            </p>
                        </div>
                        <div className="flex flex-col items-center justify-center space-y-2 rounded-lg bg-card p-4 text-center">
                            <Zap className="h-8 w-8 text-yellow-400" />
                            <p className="text-sm text-muted-foreground">System Activations</p>
                            <p className="text-3xl font-bold font-headline">
                                {data.runs}
                            </p>
                        </div>
                    </div>
                </TabsContent>
            </CardContent>
        </Card>
    );
}
