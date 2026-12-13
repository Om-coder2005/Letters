export function LetterUnavailable() {
  return (
    <main className="relative min-h-dvh w-full desk-surface flex flex-col items-center justify-center px-4 py-12">
      <div className="paper-grain fixed inset-0 pointer-events-none" />

      <article className="relative z-10 w-full max-w-[420px] rounded-[6px] bg-[var(--paper-ivory)] border border-[var(--hairline)] paper-shadow p-7 sm:p-9 text-center space-y-4">
        <p className="text-[11px] tracking-[0.18em] uppercase text-[var(--postal-blue)] font-semibold">
          PivotNPress · Year One
        </p>

        <h1 className="font-serif text-2xl text-[var(--ink-charcoal)] font-medium">
          This note isn’t available
        </h1>

        <p className="font-serif text-[15px] leading-relaxed text-[var(--ink-muted)] max-w-xs mx-auto">
          The private link you opened is either invalid, expired, or has been
          turned off.
        </p>

        <p className="font-hand text-lg text-[var(--postal-blue)] pt-1">
          — PivotNPress
        </p>
      </article>
    </main>
  );
}
