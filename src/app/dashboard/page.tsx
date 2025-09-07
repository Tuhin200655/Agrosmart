"use client";

import { useState, useEffect } from 'react';
import { Thermometer, Droplets } from 'lucide-react';
import { DashboardHeader } from '@/components/dashboard/header';
import { StatsCard } from '@/components/dashboard/stats-card';
import { WaterTankLevel } from '@/components/dashboard/water-tank-level';
import { PumpControls } from '@/components/dashboard/pump-controls';
import { RainPrediction } from '@/components/dashboard/rain-prediction';

const WATER_TANK_CAPACITY_L = 20000;
const WATER_USAGE_L_PER_SECOND = 25;
const MOISTURE_THRESHOLD_LOW = 40;
const MOISTURE_THRESHOLD_HIGH = 50;

export default function DashboardPage() {
  const [waterLevel, setWaterLevel] = useState(75);
  const [soilMoisture, setSoilMoisture] = useState(45);
  const [isPumpOn, setIsPumpOn] = useState(false);
  const [isScheduledWatering, setIsScheduledWatering] = useState(false);
  const [isFullyAuto, setIsFullyAuto] = useState(true);
  const [waterAmount, setWaterAmount] = useState(50);

  // Effect for fully automatic mode based on soil moisture
  useEffect(() => {
    if (isFullyAuto && !isScheduledWatering) {
      if (soilMoisture < MOISTURE_THRESHOLD_LOW && !isPumpOn) {
        setIsPumpOn(true);
      } else if (soilMoisture > MOISTURE_THRESHOLD_HIGH && isPumpOn) {
        setIsPumpOn(false);
      }
    }
  }, [soilMoisture, isFullyAuto, isPumpOn, isScheduledWatering]);
  
  // Effect for scheduled watering (delivering a set amount)
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (isScheduledWatering && waterAmount > 0) {
      const durationSeconds = waterAmount / WATER_USAGE_L_PER_SECOND;
      timeout = setTimeout(() => {
        setIsScheduledWatering(false);
        // Only turn off the pump if not in fully auto mode or if moisture is high enough
        if (!isFullyAuto || soilMoisture > MOISTURE_THRESHOLD_HIGH) {
          setIsPumpOn(false);
        }
      }, durationSeconds * 1000);
    }
    return () => clearTimeout(timeout);
  }, [isScheduledWatering, waterAmount, isFullyAuto, soilMoisture]);

  // Main simulation loop for water level and soil moisture
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate water tank level changes
      setWaterLevel(prev => {
        let change = 0;
        if (isPumpOn) {
          const levelChange = (WATER_USAGE_L_PER_SECOND / WATER_TANK_CAPACITY_L) * 100;
          change = -levelChange;
        } else {
          // Simulates rainwater harvesting
          change = 0.02;
        }
        const newLevel = Math.max(0, Math.min(100, prev + change));
        // If tank is empty, turn off pump
        if (newLevel === 0) {
          setIsPumpOn(false);
        }
        return parseFloat(newLevel.toFixed(2));
      });

      // Simulate soil moisture changes
      setSoilMoisture(prev => {
        let change = 0;
        if (isPumpOn) {
          // Moisture increases when pump is on
          change = 0.1;
        } else {
          // Moisture decreases when pump is off (drying out)
          change = -0.02;
        }
        const newMoisture = Math.max(20, Math.min(80, prev + change));
        return parseFloat(newMoisture.toFixed(1));
      });

    }, 1000);

    return () => clearInterval(interval);
  }, [isPumpOn]);


  return (
    <div className="flex min-h-screen w-full flex-col">
      <DashboardHeader />
      <main className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard 
            title="Soil Moisture"
            value={soilMoisture.toString()}
            unit="%"
            icon={<Droplets className="h-5 w-5" />}
            description="Auto-waters below 40%"
          />
          <StatsCard 
            title="Farmland Temperature"
            value="24"
            unit="°C"
            icon={<Thermometer className="h-5 w-5" />}
            description="Last updated just now"
          />
          <div className="lg:col-span-2">
             <WaterTankLevel waterLevel={waterLevel} capacity={WATER_TANK_CAPACITY_L} />
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
            <PumpControls 
              isPumpOn={isPumpOn}
              setIsPumpOn={setIsPumpOn}
              isScheduledWatering={isScheduledWatering}
              setIsScheduledWatering={setIsScheduledWatering}
              waterAmount={waterAmount}
              setWaterAmount={setWaterAmount}
              isFullyAuto={isFullyAuto}
              setIsFullyAuto={setIsFullyAuto}
            />
            <RainPrediction />
        </div>
      </main>
    </div>
  );
}
