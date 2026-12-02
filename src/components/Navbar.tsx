import Link from "next/link";
import { Compass } from "lucide-react";

interface NavbarProps {
  active?: "home" | "dome" | "atlas" | "patterns" | "matrix";
}

export function Navbar({ active = "home" }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E0D8] bg-[#FAF8F5]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          id="nav-logo"
          className="group flex items-center gap-3 text-[#18181B]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D6D0C6] bg-white text-[#0F766E] transition-colors group-hover:border-[#0F766E]">
            <Compass className="h-4 w-4" />
          </span>
          <div className="flex flex-col">
            <span className="font-serif text-xl font-semibold tracking-tight leading-none">
              GrammarDome
            </span>
            <span className="mt-0.5 text-[11px] font-mono uppercase tracking-widest text-[#71717A]">
              Ελληνική Γραμματική · v0.1
            </span>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-5 text-sm">
          <Link
            href="/"
            id="nav-home"
            className={`transition-colors ${
              active === "home"
                ? "font-medium text-[#18181B]"
                : "text-[#52525B] hover:text-[#18181B]"
            }`}
          >
            Το Concept
          </Link>
          <Link
            href="/atlas"
            id="nav-atlas"
            className={`transition-colors ${
              active === "atlas"
                ? "font-medium text-[#0F766E]"
                : "text-[#52525B] hover:text-[#18181B]"
            }`}
          >
            Άτλας Αξόνων
          </Link>
          <Link
            href="/patterns"
            id="nav-patterns"
            className={`transition-colors ${
              active === "patterns"
                ? "font-medium text-[#0F766E]"
                : "text-[#52525B] hover:text-[#18181B]"
            }`}
          >
            Μοτίβα &amp; Αποκρυπτογράφηση
          </Link>
          <Link
            href="/matrix"
            id="nav-matrix"
            className={`transition-colors ${
              active === "matrix"
                ? "font-medium text-[#0F766E]"
                : "text-[#52525B] hover:text-[#18181B]"
            }`}
          >
            Πίνακας 4D
          </Link>
          <Link
            href="/dome"
            id="nav-dome"
            className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
              active === "dome"
                ? "bg-[#0F766E] text-white"
                : "border border-[#D6D0C6] bg-white text-[#18181B] hover:border-[#0F766E] hover:text-[#0F766E]"
            }`}
          >
            Άνοιγμα Θόλου
          </Link>
        </nav>
      </div>
    </header>
  );
}
