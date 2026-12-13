import { PostalStamp } from "@/components/postal/PostalStamp";

export function LetterUnavailable() {
  return (
    <main className="relative min-h-dvh w-full desk-surface flex flex-col items-center justify-center px-4 py-12">
      <div className="paper-grain fixed inset-0 pointer-events-none" />

      <article className="relative z-10 w-full max-w-[440px] rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] paper-shadow p-7 sm:p-9 text-center">
        <div
          aria-hidden="true"
          className="absolute inset-2.5 border border-[var(--hairline)]/65 pointer-events-none rounded-[2px]"
        />

        <div className="relative z-10 flex flex-col items-center space-y-4">
          <PostalStamp yearLabel="YR 01" />

          <p className="text-[10px] tracking-[0.2em] uppercase text-[var(--postal-blue)] font-semibold pt-2">
            PivotNPress Correspondence
          </p>

          <h1 className="font-serif text-2xl text-[var(--ink-charcoal)] font-medium">
            This letter is unavailable
          </h1>

          <p className="font-serif text-[15px] leading-relaxed text-[var(--ink-muted)] max-w-xs">
            The correspondence link you followed is either invalid, expired, or
            has been sealed by the sender.
          </p>

          <p className="font-hand text-lg text-[var(--postal-blue)] pt-1">
            — The PivotNPress Desk
          </p>
        </div>
      </article>
    </main>
  );
}
