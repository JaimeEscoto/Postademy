import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BadgeGrid } from "@/components/BadgeGrid";

export async function generateMetadata({ params }: { params: { username: string } }) {
  const user = await prisma.user.findUnique({ where: { username: params.username } });
  return { title: user ? `${user.name ?? user.username}'s profile` : "User not found" };
}

export default async function ProfilePage({ params }: { params: { username: string } }) {
  const user = await prisma.user.findUnique({ where: { username: params.username } });
  if (!user) notFound();

  const [badges, pointsByCategory] = await Promise.all([
    prisma.badge.findMany({
      where: { userId: user.id },
      include: { post: { select: { title: true, category: { select: { name: true } } } } },
      orderBy: { earnedAt: "desc" },
    }),
    prisma.pointsLedger.groupBy({
      by: ["categoryId"],
      where: { userId: user.id },
      _sum: { points: true },
    }),
  ]);

  const categories = await prisma.category.findMany({
    where: { id: { in: pointsByCategory.map((p) => p.categoryId) } },
  });
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  const totalPoints = pointsByCategory.reduce((sum, p) => sum + (p._sum.points ?? 0), 0);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        {user.image && (
          <Image src={user.image} alt="" width={72} height={72} className="rounded-full" />
        )}
        <div>
          <h1 className="text-2xl font-bold">{user.name ?? user.username}</h1>
          <p className="text-sm text-slate-500">@{user.username}</p>
          <p className="mt-1 text-sm font-medium text-brand-700">{totalPoints} total points</p>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold">Points by category</h2>
        {pointsByCategory.length === 0 ? (
          <p className="text-sm text-slate-500">No points earned yet.</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {pointsByCategory.map((p) => {
              const category = categoryById.get(p.categoryId);
              if (!category) return null;
              return (
                <div
                  key={p.categoryId}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm"
                >
                  <span className="font-semibold text-slate-800">{category.name}</span>{" "}
                  <span className="text-brand-700">{p._sum.points} pts</span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">Badges</h2>
        <BadgeGrid badges={badges} />
      </section>
    </div>
  );
}
