"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import type { QuizQuestionInput } from "@/lib/quiz-types";
import type { QuizFormState } from "@/app/actions/quiz";
import { MAX_OPTIONS, MAX_QUESTIONS, MIN_OPTIONS, MIN_QUESTIONS } from "@/lib/constants";

function emptyQuestion(): QuizQuestionInput {
  return {
    text: "",
    options: [
      { text: "", isCorrect: true },
      { text: "", isCorrect: false },
    ],
  };
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
    >
      {pending ? "Saving..." : "Save quiz"}
    </button>
  );
}

export function QuizBuilder({
  postId,
  action,
  initialQuestions,
}: {
  postId: string;
  action: (state: QuizFormState, formData: FormData) => Promise<QuizFormState>;
  initialQuestions?: QuizQuestionInput[];
}) {
  const [questions, setQuestions] = useState<QuizQuestionInput[]>(
    initialQuestions && initialQuestions.length > 0 ? initialQuestions : [emptyQuestion()],
  );
  const [state, formAction] = useFormState(action, {});

  function updateQuestion(qIndex: number, text: string) {
    setQuestions((qs) => qs.map((q, i) => (i === qIndex ? { ...q, text } : q)));
  }

  function updateOption(qIndex: number, oIndex: number, text: string) {
    setQuestions((qs) =>
      qs.map((q, i) =>
        i === qIndex
          ? { ...q, options: q.options.map((o, j) => (j === oIndex ? { ...o, text } : o)) }
          : q,
      ),
    );
  }

  function setCorrect(qIndex: number, oIndex: number) {
    setQuestions((qs) =>
      qs.map((q, i) =>
        i === qIndex
          ? { ...q, options: q.options.map((o, j) => ({ ...o, isCorrect: j === oIndex })) }
          : q,
      ),
    );
  }

  function addOption(qIndex: number) {
    setQuestions((qs) =>
      qs.map((q, i) =>
        i === qIndex && q.options.length < MAX_OPTIONS
          ? { ...q, options: [...q.options, { text: "", isCorrect: false }] }
          : q,
      ),
    );
  }

  function removeOption(qIndex: number, oIndex: number) {
    setQuestions((qs) =>
      qs.map((q, i) => {
        if (i !== qIndex || q.options.length <= MIN_OPTIONS) return q;
        const options = q.options.filter((_, j) => j !== oIndex);
        if (!options.some((o) => o.isCorrect)) options[0].isCorrect = true;
        return { ...q, options };
      }),
    );
  }

  function addQuestion() {
    if (questions.length >= MAX_QUESTIONS) return;
    setQuestions((qs) => [...qs, emptyQuestion()]);
  }

  function removeQuestion(qIndex: number) {
    if (questions.length <= 1) return;
    setQuestions((qs) => qs.filter((_, i) => i !== qIndex));
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="questions" value={JSON.stringify(questions)} />
      <input type="hidden" name="postId" value={postId} />

      {state.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}

      {questions.map((question, qIndex) => (
        <div key={qIndex} className="rounded-lg border border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">Question {qIndex + 1}</span>
            {questions.length > 1 && (
              <button
                type="button"
                onClick={() => removeQuestion(qIndex)}
                className="text-xs text-red-600 hover:underline"
              >
                Remove question
              </button>
            )}
          </div>
          <input
            value={question.text}
            onChange={(e) => updateQuestion(qIndex, e.target.value)}
            placeholder="Question text"
            className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
          <div className="flex flex-col gap-2">
            {question.options.map((option, oIndex) => (
              <div key={oIndex} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`correct-${qIndex}`}
                  checked={option.isCorrect}
                  onChange={() => setCorrect(qIndex, oIndex)}
                  title="Mark as correct answer"
                />
                <input
                  value={option.text}
                  onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                  placeholder={`Option ${oIndex + 1}`}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-brand-500"
                />
                {question.options.length > MIN_OPTIONS && (
                  <button
                    type="button"
                    onClick={() => removeOption(qIndex, oIndex)}
                    className="text-xs text-slate-400 hover:text-red-600"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
          {question.options.length < MAX_OPTIONS && (
            <button
              type="button"
              onClick={() => addOption(qIndex)}
              className="mt-2 text-xs font-medium text-brand-700 hover:underline"
            >
              + Add option
            </button>
          )}
        </div>
      ))}

      {questions.length < MAX_QUESTIONS && (
        <button
          type="button"
          onClick={addQuestion}
          className="self-start rounded-full border border-brand-300 px-4 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50"
        >
          + Add question
        </button>
      )}

      <div>
        <SubmitButton />
      </div>
    </form>
  );
}
