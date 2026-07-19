"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { submitQuizAttempt, type AttemptResult } from "@/app/actions/quiz";

type Option = { id: string; text: string };
type Question = { id: string; text: string; options: Option[] };

export function QuizTaker({
  quizId,
  questions,
  alreadyBadged,
}: {
  quizId: string;
  questions: Question[];
  alreadyBadged: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const allAnswered = questions.every((q) => answers[q.id]);

  function submit() {
    setError(null);
    startTransition(async () => {
      try {
        const res = await submitQuizAttempt(quizId, answers);
        setResult(res);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      }
    });
  }

  function retake() {
    setResult(null);
    setAnswers({});
  }

  if (result) {
    return (
      <div
        className={`rounded-xl border p-5 ${
          result.passed ? "border-green-300 bg-green-50" : "border-amber-300 bg-amber-50"
        }`}
      >
        <h3 className="text-lg font-bold">
          {result.passed ? "You passed! 🎉" : "Not quite — try again"}
        </h3>
        <p className="mt-1 text-sm text-slate-700">
          Score: {result.score}% ({result.correctCount}/{result.totalQuestions} correct). Passing
          score is 70%.
        </p>
        {result.badgeAwarded && (
          <p className="mt-2 text-sm font-medium text-green-700">
            You earned a new badge! Check your{" "}
            <Link href="/" className="underline">
              profile
            </Link>{" "}
            to see it.
          </p>
        )}
        {result.passed && alreadyBadged && !result.badgeAwarded && (
          <p className="mt-2 text-sm text-slate-600">
            You already hold this badge from a previous attempt.
          </p>
        )}
        <button
          onClick={retake}
          className="mt-4 rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium hover:bg-white"
        >
          Retake quiz
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {questions.map((q, idx) => (
        <div key={q.id} className="rounded-lg border border-slate-200 p-4">
          <p className="mb-3 font-medium text-slate-800">
            {idx + 1}. {q.text}
          </p>
          <div className="flex flex-col gap-2">
            {q.options.map((o) => (
              <label
                key={o.id}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                  answers[q.id] === o.id
                    ? "border-brand-500 bg-brand-50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name={q.id}
                  checked={answers[q.id] === o.id}
                  onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))}
                />
                {o.text}
              </label>
            ))}
          </div>
        </div>
      ))}
      <button
        onClick={submit}
        disabled={!allAnswered || pending}
        className="self-start rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
      >
        {pending ? "Submitting..." : "Submit quiz"}
      </button>
    </div>
  );
}
