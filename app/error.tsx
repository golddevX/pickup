"use client";

import { t } from "@/lib/i18n";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl items-center px-4">
      <div className="surface w-full p-6 text-center">
        <h1 className="text-3xl font-black">{t("loading.errorTitle")}</h1>
        <p className="mt-3 text-sm text-muted">{error.message}</p>
        <button className="btn-primary mt-5" onClick={reset}>
          {t("loading.tryAgain")}
        </button>
      </div>
    </main>
  );
}
