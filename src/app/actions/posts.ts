"use server";

import { z } from "zod";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateUniquePostSlug } from "@/lib/slug";

const postSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
  body: z.string().trim().min(20, "Body must be at least 20 characters"),
  categoryId: z.string().min(1, "Choose a category"),
  coverImageUrl: z.union([z.literal(""), z.string().url()]).optional(),
  type: z.enum(["lesson", "project"]),
});

export type PostFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

async function requireUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    throw new Error("You must be signed in.");
  }
  return session.user;
}

export async function createPost(
  _prevState: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const user = await requireUser().catch(() => null);
  if (!user) return { error: "You must be signed in to create a post." };

  const parsed = postSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    categoryId: formData.get("categoryId"),
    coverImageUrl: formData.get("coverImageUrl") ?? "",
    type: formData.get("type"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { error: "Please fix the errors below.", fieldErrors };
  }

  const { title, body, categoryId, coverImageUrl, type } = parsed.data;
  const slug = await generateUniquePostSlug(title);

  const post = await prisma.post.create({
    data: {
      title,
      body,
      slug,
      categoryId,
      coverImageUrl: coverImageUrl || null,
      type,
      authorId: user.id,
    },
  });

  revalidatePath("/");
  redirect(`/posts/${post.slug}`);
}

export async function updatePost(
  postId: string,
  _prevState: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const user = await requireUser().catch(() => null);
  if (!user) return { error: "You must be signed in." };

  const existing = await prisma.post.findUnique({ where: { id: postId } });
  if (!existing || existing.authorId !== user.id) {
    return { error: "You can only edit your own posts." };
  }

  const parsed = postSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    categoryId: formData.get("categoryId"),
    coverImageUrl: formData.get("coverImageUrl") ?? "",
    type: formData.get("type"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { error: "Please fix the errors below.", fieldErrors };
  }

  const { title, body, categoryId, coverImageUrl, type } = parsed.data;

  let slug = existing.slug;
  if (title !== existing.title) {
    slug = await generateUniquePostSlug(title);
  }

  const post = await prisma.post.update({
    where: { id: postId },
    data: { title, body, slug, categoryId, coverImageUrl: coverImageUrl || null, type },
  });

  revalidatePath("/");
  revalidatePath(`/posts/${existing.slug}`);
  redirect(`/posts/${post.slug}`);
}

export async function deletePost(postId: string) {
  const user = await requireUser();

  const existing = await prisma.post.findUnique({ where: { id: postId } });
  if (!existing || existing.authorId !== user.id) {
    throw new Error("You can only delete your own posts.");
  }

  await prisma.post.delete({ where: { id: postId } });
  revalidatePath("/");
  redirect("/");
}
