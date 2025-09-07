"use client";

import { useState, useEffect } from 'react';
import { Thermometer, Droplets } from 'lucide-react';
import { DashboardHeader } from '@/components/dashboard/header';
import { StatsCard } from '@/components/dashboard/stats-card';
import { WaterTankLevel } from '@/components/dashboard/water-tank-level';
import { PumpControls } from '@/components/dashboard/pump-controls';
import { RainPrediction } from '@/components/dashboard/rain-prediction';

const WATER_TANK_CAPACITY_L = 5000;
const WATER_USAGE_L_PER_SECOND = 25;

export default function DashboardPage() {
  const [waterLevel, setWaterLevel] = useState(75);
  const [isPumpOn, setIsPumpOn] = useState(false);
  const [isAutoWatering, setIsAutoWatering] = useState(false);
  const [waterAmount, setWaterAmount] = useState(50);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isAutoWatering && waterAmount > 0) {
      const durationSeconds = waterAmount / WATER_USAGE_L_PER_SECOND;
      setTimeout(() => {
        setIsAutoWatering(false);
        setIsPumpOn(false);
      }, durationSeconds * 1000);
    }

    interval = setInterval(() => {
      setWaterLevel(prev => {
        let change;
        if (isPumpOn) {
          // 0.5% of 5000L is 25L
          const levelChange = (WATER_USAGE_L_PER_SECOND / WATER_TANK_CAPACITY_L) * 100;
          change = -levelChange;
        } else {
          // Simulates rainwater harvesting, level increases slowly
          // and has some random fluctuation
          change = (Math.random() - 0.4) * 0.5;
        }
        const newLevel = Math.max(0, Math.min(100, prev + change));
        return parseFloat(newLevel.toFixed(1));
      });
    }, 1000); // Update every second for a smoother effect

    return () => clearInterval(interval);
  }, [isPumpOn, isAutoWatering, waterAmount]);

  return (
    <div className="flex min-h-screen w-full flex-col">
      <DashboardHeader />
      <main className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard 
            title="Soil Moisture"
            value="45"
            unit="%"
            icon={<Droplets className="h-5 w-5" />}
            description="Optimal range: 40-60%"
          />
          <StatsCard 
            title="Farmland Temperature"
            value="24"
            unit="°C"
            icon={<Thermometer className="h-5 w-5" />}
            description="Last updated just now"
          />
          <div className="lg:col-span-2">
             <WaterTankLevel waterLevel={waterLevel} />
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
            <PumpControls 
              isPumpOn={isPumpOn}
              setIsPumpOn={setIsPumpOn}
              isAutoWatering={isAutoWatering}
              setIsAutoWatering={setIsAutoWatering}
              waterAmount={waterAmount}
              setWaterAmount={setWaterAmount}
            />
            <RainPrediction />
        </div>
      </main>
    </div>
  );
}
