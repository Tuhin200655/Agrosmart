import { HandCoins } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LogoProps extends React.HTMLAttributes<HTMLDivElement> {
  iconOnly?: boolean;
}

export function Logo({ className, iconOnly = false, ...props }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)} {...props}>
      <HandCoins className="h-8 w-8 text-primary" />
      {!iconOnly && <span className="font-bold text-xl tracking-tight">Smart Expense Splitter</span>}
    </div>
  );
}
