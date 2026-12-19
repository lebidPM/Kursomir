import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { getHealthReport } from "@/lib/health";

export const metadata: Metadata = {
  title: "Стан системи · Курсомір",
  robots: { index: false, follow: false },
};

export default function HealthPage() {
  return (
    <main className="mx-auto w-full max-w-xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Стан системи</h1>
      <Suspense fallback={<p>Перевіряю…</p>}>
        <HealthStatus />
      </Suspense>
    </main>
  );
}

async function HealthStatus() {
  // Run a fresh check on every request (Cache Components: no prerender).
  await connection();
  const report = await getHealthReport();

  let dbStatus: string;
  if (!report.configured) {
    dbStatus = `❌ ${report.db.error ?? "Конфігурацію не задано"}`;
  } else if (report.db.ok) {
    dbStatus = `✅ доступна · ${report.db.latencyMs} мс`;
  } else {
    dbStatus = `❌ недоступна · ${report.db.error ?? "невідома помилка"}`;
  }

  return (
    <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2">
      <dt className="font-medium">Середовище</dt>
      <dd data-testid="environment">{report.environment}</dd>

      <dt className="font-medium">Регіон функції</dt>
      <dd data-testid="region">{report.region ?? "—"}</dd>

      <dt className="font-medium">Проєкт БД</dt>
      <dd data-testid="project-ref">
        {report.projectRef ?? "конфігурацію не задано"}
      </dd>

      <dt className="font-medium">Стан БД</dt>
      <dd data-testid="db-status">{dbStatus}</dd>
    </dl>
  );
}
