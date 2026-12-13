import Link from "next/link";

export default function HomePage() {
  return (
    <main className="relative min-h-dvh w-full desk-surface flex flex-col items-center justify-center px-4 py-10 sm:px-6 sm:py-16">
      <div className="paper-grain fixed inset-0 pointer-events-none" />

      <article className="relative z-10 w-full max-w-[640px] rounded-[6px] bg-[var(--paper-ivory)] border border-[var(--hairline)] paper-shadow px-6 py-8 sm:px-11 sm:py-11 space-y-7">
        <header className="space-y-1.5 border-b border-[var(--hairline)] pb-5">
          <p className="text-[11px] tracking-[0.18em] uppercase text-[var(--postal-blue)] font-semibold">
            PivotNPress · First Anniversary
          </p>
          <p className="font-hand text-2xl text-[var(--terracotta)] leading-none">
            Year One · A Quick Thank You
          </p>
        </header>

        <section className="space-y-4">
          <h1 className="font-serif text-3xl sm:text-[40px] font-medium text-[var(--ink-charcoal)] tracking-tight leading-[1.15]">
            Personal Notes From Year One
          </h1>

          <p className="font-serif text-base sm:text-[18px] leading-[1.75] text-[var(--ink-charcoal)]/90">
            One year ago, PivotNPress started as a shared notebook and a love
            for thoughtful football writing. Before there was an audience, there
            were the friends, writers, and supporters who helped bring it to
            life.
          </p>

          <p className="font-serif text-base sm:text-[18px] leading-[1.75] text-[var(--ink-charcoal)]/85">
            To celebrate our first anniversary, we put together personal notes
            for the people who made Year One possible—each with its own private
            link and a keepsake you can share to your Instagram Story.
          </p>
        </section>

        <section className="pt-1 flex flex-col sm:flex-row sm:items-center gap-3">
          <Link
            href="/l/demo"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[4px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-sm font-medium transition-colors"
          >
            <span>See a Sample Note</span>
            <span aria-hidden="true">→</span>
          </Link>

          <Link
            href="/admin/login"
            className="inline-flex items-center justify-center px-5 py-3 rounded-[4px] border border-[var(--hairline)] bg-[var(--paper-cream)]/75 hover:border-[var(--postal-blue)]/40 text-sm font-medium text-[var(--ink-charcoal)] hover:text-[var(--postal-blue)] transition-colors"
          >
            Creator Sign In
          </Link>
        </section>

        <footer className="border-t border-[var(--hairline)]/80 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <p className="font-serif italic">
            Got a personal link? Open it directly to read your notes.
          </p>
          <span className="font-hand text-base text-[var(--postal-blue)]">
            — PivotNPress
          </span>
        </footer>
      </article>
    </main>
  );
}
