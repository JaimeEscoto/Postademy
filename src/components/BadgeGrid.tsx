import Link from "next/link";

type BadgeItem = {
  id: string;
  score: number;
  earnedAt: Date;
  post: { title: string; category: { name: string } };
};

export function BadgeGrid({ badges }: { badges: BadgeItem[] }) {
  if (badges.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
        No badges earned yet.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {badges.map((b) => (
        <Link
          key={b.id}
          href={`/badges/${b.id}`}
          className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-center transition hover:shadow-md"
        >
          <span className="text-3xl">🏅</span>
          <p className="text-sm font-semibold leading-tight text-slate-800">{b.post.title}</p>
          <p className="text-xs text-slate-500">{b.post.category.name}</p>
          <p className="text-xs text-slate-400">{new Date(b.earnedAt).toLocaleDateString()}</p>
        </Link>
      ))}
    </div>
  );
}
