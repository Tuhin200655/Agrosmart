"use client";

import { useState, useEffect, useRef } from 'react';
import { Thermometer, Droplets, CloudDrizzle } from 'lucide-react';
import { DashboardHeader } from '@/components/dashboard/header';
import { StatsCard } from '@/components/dashboard/stats-card';
import { WaterTankLevel } from '@/components/dashboard/water-tank-level';
import { PumpControls } from '@/components/dashboard/pump-controls';
import { RainPrediction } from '@/components/dashboard/rain-prediction';
import { Reports } from '@/components/dashboard/reports';
import { getRainPrediction } from './actions';
import type { RainfallPredictionOutput } from '@/ai/flows/rainfall-prediction';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Scheduler } from '@/components/dashboard/scheduler';
import { GovtSchemes } from '@/components/dashboard/govt-schemes';
import { SolarPowerStatus } from '@/components/dashboard/solar-power-status';

const WATER_TANK_CAPACITY_L = 20000;
const WATER_USAGE_L_PER_SECOND = 25;
const MOISTURE_THRESHOLD_LOW = 40;
const MOISTURE_THRESHOLD_HIGH = 50;
const RAIN_PROBABILITY_THRESHOLD = 50;

// Assume a timer-based system waters for 5 minutes (300 seconds) every day.
const TIMER_BASED_WATERING_SECONDS_PER_DAY = 300;

export default function DashboardPage() {
  const [waterLevel, setWaterLevel] = useState(75);
  const [soilMoisture, setSoilMoisture] = useState(45);
  const [isPumpOn, setIsPumpOn] = useState(false);
  const [isScheduledWatering, setIsScheduledWatering] = useState(false);
  const [isFullyAuto, setIsFullyAuto] = useState(true);
  const [waterAmount, setWaterAmount] = useState(50);
  const [rainPrediction, setRainPrediction] = useState<RainfallPredictionOutput | null>(null);
  const [batteryLevel, setBatteryLevel] = useState(85);
  const [isCharging, setIsCharging] = useState(true);
  
  // Reporting state
  const [totalWaterConsumed, setTotalWaterConsumed] = useState(0);
  const [systemRuns, setSystemRuns] = useState(0);
  const [timerBasedWatering, setTimerBasedWatering] = useState(0);
  
  const wasPumpOn = useRef(false);
  const { toast } = useToast();
  const wateringSkippedNotified = useRef(false);

  // Using a more explicit name for the "raining" state
  const isRainingToday = (rainPrediction?.weeklyForecast[0]?.rainProbability ?? 0) > RAIN_PROBABILITY_THRESHOLD;
  const isRainingTomorrow = (rainPrediction?.weeklyForecast[1]?.rainProbability ?? 0) > RAIN_PROBABILITY_THRESHOLD;

  // Effect to fetch rain prediction periodically
  useEffect(() => {
    const fetchPrediction = async () => {
      // Using 'London' for demo purposes as the mock returns high probability
      const result = await getRainPrediction({ location: 'London' });
      if (result.data) {
        setRainPrediction(result.data);
      }
    };
    fetchPrediction();
    const interval = setInterval(fetchPrediction, 60000 * 5); // Refresh every 5 minutes
    return () => clearInterval(interval);
  }, []);

  // Effect for fully automatic mode based on soil moisture and rain prediction
  useEffect(() => {
    if (isFullyAuto && !isScheduledWatering) {
      if (isRainingToday) {
        if (isPumpOn) setIsPumpOn(false); // Stop pump if it's raining now
        if (!wateringSkippedNotified.current) {
            toast({
                title: "Watering Paused",
                description: `It's currently raining, so automatic watering is paused.`,
            });
            wateringSkippedNotified.current = true;
        }
        return; // Don't start watering if it's raining
      }

      if (isRainingTomorrow) {
        if (isPumpOn) setIsPumpOn(false); // Stop pump if rain is expected tomorrow
        if (!wateringSkippedNotified.current) {
            toast({
                title: "Watering Skipped",
                description: `High chance of rain tomorrow (${rainPrediction?.weeklyForecast[1]?.rainProbability}%), so watering is skipped today.`,
            });
            wateringSkippedNotified.current = true;
        }
        return; // Skip watering if rain is expected tomorrow
      }

      // If no rain, reset notification flag
      wateringSkippedNotified.current = false;
      
      if (soilMoisture < MOISTURE_THRESHOLD_LOW && !isPumpOn) {
        setIsPumpOn(true);
      } else if (soilMoisture >= MOISTURE_THRESHOLD_HIGH && isPumpOn) {
        setIsPumpOn(false);
      }
    }
  }, [soilMoisture, isFullyAuto, isPumpOn, isScheduledWatering, isRainingToday, isRainingTomorrow, rainPrediction, toast]);
  
  // Effect for scheduled watering (delivering a set amount)
  useEffect(() => {
    if (!isScheduledWatering || waterAmount <= 0) return;

    if (isRainingToday || isRainingTomorrow) {
      toast({
          title: "Scheduled Watering Canceled",
          description: `High chance of rain today or tomorrow, so the scheduled watering was canceled.`
      });
      setIsScheduledWatering(false);
      setIsPumpOn(false);
      return;
    }

    let waterDelivered = 0;
    const interval = setInterval(() => {
      waterDelivered += WATER_USAGE_L_PER_SECOND;
      if (waterDelivered >= waterAmount) {
        setIsScheduledWatering(false);
        setIsPumpOn(false);
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isScheduledWatering, waterAmount, isRainingToday, isRainingTomorrow, toast]);

  // Main simulation loop for water level, soil moisture, and battery
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate water tank level changes
      setWaterLevel(prev => {
        let change = 0;
        if (isPumpOn) {
          const levelChange = (WATER_USAGE_L_PER_SECOND / WATER_TANK_CAPACITY_L) * 100;
          change = -levelChange;
        } else if (isRainingToday) {
          // Simulate faster rainwater harvesting during rain
          change = 0.15;
        } else {
           // Slower ambient rainwater harvesting
          change = 0.01;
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
        } else if (isRainingToday) {
          // Soil gets wetter when it's raining
          change = 0.08;
        }
        else {
          // Soil dries out slowly
          change = -0.02;
        }
        const newMoisture = Math.max(20, Math.min(95, prev + change));
        return parseFloat(newMoisture.toFixed(1));
      });
      
      // Simulate battery level changes
      setBatteryLevel(prev => {
        let change = 0;
        if (isCharging) {
          change = 0.05; // Charging rate
        }
        if (isPumpOn) {
          change -= 0.1; // Discharging rate when pump is on
        }
        const newLevel = Math.max(0, Math.min(100, prev + change));
        if (newLevel === 0) {
          setIsPumpOn(false); // Turn off pump if battery is dead
        }
        return parseFloat(newLevel.toFixed(2));
      });

      // Simulate day/night cycle for charging
      const hour = new Date().getHours();
      setIsCharging(hour >= 6 && hour < 18 && !isRainingToday);

      // Simulate timer-based watering for comparison
      setTimerBasedWatering(prev => prev + (TIMER_BASED_WATERING_SECONDS_PER_DAY / (24 * 60 * 60)) * WATER_USAGE_L_PER_SECOND);

    }, 1000);

    return () => clearInterval(interval);
  }, [isPumpOn, isRainingToday, isCharging]);
  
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
        {isRainingToday && (
            <Alert className="bg-sky-500/20 border-sky-500/50 text-sky-200">
                <CloudDrizzle className="h-4 w-4 text-sky-300" />
                <AlertTitle>It's Raining!</AlertTitle>
                <AlertDescription>
                    The irrigation system is paused to conserve water. Rainwater harvesting is active.
                </AlertDescription>
            </Alert>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard 
            title="Soil Moisture"
            value={soilMoisture.toString()}
            unit="%"
            icon={<Droplets className="h-5 w-5" />}
            description="Auto-waters below 40%"
            status="online"
          />
          <StatsCard 
            title="Farmland Temperature"
            value="24"
            unit="°C"
            icon={<Thermometer className="h-5 w-5" />}
            description="Last updated just now"
            status="online"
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
              isWateringSkipped={isRainingToday || isRainingTomorrow || batteryLevel < 20}
            />
            <RainPrediction />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
            <Reports 
                totalWaterConsumed={totalWaterConsumed}
                estimatedWaterSaved={estimatedWaterSaved}
                systemRuns={systemRuns}
            />
            <Scheduler />
            <SolarPowerStatus 
              batteryLevel={batteryLevel}
              isCharging={isCharging}
              isPumpOn={isPumpOn}
            />
        </div>
         <div className="grid gap-4 lg:grid-cols-1">
            <GovtSchemes />
        </div>
      </main>
    </div>
  );
}
