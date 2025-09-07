"use client";

import type { Dispatch, SetStateAction } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Power, Zap, Droplet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import React from "react";

interface PumpControlsProps {
    isPumpOn: boolean;
    setIsPumpOn: Dispatch<SetStateAction<boolean>>;
    isAutoWatering: boolean;
    setIsAutoWatering: Dispatch<SetStateAction<boolean>>;
    waterAmount: number;
    setWaterAmount: Dispatch<SetStateAction<number>>;
}

export function PumpControls({ 
    isPumpOn, 
    setIsPumpOn, 
    isAutoWatering, 
    setIsAutoWatering, 
    waterAmount, 
    setWaterAmount 
}: PumpControlsProps) {
  const { toast } = useToast();
  const prevIsAutoWatering = React.useRef(isAutoWatering);

  React.useEffect(() => {
    if (prevIsAutoWatering.current && !isAutoWatering) {
        toast({
            title: "Automated Watering Complete",
            description: `Pump has stopped after delivering the set amount of water.`,
        });
    }
    prevIsAutoWatering.current = isAutoWatering;
  }, [isAutoWatering, toast, waterAmount]);

  const handleManualToggle = (checked: boolean) => {
    setIsPumpOn(checked);
    toast({
      title: `Pump turned ${checked ? "ON" : "OFF"}`,
      description: `The irrigation pump has been manually ${checked ? "activated" : "deactivated"}.`,
    });
  };

  const handleAutoWatering = () => {
    setIsAutoWatering(true);
    setIsPumpOn(true);
    toast({
      title: "Automated Watering Started",
      description: `Pump will deliver ${waterAmount}L of water.`,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <div className="relative">
                <Power className="h-5 w-5 text-muted-foreground" />
                {isPumpOn && <Zap className="h-3 w-3 absolute -top-1 -right-1 text-yellow-400 fill-yellow-400" />}
            </div>
          Pump Controls & Status
        </CardTitle>
        <CardDescription>Manage your irrigation pump manually or set an automated schedule.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <Label htmlFor="manual-pump-toggle" className="font-semibold">Manual Control</Label>
            <p className="text-sm text-muted-foreground">Turn the pump on or off instantly.</p>
          </div>
          <Switch
            id="manual-pump-toggle"
            checked={isPumpOn && !isAutoWatering}
            onCheckedChange={handleManualToggle}
            disabled={isAutoWatering}
            className="data-[state=checked]:bg-accent"
          />
        </div>

        <div className="space-y-4 rounded-lg border p-4">
            <div className="space-y-2">
                <Label htmlFor="water-amount" className="font-semibold">Automated Watering</Label>
                <p className="text-sm text-muted-foreground">Set how much water to deliver.</p>
            </div>
            <div className="flex items-center gap-4">
                <Droplet className="h-5 w-5 text-sky-500"/>
                <Slider
                    id="water-amount"
                    min={10}
                    max={200}
                    step={10}
                    value={[waterAmount]}
                    onValueChange={(value) => setWaterAmount(value[0])}
                    disabled={isAutoWatering}
                />
                <span className="text-lg font-semibold w-20 text-right">{waterAmount}L</span>
            </div>
            <Button onClick={handleAutoWatering} disabled={isAutoWatering} className="w-full bg-accent hover:bg-accent/90">
                {isAutoWatering ? "Watering..." : "Start Automated Watering"}
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
