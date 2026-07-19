import { prisma } from "@/lib/prisma";
import { CategoryFilter } from "@/components/CategoryFilter";
import { PostCard } from "@/components/PostCard";

export default async function HomePage({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  const [categories, posts] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.post.findMany({
      where: searchParams.category ? { category: { slug: searchParams.category } } : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        author: { select: { name: true, username: true, image: true } },
        quiz: { select: { id: true } },
      },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Learn something. Prove it. Get badges.</h1>
        <p className="mt-1 text-slate-600">
          Read lessons, pass quizzes, and build your public portfolio of badges.
        </p>
      </div>

      <CategoryFilter categories={categories} active={searchParams.category} />

      {posts.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-slate-500">
          No posts yet in this category.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
