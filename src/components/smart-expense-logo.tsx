import { Wallet } from 'lucide-react';

export function SmartExpenseLogo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Wallet className="h-full w-full text-primary" />
    </div>
  );
}
