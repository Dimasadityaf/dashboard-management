import type { ReactNode } from "react";

export interface RingValue {
  /** Persentase; di atas 100 digambar penuh. */
  value: number;
  radius: number;
  className: string;
}

interface RingsProps {
  size: number;
  strokeWidth: number;
  rings: RingValue[];
  trackClassName: string;
  label: string;
  children?: ReactNode;
}

/** Satu atau beberapa cincin progres dengan pusat yang sama. */
export function Rings({ size, strokeWidth, rings, trackClassName, label, children }: RingsProps) {
  const center = size / 2;

  return (
    <div
      role="img"
      aria-label={label}
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        fill="none"
        strokeWidth={strokeWidth}
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        {rings.map((ring) => {
          const length = 2 * Math.PI * ring.radius;
          const filled = length * (Math.min(100, Math.max(0, ring.value)) / 100);
          return (
            <g key={ring.radius}>
              <circle cx={center} cy={center} r={ring.radius} className={trackClassName} />
              {filled > 0 && (
                <circle
                  cx={center}
                  cy={center}
                  r={ring.radius}
                  strokeLinecap="round"
                  strokeDasharray={`${filled} ${length}`}
                  className={ring.className}
                />
              )}
            </g>
          );
        })}
      </svg>
      {children}
    </div>
  );
}
