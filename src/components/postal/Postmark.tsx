"use client";

interface PostmarkProps {
  location: string;
  date: string;
  className?: string;
}

export function Postmark({ location, date, className = "" }: PostmarkProps) {
  return (
    <div
      aria-hidden="true"
      className={`inline-flex items-center gap-1 select-none text-[var(--postal-blue)]/65 pointer-events-none ${className}`}
    >
      {/* Circular cancellation ring */}
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border border-dashed border-[var(--postal-blue)]/60 flex flex-col items-center justify-center text-center p-1 -rotate-12">
        <span className="text-[6px] sm:text-[6.5px] tracking-[0.14em] uppercase leading-tight font-semibold">
          {location}
        </span>
        <span className="w-7 h-px bg-[var(--postal-blue)]/40 my-0.5" />
        <span className="text-[6.5px] sm:text-[7px] tracking-[0.12em] uppercase font-medium">
          {date}
        </span>
      </div>

      {/* Wavy postal cancellation lines */}
      <svg
        viewBox="0 0 36 24"
        className="w-7 h-5 sm:w-9 sm:h-6 -ml-3 opacity-70"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <path d="M2 5 Q 9 2, 16 5 T 30 5" />
        <path d="M2 10 Q 9 7, 16 10 T 30 10" />
        <path d="M2 15 Q 9 12, 16 15 T 30 15" />
        <path d="M2 20 Q 9 17, 16 20 T 30 20" />
      </svg>
    </div>
  );
}
