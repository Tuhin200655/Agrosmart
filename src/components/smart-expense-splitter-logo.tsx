import { Wallet } from 'lucide-react';

export function SmartExpenseSplitterLogo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center rounded-full bg-primary/10 p-2 ${className}`}>
      <Wallet className="h-full w-full text-primary" />
    </div>
  );
}
