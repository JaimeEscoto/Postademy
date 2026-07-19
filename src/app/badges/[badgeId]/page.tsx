import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ShareButtons } from "@/components/ShareButtons";

async function getBadge(badgeId: string) {
  return prisma.badge.findUnique({
    where: { id: badgeId },
    include: {
      user: { select: { name: true, username: true, image: true } },
      post: { select: { title: true, slug: true, category: { select: { name: true } } } },
    },
  });
}

export async function generateMetadata({ params }: { params: { badgeId: string } }) {
  const badge = await getBadge(params.badgeId);
  if (!badge) return { title: "Badge not found" };

  const title = `${badge.user.name ?? badge.user.username} earned the "${badge.post.title}" badge`;
  const description = `${badge.post.category.name} · Scored ${badge.score}% on Postademy`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function BadgePage({ params }: { params: { badgeId: string } }) {
  const badge = await getBadge(params.badgeId);
  if (!badge) notFound();

  const badgeUrl = `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/badges/${badge.id}`;

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-6 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
      <span className="text-6xl">🏅</span>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{badge.post.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{badge.post.category.name}</p>
      </div>

      <Link
        href={`/u/${badge.user.username}`}
        className="flex items-center gap-2 rounded-full bg-slate-50 px-4 py-2"
      >
        {badge.user.image && (
          <Image src={badge.user.image} alt="" width={32} height={32} className="rounded-full" />
        )}
        <span className="text-sm font-medium text-slate-800">
          {badge.user.name ?? badge.user.username}
        </span>
      </Link>

      <div className="flex gap-6 text-sm text-slate-600">
        <div>
          <p className="font-semibold text-slate-900">{badge.score}%</p>
          <p>Score</p>
        </div>
        <div>
          <p className="font-semibold text-slate-900">{new Date(badge.earnedAt).toLocaleDateString()}</p>
          <p>Earned</p>
        </div>
      </div>

      <Link href={`/posts/${badge.post.slug}`} className="text-sm font-medium text-brand-700 hover:underline">
        View the original post →
      </Link>

      <ShareButtons url={badgeUrl} text={`I earned the "${badge.post.title}" badge on Postademy!`} />
    </div>
  );
}
