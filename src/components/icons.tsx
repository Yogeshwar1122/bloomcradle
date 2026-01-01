import type { SVGProps } from 'react';

export function LogoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2a5 5 0 0 0-5 5c0 2.76 2.24 5 5 5s5-2.24 5-5c0-2.76-2.24-5-5-5z" />
      <path d="M12 12c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5z" />
      <path d="M2 12a5 5 0 0 0 5 5c2.76 0 5-2.24 5-5S9.76 7 7 7a5 5 0 0 0-5 5z" />
      <path d="M22 12a5 5 0 0 0-5-5c-2.76 0-5 2.24-5 5s2.24 5 5 5a5 5 0 0 0 5-5z" />
    </svg>
  );
}

export function BabyBottleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M13.5 2.5a.5.5 0 0 1 .5.5v2.33a1 1 0 0 0 1 1h.33a1 1 0 0 0 1-1V3a.5.5 0 0 1 .5-.5" />
      <path d="M15 6.33c.9.22 1.5.99 1.5 1.92V19a2 2 0 0 1-2 2H9.5a2 2 0 0 1-2-2V8.25c0-.93.6-1.7 1.5-1.92" />
      <path d="M9.5 6.5v-3" />
      <path d="M12 12h.01" />
      <path d="M14.5 15h.01" />
      <path d="M9.5 15h.01" />
    </svg>
  );
}
export function DiaperIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s2-9 10-9 10 9 10 9-2 9-10 9-10-9-10-9Z" />
      <path d="m10.5 15.5 3-3" />
      <path d="m13.5 15.5-3-3" />
    </svg>
  );
}
