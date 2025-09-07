"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "lucide-react";

export function WaterTankLevel() {
  const [waterLevel, setWaterLevel] = useState(0);

  useEffect(() => {
    // Simulate real-time data fetching
    setWaterLevel(75);
    const interval = setInterval(() => {
      setWaterLevel(prev => {
        const change = (Math.random() - 0.5) * 2;
        const newLevel = Math.max(0, Math.min(100, prev + change));
        return parseFloat(newLevel.toFixed(1));
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const getWaterLevelColor = () => {
    if (waterLevel < 20) return "bg-destructive/80";
    if (waterLevel < 50) return "bg-yellow-500/80";
    return "bg-sky-500/80";
  };
  
  const waterLevelLiters = (waterLevel / 100 * 5000).toFixed(0);

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Container className="h-5 w-5 text-muted-foreground" />
          Water Tank Level
        </CardTitle>
        <CardDescription>Harvested rainwater storage</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-grow items-center justify-center gap-8">
        <div className="relative h-48 w-24 rounded-lg border-2 border-muted-foreground/50 bg-card p-1">
          <div
            className={`absolute bottom-1 left-1 right-1 rounded-md transition-all duration-1000 ${getWaterLevelColor()}`}
            style={{ height: `calc(${waterLevel}% - 0.5rem)` }}
          ></div>
        </div>
        <div className="text-center">
            <p className="text-5xl font-bold font-headline">{waterLevel}%</p>
            <p className="text-muted-foreground">{waterLevelLiters}L / 5000L</p>
        </div>
      </CardContent>
    </Card>
  );
}
