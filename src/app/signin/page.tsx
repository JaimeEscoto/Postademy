import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { SignInButton } from "@/components/AuthButtons";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: { callbackUrl?: string };
}) {
  const session = await getServerSession(authOptions);
  if (session) redirect(searchParams.callbackUrl ?? "/");

  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <span className="text-3xl">🎓</span>
      <h1 className="text-xl font-bold">Sign in to Postademy</h1>
      <p className="text-sm text-slate-600">
        Sign in with Google to write posts, take quizzes, and earn badges.
      </p>
      <SignInButton />
    </div>
  );
}
