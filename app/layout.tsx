import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Курсомір",
  description: "Порівняння курсів валют банків і обмінників України",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uk" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
