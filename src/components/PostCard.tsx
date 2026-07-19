import Link from "next/link";
import Image from "next/image";

type PostCardData = {
  slug: string;
  title: string;
  coverImageUrl: string | null;
  type: "lesson" | "project";
  createdAt: Date;
  category: { name: string };
  author: { name: string | null; username: string; image: string | null };
  quiz: { id: string } | null;
};

export function PostCard({ post }: { post: PostCardData }) {
  return (
    <Link
      href={`/posts/${post.slug}`}
      className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:shadow-md"
    >
      {post.coverImageUrl && (
        <div className="relative h-40 w-full bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.coverImageUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2 text-xs font-medium text-brand-700">
          <span className="rounded-full bg-brand-100 px-2 py-0.5">{post.category.name}</span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
            {post.type === "lesson" ? "Lesson" : "Project"}
          </span>
          {post.quiz && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-700">Quiz</span>
          )}
        </div>
        <h3 className="font-semibold text-slate-900">{post.title}</h3>
        <div className="mt-auto flex items-center gap-2 pt-2 text-xs text-slate-500">
          {post.author.image && (
            <Image
              src={post.author.image}
              alt=""
              width={20}
              height={20}
              className="rounded-full"
            />
          )}
          <span>{post.author.name ?? post.author.username}</span>
          <span>·</span>
          <span>{new Date(post.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
    </Link>
  );
}
