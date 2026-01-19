import { Banknote, LucideProps } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className, ...props }: LucideProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <Banknote className={cn("text-primary", className)} {...props} />
      <span className="font-bold tracking-tight text-primary text-lg">Smart Expense Splitter</span>
    </div>
  );
}
