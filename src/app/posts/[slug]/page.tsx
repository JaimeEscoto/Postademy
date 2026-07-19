import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import type { Prisma } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MarkdownContent } from "@/components/MarkdownContent";
import { QuizBuilder } from "@/components/QuizBuilder";
import { QuizTaker } from "@/components/QuizTaker";
import { ProjectSubmissionForm } from "@/components/ProjectSubmissionForm";
import { ProjectReviewPanel } from "@/components/ProjectReviewPanel";
import { saveQuiz } from "@/app/actions/quiz";
import { submitProject } from "@/app/actions/submissions";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const post = await prisma.post.findUnique({ where: { slug: params.slug } });
  return { title: post?.title ?? "Post not found" };
}

export default async function PostDetailPage({ params }: { params: { slug: string } }) {
  const session = await getServerSession(authOptions);

  const post = await prisma.post.findUnique({
    where: { slug: params.slug },
    include: {
      author: { select: { id: true, name: true, username: true, image: true } },
      category: true,
      quiz: {
        include: { questions: { include: { options: true }, orderBy: { order: "asc" } } },
      },
    },
  });

  if (!post) notFound();

  const isAuthor = session?.user?.id === post.authorId;

  const badge = session?.user
    ? await prisma.badge.findUnique({
        where: { userId_postId: { userId: session.user.id, postId: post.id } },
      })
    : null;

  const boundSaveQuiz = saveQuiz.bind(null, post.id);
  const boundSubmitProject = submitProject.bind(null, post.id);

  let mySubmission = null;
  let allSubmissions: Prisma.ProjectSubmissionGetPayload<{
    include: { user: { select: { name: true; username: true } } };
  }>[] = [];
  if (post.type === "project") {
    if (isAuthor) {
      allSubmissions = await prisma.projectSubmission.findMany({
        where: { postId: post.id },
        include: { user: { select: { name: true, username: true } } },
        orderBy: { createdAt: "desc" },
      });
    } else if (session?.user) {
      mySubmission = await prisma.projectSubmission.findFirst({
        where: { postId: post.id, userId: session.user.id },
        orderBy: { createdAt: "desc" },
      });
    }
  }

  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-brand-700">
          <span className="rounded-full bg-brand-100 px-2 py-0.5">{post.category.name}</span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
            {post.type === "lesson" ? "Lesson" : "Project"}
          </span>
          {badge && (
            <Link
              href={`/badges/${badge.id}`}
              className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-700 hover:bg-amber-200"
            >
              🏅 Badge earned
            </Link>
          )}
        </div>
        <h1 className="text-3xl font-bold text-slate-900">{post.title}</h1>
        <div className="mt-3 flex items-center justify-between">
          <Link href={`/u/${post.author.username}`} className="flex items-center gap-2 text-sm text-slate-600">
            {post.author.image && (
              <Image src={post.author.image} alt="" width={24} height={24} className="rounded-full" />
            )}
            <span>{post.author.name ?? post.author.username}</span>
            <span className="text-slate-400">· {new Date(post.createdAt).toLocaleDateString()}</span>
          </Link>
          {isAuthor && (
            <Link
              href={`/posts/${post.slug}/edit`}
              className="text-sm font-medium text-brand-700 hover:underline"
            >
              Edit post
            </Link>
          )}
        </div>
      </div>

      {post.coverImageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.coverImageUrl} alt="" className="w-full rounded-xl object-cover" />
      )}

      <MarkdownContent body={post.body} />

      <hr className="border-slate-200" />

      {post.type === "lesson" && (
        <section>
          <h2 className="mb-4 text-xl font-bold">Quiz</h2>
          {post.quiz ? (
            session?.user ? (
              <QuizTaker
                quizId={post.quiz.id}
                questions={post.quiz.questions.map((q) => ({
                  id: q.id,
                  text: q.text,
                  options: q.options.map((o) => ({ id: o.id, text: o.text })),
                }))}
                alreadyBadged={Boolean(badge)}
              />
            ) : (
              <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600">
                <Link href={`/signin?callbackUrl=/posts/${post.slug}`} className="font-medium text-brand-700 underline">
                  Sign in
                </Link>{" "}
                to take this quiz and earn a badge.
              </p>
            )
          ) : isAuthor ? (
            <div>
              <p className="mb-3 text-sm text-slate-600">
                This post has no quiz yet. Add 3–10 questions below.
              </p>
              <QuizBuilder postId={post.id} action={boundSaveQuiz} />
            </div>
          ) : (
            <p className="text-sm text-slate-500">The author hasn&apos;t added a quiz yet.</p>
          )}

          {post.quiz && isAuthor && (
            <details className="mt-6">
              <summary className="cursor-pointer text-sm font-medium text-brand-700">
                Edit quiz
              </summary>
              <div className="mt-4">
                <QuizBuilder
                  postId={post.id}
                  action={boundSaveQuiz}
                  initialQuestions={post.quiz.questions.map((q) => ({
                    text: q.text,
                    options: q.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })),
                  }))}
                />
              </div>
            </details>
          )}
        </section>
      )}

      {post.type === "project" && (
        <section>
          <h2 className="mb-4 text-xl font-bold">
            {isAuthor ? "Submissions" : "Submit your work"}
          </h2>
          {isAuthor ? (
            <ProjectReviewPanel submissions={allSubmissions} />
          ) : session?.user ? (
            <ProjectSubmissionForm
              action={boundSubmitProject}
              currentStatus={mySubmission?.status}
              currentUrl={mySubmission?.url}
            />
          ) : (
            <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600">
              <Link href={`/signin?callbackUrl=/posts/${post.slug}`} className="font-medium text-brand-700 underline">
                Sign in
              </Link>{" "}
              to submit your project for review.
            </p>
          )}
        </section>
      )}
    </article>
  );
}
