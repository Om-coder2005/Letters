import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { LetterUnavailable } from "@/components/experience/LetterUnavailable";
import { RecipientExperience } from "@/components/experience/RecipientExperience";
import { SAMPLE_LETTER } from "@/data/sampleLetters";
import { isServiceRoleConfigured } from "@/lib/env";
import { loadRecipientLetterByToken } from "@/services/letter-service";

export const metadata: Metadata = {
  title: "A Personal Letter · PivotNPress",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

async function RecipientLetterLoader({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  await connection();
  const { token } = await params;

  // Preserve Phase 1 interactive prototype at /l/demo
  if (token === "demo") {
    return <RecipientExperience letter={SAMPLE_LETTER} />;
  }

  if (!isServiceRoleConfigured()) {
    return <LetterUnavailable />;
  }

  const letter = await loadRecipientLetterByToken(token);
  if (!letter) {
    return <LetterUnavailable />;
  }

  return <RecipientExperience letter={letter} />;
}

function LetterLoadingFallback() {
  return (
    <main className="min-h-dvh w-full desk-surface flex items-center justify-center px-4">
      <div className="paper-grain fixed inset-0 pointer-events-none" />
      <p className="relative z-10 font-serif italic text-sm text-[var(--ink-muted)]">
        Preparing your correspondence…
      </p>
    </main>
  );
}

export default function RecipientLetterPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense fallback={<LetterLoadingFallback />}>
      <RecipientLetterLoader params={params} />
    </Suspense>
  );
}
