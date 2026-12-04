import React from "react";
import { cn } from "@/lib/utils";

interface StudySyncLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const LOGO_SIZES = {
  sm: "w-6 h-6",
  md: "w-8 h-8",
  lg: "w-10 h-10",
  xl: "w-12 h-12",
} as const;

/**
 * Geometric brand mark for StudySync — synchronized modular study cards
 * in StudySync's primary indigo palette.
 */
export const StudySyncLogo: React.FC<StudySyncLogoProps> = ({
  size = "md",
  className,
}) => {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="StudySync"
      className={cn(LOGO_SIZES[size], "shrink-0 shadow-sm rounded-lg", className)}
    >
      <rect width="32" height="32" rx="8" fill="#4F46E5" />
      <rect x="6" y="6.5" width="12" height="8.5" rx="2.2" fill="#FFFFFF" />
      <rect x="20" y="6.5" width="6" height="8.5" rx="2.2" fill="#C7D2FE" />
      <rect x="6" y="17" width="6" height="8.5" rx="2.2" fill="#C7D2FE" />
      <rect x="14" y="17" width="12" height="8.5" rx="2.2" fill="#FFFFFF" />
    </svg>
  );
};

interface SyncNodeIconProps {
  className?: string;
}

/**
 * Custom geometric sync-node icon replacing generic AI sparkles.
 * Matches Lucide's 24x24 stroke grid.
 */
export const SyncNodeIcon: React.FC<SyncNodeIconProps> = ({ className }) => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("w-4 h-4", className)}
    >
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
      <path d="M10 6.5h4.5a3 3 0 0 1 3 3V14" />
      <path d="M14 17.5H9.5a3 3 0 0 1-3-3V10" />
    </svg>
  );
};

interface LevelProgressRingProps {
  progress: number;
  level: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/**
 * Minimalist radial XP progress ring displaying the current level inside a
 * clean telemetry arc.
 */
export const LevelProgressRing: React.FC<LevelProgressRingProps> = ({
  progress,
  level,
  size = 36,
  strokeWidth = 3,
  className,
}) => {
  const clamped = Math.min(100, Math.max(0, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={cn("relative inline-flex items-center justify-center shrink-0", className)}
      style={{ width: size, height: size }}
      aria-label={`Nível ${level} (${Math.round(clamped)}%)`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-neutral-200 dark:text-neutral-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="text-indigo-600 dark:text-indigo-400 transition-all duration-500"
        />
      </svg>
      <span
        className={cn(
          "absolute font-bold tabular-nums text-foreground leading-none",
          size >= 56 ? "text-lg" : "text-[11px]"
        )}
      >
        {level}
      </span>
    </div>
  );
};
