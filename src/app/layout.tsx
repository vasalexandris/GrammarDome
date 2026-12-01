import type { Metadata } from "next";
import { EB_Garamond, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const ebGaramond = EB_Garamond({
  variable: "--font-serif",
  subsets: ["latin", "greek"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin", "greek"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin", "greek"],
});

export const metadata: Metadata = {
  title: "GrammarDome — Ο Θόλος της Γραμματικής & Εννοιολογικός Χάρτης Γλωσσών",
  description:
    "Διαδραστικό σύστημα γλωσσομάθειας, υπολογιστικής γλωσσολογίας και διαγλωσσικής έρευνας. Ξεδιπλώστε τον πλήρη εννοιολογικό χώρο κάθε λέξης.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="el"
      className={`${ebGaramond.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF8F5] text-[#18181B] font-sans selection:bg-[#0F766E]/15 selection:text-[#0F766E]">
        {children}
      </body>
    </html>
  );
}
