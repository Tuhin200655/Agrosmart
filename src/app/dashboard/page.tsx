import { Thermometer, Droplets } from 'lucide-react';
import { DashboardHeader } from '@/components/dashboard/header';
import { StatsCard } from '@/components/dashboard/stats-card';
import { WaterTankLevel } from '@/components/dashboard/water-tank-level';
import { PumpControls } from '@/components/dashboard/pump-controls';
import { RainPrediction } from '@/components/dashboard/rain-prediction';

export default function DashboardPage() {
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
             <WaterTankLevel />
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
            <PumpControls />
            <RainPrediction />
        </div>
      </main>
    </div>
  );
}
