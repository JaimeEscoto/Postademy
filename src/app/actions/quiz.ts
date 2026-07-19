"use server";

import { z } from "zod";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  MAX_OPTIONS,
  MAX_QUESTIONS,
  MIN_OPTIONS,
  MIN_QUESTIONS,
  QUIZ_PASS_POINTS,
  QUIZ_PASS_THRESHOLD,
} from "@/lib/constants";

const optionSchema = z.object({
  text: z.string().trim().min(1),
  isCorrect: z.boolean(),
});

const questionSchema = z.object({
  text: z.string().trim().min(1),
  options: z
    .array(optionSchema)
    .min(MIN_OPTIONS, `Each question needs at least ${MIN_OPTIONS} options`)
    .max(MAX_OPTIONS, `Each question can have at most ${MAX_OPTIONS} options`)
    .refine((opts) => opts.filter((o) => o.isCorrect).length === 1, {
      message: "Each question needs exactly one correct option",
    }),
});

const quizSchema = z
  .array(questionSchema)
  .min(MIN_QUESTIONS, `A quiz needs at least ${MIN_QUESTIONS} questions`)
  .max(MAX_QUESTIONS, `A quiz can have at most ${MAX_QUESTIONS} questions`);

export type QuizFormState = { error?: string };

export async function saveQuiz(
  postId: string,
  _prevState: QuizFormState,
  formData: FormData,
): Promise<QuizFormState> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: "You must be signed in." };

  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post || post.authorId !== session.user.id) {
    return { error: "You can only manage the quiz on your own post." };
  }
  if (post.type !== "lesson") {
    return { error: "Only lesson posts can have a quiz." };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("questions") ?? "[]"));
  } catch {
    return { error: "Malformed quiz data." };
  }

  const parsed = quizSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid quiz." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.quiz.deleteMany({ where: { postId } });
    await tx.quiz.create({
      data: {
        postId,
        questions: {
          create: parsed.data.map((q, order) => ({
            text: q.text,
            order,
            options: { create: q.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })) },
          })),
        },
      },
    });
  });

  revalidatePath(`/posts/${post.slug}`);
  redirect(`/posts/${post.slug}`);
}

export type AttemptResult = {
  score: number;
  passed: boolean;
  correctCount: number;
  totalQuestions: number;
  badgeAwarded: boolean;
};

export async function submitQuizAttempt(
  quizId: string,
  answers: Record<string, string>,
): Promise<AttemptResult> {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("You must be signed in to take the quiz.");

  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      post: true,
      questions: { include: { options: true }, orderBy: { order: "asc" } },
    },
  });
  if (!quiz) throw new Error("Quiz not found.");

  const totalQuestions = quiz.questions.length;
  let correctCount = 0;
  for (const question of quiz.questions) {
    const selectedOptionId = answers[question.id];
    const correctOption = question.options.find((o) => o.isCorrect);
    if (selectedOptionId && correctOption && selectedOptionId === correctOption.id) {
      correctCount += 1;
    }
  }

  const score = Math.round((correctCount / totalQuestions) * 100);
  const passed = score / 100 >= QUIZ_PASS_THRESHOLD;

  let badgeAwarded = false;

  await prisma.$transaction(async (tx) => {
    await tx.quizAttempt.create({
      data: {
        quizId,
        userId: session.user.id,
        answers,
        score,
        passed,
      },
    });

    if (passed) {
      const existingBadge = await tx.badge.findUnique({
        where: { userId_postId: { userId: session.user.id, postId: quiz.postId } },
      });

      if (!existingBadge) {
        await tx.badge.create({
          data: { userId: session.user.id, postId: quiz.postId, score },
        });
        await tx.pointsLedger.create({
          data: {
            userId: session.user.id,
            categoryId: quiz.post.categoryId,
            postId: quiz.postId,
            points: QUIZ_PASS_POINTS,
            reason: "quiz_pass",
          },
        });
        badgeAwarded = true;
      }
    }
  });

  revalidatePath(`/posts/${quiz.post.slug}`);
  revalidatePath(`/u/${session.user.username}`);

  return { score, passed, correctCount, totalQuestions, badgeAwarded };
}
