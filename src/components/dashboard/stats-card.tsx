import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string;
  unit: string;
  icon: ReactNode;
  description: string;
  status?: "online" | "offline";
}

export function StatsCard({ title, value, unit, icon, description, status = "online" }: StatsCardProps) {
  
  const getValueColor = () => {
    if (title !== "Soil Moisture") return "";
    const numericValue = parseFloat(value);
    if (numericValue < 40) return "text-yellow-500";
    if (numericValue > 60) return "text-blue-400";
    return "text-primary";
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-2">
            <span
              className={cn("h-2 w-2 rounded-full", {
                "bg-green-500": status === "online",
                "bg-red-500": status === "offline",
              })}
            ></span>
            <CardTitle className="text-sm font-medium font-body">{title}</CardTitle>
        </div>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className={`text-4xl font-bold font-headline transition-colors duration-500 ${getValueColor()}`}>
          {value}<span className="text-2xl font-medium text-muted-foreground">{unit}</span>
        </div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
