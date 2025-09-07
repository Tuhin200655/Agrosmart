"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "lucide-react";

interface WaterTankLevelProps {
  waterLevel: number;
  capacity: number;
}

export function WaterTankLevel({ waterLevel, capacity }: WaterTankLevelProps) {

  const getWaterLevelColor = () => {
    if (waterLevel < 20) return "bg-destructive/80";
    if (waterLevel < 50) return "bg-yellow-500/80";
    return "bg-sky-500/80";
  };
  
  const waterLevelLiters = (waterLevel / 100 * capacity).toFixed(0);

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
            <p className="text-5xl font-bold font-headline">{waterLevel.toFixed(1)}%</p>
            <p className="text-muted-foreground">{waterLevelLiters}L / {capacity}L</p>
        </div>
      </CardContent>
    </Card>
  );
}
