import Link from "next/link";

type Category = { id: string; name: string; slug: string };

export function CategoryFilter({
  categories,
  active,
}: {
  categories: Category[];
  active?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href="/"
        className={`rounded-full px-3 py-1 text-sm font-medium transition ${
          !active
            ? "bg-brand-600 text-white"
            : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
        }`}
      >
        All
      </Link>
      {categories.map((c) => (
        <Link
          key={c.id}
          href={`/?category=${c.slug}`}
          className={`rounded-full px-3 py-1 text-sm font-medium transition ${
            active === c.slug
              ? "bg-brand-600 text-white"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
          }`}
        >
          {c.name}
        </Link>
      ))}
    </div>
  );
}
