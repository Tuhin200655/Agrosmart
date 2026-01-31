import { BadgeDollarSign } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <BadgeDollarSign className="h-8 w-8 text-primary" />
      <span className="font-headline text-xl font-bold tracking-tight text-primary">
        SmartSplit
      </span>
    </div>
  );
}
