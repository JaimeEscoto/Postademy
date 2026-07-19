import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PostForm } from "@/components/PostForm";
import { createPost } from "@/app/actions/posts";

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/signin?callbackUrl=/posts/new");

  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">Write a new post</h1>
      <PostForm categories={categories} action={createPost} submitLabel="Publish post" />
    </div>
  );
}
