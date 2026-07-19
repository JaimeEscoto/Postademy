"use client";

import { useFormState, useFormStatus } from "react-dom";
import { MarkdownEditor } from "@/components/MarkdownEditor";
import type { PostFormState } from "@/app/actions/posts";

type Category = { id: string; name: string };

type InitialPost = {
  title: string;
  body: string;
  categoryId: string;
  coverImageUrl: string | null;
  type: "lesson" | "project";
};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
    >
      {pending ? "Saving..." : label}
    </button>
  );
}

export function PostForm({
  categories,
  action,
  initial,
  submitLabel,
}: {
  categories: Category[];
  action: (state: PostFormState, formData: FormData) => Promise<PostFormState>;
  initial?: InitialPost;
  submitLabel: string;
}) {
  const [state, formAction] = useFormState(action, {});

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Title</label>
        <input
          name="title"
          defaultValue={initial?.title}
          required
          minLength={3}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
          placeholder="How to think in React"
        />
        {state.fieldErrors?.title && (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors.title}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Category</label>
          <select
            name="categoryId"
            defaultValue={initial?.categoryId}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
          >
            <option value="" disabled>
              Select a category
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {state.fieldErrors?.categoryId && (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.categoryId}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Type</label>
          <div className="flex h-[38px] items-center gap-4 text-sm">
            <label className="flex items-center gap-1.5">
              <input
                type="radio"
                name="type"
                value="lesson"
                defaultChecked={!initial || initial.type === "lesson"}
              />
              Lesson (with quiz)
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="radio"
                name="type"
                value="project"
                defaultChecked={initial?.type === "project"}
              />
              Project
            </label>
          </div>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Cover image URL (optional)
        </label>
        <input
          name="coverImageUrl"
          defaultValue={initial?.coverImageUrl ?? ""}
          type="url"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
          placeholder="https://..."
        />
        {state.fieldErrors?.coverImageUrl && (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors.coverImageUrl}</p>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Body (Markdown)</label>
        <MarkdownEditor name="body" defaultValue={initial?.body} />
        {state.fieldErrors?.body && (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors.body}</p>
        )}
      </div>

      <div>
        <SubmitButton label={submitLabel} />
      </div>
    </form>
  );
}
