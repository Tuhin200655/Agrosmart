"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sun, BatteryCharging, Battery, ZapOff } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface SolarPowerStatusProps {
  batteryLevel: number;
  isCharging: boolean;
  isPumpOn: boolean;
}

export function SolarPowerStatus({ batteryLevel, isCharging, isPumpOn }: SolarPowerStatusProps) {
  const getStatusText = () => {
    if (isCharging) return "Charging";
    if (isPumpOn) return "Discharging";
    return "Idle";
  };

  const getStatusIcon = () => {
    if (isCharging) return <BatteryCharging className="h-5 w-5 text-yellow-400" />;
    if (isPumpOn) return <ZapOff className="h-5 w-5 text-destructive" />;
    return <Battery className="h-5 w-5 text-muted-foreground" />;
  };

  const getBatteryColor = () => {
    if (batteryLevel < 20) return "bg-destructive";
    if (batteryLevel < 50) return "bg-yellow-500";
    return "bg-primary";
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sun className="h-5 w-5 text-muted-foreground" />
          Solar Power Status
        </CardTitle>
        <CardDescription>Monitor your system's battery and solar charging.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
            <div className="text-4xl font-bold font-headline">{batteryLevel.toFixed(0)}%</div>
            <div className="flex items-center gap-2 text-muted-foreground">
                {getStatusIcon()}
                <span className="text-sm font-medium">{getStatusText()}</span>
            </div>
        </div>
        <Progress value={batteryLevel} className="h-3 [&>div]:bg-primary" indicatorClassName={getBatteryColor()} />
      </CardContent>
    </Card>
  );
}
