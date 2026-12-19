import type { Metadata } from "next";
import Link from "next/link";

const REPOSITORY_URL = "https://github.com/lebidPM/Kursomir";

export const metadata: Metadata = {
  title: "Про проєкт · Курсомір",
  description:
    "Що таке Курсомір, звідки беруться курси валют і як ними користуватися",
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-xl p-6 leading-relaxed">
      <h1 className="mb-6 text-3xl font-bold">Про Курсомір</h1>

      <section className="mb-6">
        <h2 className="mb-2 text-xl font-semibold">Що це</h2>
        <p>
          Курсомір допомагає порівняти курси купівлі й продажу валют (USD, EUR,
          PLN) у банках і обмінниках. Пілотне місто — Київ.
        </p>
      </section>

      <section className="mb-6">
        <h2 className="mb-2 text-xl font-semibold">Звідки дані</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Банки — відкриті API НБУ, monobank і ПриватБанку, оновлення
            щогодини.
          </li>
          <li>Обмінники — їхні власні сайти, оновлення раз на день.</li>
          <li>Сайти-агрегатори курсів ми не використовуємо.</li>
        </ul>
      </section>

      <section className="mb-6">
        <h2 className="mb-2 text-xl font-semibold">Застереження</h2>
        <p>
          Курси довідкові. Актуальний курс уточнюйте в банку чи обміннику. Час
          останнього оновлення показується біля кожного курсу.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="mb-2 text-xl font-semibold">Про проєкт</h2>
        <p>
          Це пет-проєкт PM (Product Manager). Код пишуть ШІ-агенти під
          керуванням PM. Вихідний код відкритий на{" "}
          <a
            href={REPOSITORY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="break-words underline underline-offset-4"
          >
            GitHub
          </a>
          .
        </p>
      </section>

      <Link href="/" className="underline underline-offset-4">
        ← На головну
      </Link>
    </main>
  );
}
