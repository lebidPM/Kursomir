import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-4xl font-bold">Курсомір</h1>
      <p className="text-lg">
        Порівняння курсів валют. Скоро тут з&apos;являться курси
      </p>
      <Link href="/about" className="underline underline-offset-4">
        Про проєкт
      </Link>
    </main>
  );
}
