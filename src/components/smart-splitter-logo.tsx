import type { SVGProps } from 'react';

export function SmartSplitterLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M16.29,10.29,12,6,7.71,10.29a4,4,0,1,0,5.66,5.66L12,17.25l-1.37-1.37"
        fill="hsl(var(--primary))"
      />
      <path
        d="M12,2A10,10,0,1,0,22,12,10,10,0,0,0,12,2Zm4.29,13.95a4,4,0,0,1-5.66,0L12,14.75l1.37-1.37a4,4,0,1,1,5.66,5.66L12,17.25l-1.37-1.37"
        fill="hsl(var(--accent))"
      />
      <path
        d="M17.66,10.63a4,4,0,0,0-5.66,0L12,10.75l-.09,5.18,3.75-3.75a4,4,0,0,0-2.29-6.68Z"
        fill="hsl(var(--primary))"
        opacity="0.5"
      />
    </svg>
  );
}
