"use client";

import { useFormState, useFormStatus } from "react-dom";
import type { SubmissionFormState } from "@/app/actions/submissions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
    >
      {pending ? "Submitting..." : "Submit for review"}
    </button>
  );
}

export function ProjectSubmissionForm({
  action,
  currentStatus,
  currentUrl,
}: {
  action: (state: SubmissionFormState, formData: FormData) => Promise<SubmissionFormState>;
  currentStatus?: "pending" | "approved" | "rejected";
  currentUrl?: string;
}) {
  const [state, formAction] = useFormState(action, {});

  if (currentStatus === "approved") {
    return (
      <div className="rounded-lg border border-green-300 bg-green-50 p-4 text-sm text-green-700">
        Your submission was approved! You earned the project badge.
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      {currentStatus === "pending" && (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-700">
          Your submission is pending review. You can update the URL below.
        </p>
      )}
      {currentStatus === "rejected" && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          Your previous submission was rejected. Feel free to resubmit.
        </p>
      )}
      {state.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}
      {state.success && (
        <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
          Submitted! The author will review it soon.
        </p>
      )}
      <input
        name="url"
        type="url"
        required
        defaultValue={currentUrl}
        placeholder="https://github.com/you/your-project"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
      />
      <div>
        <SubmitButton />
      </div>
    </form>
  );
}
