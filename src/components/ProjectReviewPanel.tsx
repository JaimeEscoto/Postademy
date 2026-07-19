"use client";

import { useState, useTransition } from "react";
import { reviewSubmission } from "@/app/actions/submissions";

type Submission = {
  id: string;
  url: string;
  status: "pending" | "approved" | "rejected";
  createdAt: Date;
  user: { name: string | null; username: string };
};

export function ProjectReviewPanel({ submissions }: { submissions: Submission[] }) {
  const [items, setItems] = useState(submissions);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function review(id: string, decision: "approved" | "rejected") {
    setPendingId(id);
    startTransition(async () => {
      await reviewSubmission(id, decision);
      setItems((prev) => prev.map((s) => (s.id === id ? { ...s, status: decision } : s)));
      setPendingId(null);
    });
  }

  if (items.length === 0) {
    return <p className="text-sm text-slate-500">No submissions yet.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map((s) => (
        <div
          key={s.id}
          className="flex flex-col gap-2 rounded-lg border border-slate-200 p-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="text-sm">
            <p className="font-medium text-slate-800">{s.user.name ?? s.user.username}</p>
            <a
              href={s.url}
              target="_blank"
              rel="noreferrer noopener"
              className="text-brand-700 underline break-all"
            >
              {s.url}
            </a>
            <p className="text-xs text-slate-400">{new Date(s.createdAt).toLocaleString()}</p>
          </div>
          <div className="flex items-center gap-2">
            {s.status === "pending" ? (
              <>
                <button
                  onClick={() => review(s.id, "approved")}
                  disabled={isPending && pendingId === s.id}
                  className="rounded-full bg-green-600 px-3 py-1 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                >
                  Approve
                </button>
                <button
                  onClick={() => review(s.id, "rejected")}
                  disabled={isPending && pendingId === s.id}
                  className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  Reject
                </button>
              </>
            ) : (
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  s.status === "approved" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                }`}
              >
                {s.status}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
