import React from 'react';

interface SparkBenchLogoProps {
  size?: number;
  className?: string;
}

export const SparkBenchLogo: React.FC<SparkBenchLogoProps> = ({ size = 36, className }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="var(--sb-primary)" />
      <path d="M10 13h14v4H14v13h-4V13Z" fill="var(--sb-on-primary)" opacity="0.95" />
      <path
        d="M24 10l-4 11h6l-4 10 9-13h-6l4-8h-5Z"
        fill="var(--sb-secondary)"
        stroke="var(--sb-on-primary)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
};
