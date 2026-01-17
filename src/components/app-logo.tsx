import { Wallet } from "lucide-react";

export function AppLogo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Wallet className="h-8 w-8 text-primary" />
      <span className="font-bold text-xl">SmartSplit</span>
    </div>
  );
}
