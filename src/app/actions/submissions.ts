"use server";

import { z } from "zod";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PROJECT_APPROVAL_POINTS } from "@/lib/constants";

export type SubmissionFormState = { error?: string; success?: boolean };

const urlSchema = z.string().trim().url("Enter a valid URL");

export async function submitProject(
  postId: string,
  _prevState: SubmissionFormState,
  formData: FormData,
): Promise<SubmissionFormState> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: "You must be signed in to submit." };

  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post || post.type !== "project") return { error: "This post does not accept submissions." };

  const parsed = urlSchema.safeParse(formData.get("url"));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid URL." };

  const existing = await prisma.projectSubmission.findFirst({
    where: { postId, userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  if (existing && existing.status === "approved") {
    return { error: "Your submission for this project was already approved." };
  }

  if (existing && existing.status === "pending") {
    await prisma.projectSubmission.update({
      where: { id: existing.id },
      data: { url: parsed.data },
    });
  } else {
    await prisma.projectSubmission.create({
      data: { postId, userId: session.user.id, url: parsed.data },
    });
  }

  revalidatePath(`/posts/${post.slug}`);
  return { success: true };
}

export async function reviewSubmission(submissionId: string, decision: "approved" | "rejected") {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("You must be signed in.");

  const submission = await prisma.projectSubmission.findUnique({
    where: { id: submissionId },
    include: { post: true },
  });
  if (!submission) throw new Error("Submission not found.");
  if (submission.post.authorId !== session.user.id) {
    throw new Error("Only the post author can review submissions.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.projectSubmission.update({
      where: { id: submissionId },
      data: { status: decision, reviewedAt: new Date() },
    });

    if (decision === "approved") {
      const existingBadge = await tx.badge.findUnique({
        where: { userId_postId: { userId: submission.userId, postId: submission.postId } },
      });

      if (!existingBadge) {
        await tx.badge.create({
          data: { userId: submission.userId, postId: submission.postId, score: 100 },
        });
        await tx.pointsLedger.create({
          data: {
            userId: submission.userId,
            categoryId: submission.post.categoryId,
            postId: submission.postId,
            points: PROJECT_APPROVAL_POINTS,
            reason: "project_approved",
          },
        });
      }
    }
  });

  revalidatePath(`/posts/${submission.post.slug}`);
}
