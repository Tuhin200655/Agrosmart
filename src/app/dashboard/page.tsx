"use client";

import { useState, useEffect, useRef } from 'react';
import { Thermometer, Droplets } from 'lucide-react';
import { DashboardHeader } from '@/components/dashboard/header';
import { StatsCard } from '@/components/dashboard/stats-card';
import { WaterTankLevel } from '@/components/dashboard/water-tank-level';
import { PumpControls } from '@/components/dashboard/pump-controls';
import { RainPrediction } from '@/components/dashboard/rain-prediction';
import { Reports } from '@/components/dashboard/reports';

const WATER_TANK_CAPACITY_L = 20000;
const WATER_USAGE_L_PER_SECOND = 25;
const MOISTURE_THRESHOLD_LOW = 40;
const MOISTURE_THRESHOLD_HIGH = 50;

// Assume a timer-based system waters for 5 minutes (300 seconds) every day.
const TIMER_BASED_WATERING_SECONDS_PER_DAY = 300;

export default function DashboardPage() {
  const [waterLevel, setWaterLevel] = useState(75);
  const [soilMoisture, setSoilMoisture] = useState(45);
  const [isPumpOn, setIsPumpOn] = useState(false);
  const [isScheduledWatering, setIsScheduledWatering] = useState(false);
  const [isFullyAuto, setIsFullyAuto] = useState(true);
  const [waterAmount, setWaterAmount] = useState(50);
  
  // Reporting state
  const [totalWaterConsumed, setTotalWaterConsumed] = useState(0);
  const [systemRuns, setSystemRuns] = useState(0);
  const [timerBasedWatering, setTimerBasedWatering] = useState(0);
  
  const wasPumpOn = useRef(false);

  // Effect for fully automatic mode based on soil moisture
  useEffect(() => {
    if (isFullyAuto && !isScheduledWatering) {
      if (soilMoisture < MOISTURE_THRESHOLD_LOW && !isPumpOn) {
        setIsPumpOn(true);
      } else if (soilMoisture >= MOISTURE_THRESHOLD_HIGH && isPumpOn) {
        setIsPumpOn(false);
      }
    }
  }, [soilMoisture, isFullyAuto, isPumpOn, isScheduledWatering]);
  
  // Effect for scheduled watering (delivering a set amount)
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (isScheduledWatering && waterAmount > 0) {
      const scheduledAmountToDeliver = waterAmount;
      let waterDelivered = 0;
  
      const interval = setInterval(() => {
        waterDelivered += WATER_USAGE_L_PER_SECOND;
        if (waterDelivered >= scheduledAmountToDeliver) {
          setIsScheduledWatering(false);
          setIsPumpOn(false);
          clearInterval(interval);
        }
      }, 1000);
  
      return () => clearInterval(interval);
    }
  }, [isScheduledWatering, waterAmount]);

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
          change = 0.1;
        } else {
          change = -0.02;
        }
        const newMoisture = Math.max(20, Math.min(80, prev + change));
        return parseFloat(newMoisture.toFixed(1));
      });
      
      // Simulate timer-based watering for comparison
      setTimerBasedWatering(prev => prev + (TIMER_BASED_WATERING_SECONDS_PER_DAY / (24 * 60 * 60)) * WATER_USAGE_L_PER_SECOND);

    }, 1000);

    return () => clearInterval(interval);
  }, [isPumpOn]);
  
  // Effect for reporting
  useEffect(() => {
    // Track water consumption when pump is on
    if (isPumpOn) {
      const consumptionInterval = setInterval(() => {
        setTotalWaterConsumed(prev => prev + WATER_USAGE_L_PER_SECOND);
      }, 1000);
      return () => clearInterval(consumptionInterval);
    }
  }, [isPumpOn]);

  useEffect(() => {
    // Track number of times the system runs
    if (isPumpOn && !wasPumpOn.current) {
      setSystemRuns(prev => prev + 1);
    }
    wasPumpOn.current = isPumpOn;
  }, [isPumpOn]);

  const estimatedWaterSaved = Math.max(0, timerBasedWatering - totalWaterConsumed);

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
        <div className="grid gap-4">
            <Reports 
                totalWaterConsumed={totalWaterConsumed}
                estimatedWaterSaved={estimatedWaterSaved}
                systemRuns={systemRuns}
            />
        </div>
      </main>
    </div>
  );
}
