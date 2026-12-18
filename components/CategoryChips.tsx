import Link from "next/link";
import { usedCategories, type Article } from "@/lib/articles";

// Navegación por categorías editoriales. `active` es el slug de la
// categoría actual, o null en el índice general (/articulos).
export default function CategoryChips({ active, articles }: { active: string | null; articles?: Article[] }) {
  const chip = (isActive: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? "border-[#f0d98c] bg-[#f0d98c] text-stone-900"
        : "border-stone-600 text-stone-200 hover:border-[#f0d98c] hover:text-[#f0d98c]"
    }`;
  return (
    <nav aria-label="Categorías de artículos">
      <ul className="flex flex-wrap gap-2">
        <li>
          <Link href="/articulos" className={chip(active === null)} aria-current={active === null ? "page" : undefined}>
            Todas
          </Link>
        </li>
        {usedCategories(articles).map((c) => (
          <li key={c.slug}>
            <Link
              href={`/articulos/categoria/${c.slug}`}
              className={chip(active === c.slug)}
              aria-current={active === c.slug ? "page" : undefined}
            >
              {c.label} <span className="ml-1.5 opacity-70">({c.count})</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
