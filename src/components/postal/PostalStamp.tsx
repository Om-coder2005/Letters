"use client";

interface PostalStampProps {
  yearLabel?: string;
  className?: string;
}

export function PostalStamp({
  yearLabel = "YR 01",
  className = "",
}: PostalStampProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative inline-flex flex-col items-center justify-between w-14 h-[4.25rem] sm:w-16 sm:h-[4.75rem] bg-[var(--paper-ivory)] border border-[var(--postal-blue)]/35 p-1.5 select-none shadow-xs ${className}`}
      style={{
        backgroundImage:
          "radial-gradient(circle at 1px 1px, rgba(59,88,117,0.14) 1px, transparent 0)",
        backgroundSize: "6px 6px",
      }}
    >
      {/* Inner stamp frame */}
      <div className="w-full h-full border border-[var(--postal-blue)]/50 bg-[var(--paper-ivory)] flex flex-col items-center justify-between py-1 px-1">
        <span className="text-[5.5px] sm:text-[6.5px] tracking-[0.08em] uppercase font-semibold text-[var(--postal-blue)] whitespace-nowrap">
          PivotNPress
        </span>

        {/* Minimalist football + nib emblem */}
        <svg
          viewBox="0 0 32 32"
          className="w-5 h-5 sm:w-6 sm:h-6 text-[var(--terracotta)]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <circle cx="16" cy="16" r="10.5" />
          <polygon points="16,10.5 20.8,14 19,19.5 13,19.5 11.2,14" />
          <line x1="16" y1="5.5" x2="16" y2="10.5" />
          <line x1="26" y1="12.5" x2="20.8" y2="14" />
          <line x1="22.2" y1="24.5" x2="19" y2="19.5" />
          <line x1="9.8" y1="24.5" x2="13" y2="19.5" />
          <line x1="6" y1="12.5" x2="11.2" y2="14" />
        </svg>

        <span className="text-[7px] sm:text-[8px] tracking-[0.14em] uppercase font-medium text-[var(--postal-blue)]/80">
          {yearLabel}
        </span>
      </div>
    </div>
  );
}
