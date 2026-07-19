import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PostForm } from "@/components/PostForm";
import { updatePost, deletePost } from "@/app/actions/posts";

export const metadata = { title: "Edit post" };

export default async function EditPostPage({ params }: { params: { slug: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect(`/signin?callbackUrl=/posts/${params.slug}/edit`);

  const [post, categories] = await Promise.all([
    prisma.post.findUnique({ where: { slug: params.slug } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!post) notFound();
  if (post.authorId !== session.user.id) redirect(`/posts/${post.slug}`);

  const boundUpdate = updatePost.bind(null, post.id);
  const boundDelete = deletePost.bind(null, post.id);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Edit post</h1>
        <form action={boundDelete}>
          <button
            type="submit"
            className="rounded-full border border-red-300 px-4 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            Delete post
          </button>
        </form>
      </div>
      <PostForm
        categories={categories}
        action={boundUpdate}
        submitLabel="Save changes"
        initial={{
          title: post.title,
          body: post.body,
          categoryId: post.categoryId,
          coverImageUrl: post.coverImageUrl,
          type: post.type,
        }}
      />
    </div>
  );
}
