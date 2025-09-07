"use client";

import type { Dispatch, SetStateAction } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Power, Zap, Droplet, Bot, CloudDrizzle, StopCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import React from "react";

interface PumpControlsProps {
    isPumpOn: boolean;
    setIsPumpOn: Dispatch<SetStateAction<boolean>>;
    isScheduledWatering: boolean;
    setIsScheduledWatering: Dispatch<SetStateAction<boolean>>;
    waterAmount: number;
    setWaterAmount: Dispatch<SetStateAction<number>>;
    isFullyAuto: boolean;
    setIsFullyAuto: Dispatch<SetStateAction<boolean>>;
    isWateringSkipped: boolean;
}

export function PumpControls({ 
    isPumpOn, 
    setIsPumpOn, 
    isScheduledWatering, 
    setIsScheduledWatering, 
    waterAmount, 
    setWaterAmount,
    isFullyAuto,
    setIsFullyAuto,
    isWateringSkipped,
}: PumpControlsProps) {
  const { toast } = useToast();
  const prevIsScheduledWatering = React.useRef(isScheduledWatering);

  React.useEffect(() => {
    // This effect now correctly handles the completion of scheduled watering.
    if (prevIsScheduledWatering.current && !isScheduledWatering) {
        toast({
            title: "Scheduled Watering Complete",
            description: `Pump has stopped after delivering the set amount of water.`,
        });
    }
    prevIsScheduledWatering.current = isScheduledWatering;
  }, [isScheduledWatering, toast]);

  const handleManualToggle = (checked: boolean) => {
    setIsPumpOn(checked);
    // When manually toggling, we should disable fully auto mode
    if (checked && isFullyAuto) {
        setIsFullyAuto(false);
        toast({
            title: "Automatic Mode Disabled",
            description: "You've taken manual control of the pump.",
        });
    }
    toast({
      title: `Pump turned ${checked ? "ON" : "OFF"}`,
      description: `The irrigation pump has been manually ${checked ? "activated" : "deactivated"}.`,
    });
  };

  const handleScheduledWateringToggle = () => {
    if (isScheduledWatering) {
      // Stop the watering
      setIsScheduledWatering(false);
      setIsPumpOn(false);
      toast({
        title: "Scheduled Watering Stopped",
        description: "You have manually stopped the watering cycle.",
        variant: "destructive",
      });
    } else {
      // Start the watering
      setIsScheduledWatering(true);
      setIsPumpOn(true);
      if (isFullyAuto) {
        setIsFullyAuto(false);
      }
      toast({
        title: "Scheduled Watering Started",
        description: `Pump will deliver ${waterAmount}L of water.`,
      });
    }
  };

  const handleFullyAutoToggle = (checked: boolean) => {
    setIsFullyAuto(checked);
    if(checked) {
      // If we are turning auto mode on, make sure the pump isn't stuck on from manual mode.
      setIsPumpOn(false);
      toast({
          title: "Automatic Mode Enabled",
          description: "System will manage watering based on soil moisture and rain.",
      });
    } else {
      toast({
        title: "Automatic Mode Disabled",
        description: "Manual or scheduled control is now active.",
      });
    }
  }
  
  // This state is now derived correctly, ensuring manual toggle reflects the right state.
  const isManualControlActive = isPumpOn && !isScheduledWatering && !isFullyAuto;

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
        <CardDescription>Manage your irrigation pump or enable the fully automated system.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <Label htmlFor="fully-auto-toggle" className="flex items-center gap-2 font-semibold">
                <Bot className="h-5 w-5"/>
                Fully Automatic Mode
            </Label>
            <p className="text-sm text-muted-foreground">Let the system manage watering based on soil moisture.</p>
          </div>
          <Switch
            id="fully-auto-toggle"
            checked={isFullyAuto}
            onCheckedChange={handleFullyAutoToggle}
            disabled={isScheduledWatering || isWateringSkipped}
            className="data-[state=checked]:bg-accent"
          />
        </div>

        <div className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <Label htmlFor="manual-pump-toggle" className="font-semibold">Manual Override</Label>
            <p className="text-sm text-muted-foreground">Turn the pump on or off instantly.</p>
          </div>
          <Switch
            id="manual-pump-toggle"
            checked={isManualControlActive}
            onCheckedChange={handleManualToggle}
            disabled={isScheduledWatering || isFullyAuto || isWateringSkipped}
          />
        </div>

        <div className="space-y-4 rounded-lg border p-4">
            <div className="space-y-2">
                <Label htmlFor="water-amount" className="font-semibold">Scheduled Watering</Label>
                <p className="text-sm text-muted-foreground">Set a specific amount of water to deliver.</p>
            </div>
            <div className="flex items-center gap-4">
                <Droplet className="h-5 w-5 text-sky-500"/>
                <Slider
                    id="water-amount"
                    min={1000}
                    max={20000}
                    step={1000}
                    value={[waterAmount]}
                    onValueChange={(value) => setWaterAmount(value[0])}
                    disabled={isScheduledWatering || isFullyAuto || isWateringSkipped}
                />
                <span className="text-lg font-semibold w-24 text-right">{waterAmount}L</span>
            </div>
            <Button 
                onClick={handleScheduledWateringToggle} 
                disabled={isFullyAuto || isWateringSkipped} 
                className="w-full"
                variant={isScheduledWatering ? "destructive" : "default"}
            >
                {isScheduledWatering ? <><StopCircle className="mr-2 h-4 w-4" />Stop Watering</> : "Start Scheduled Watering"}
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
