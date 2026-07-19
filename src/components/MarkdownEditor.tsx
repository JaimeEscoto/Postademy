"use client";

import { useState } from "react";
import { MarkdownContent } from "@/components/MarkdownContent";

export function MarkdownEditor({
  name,
  defaultValue = "",
}: {
  name: string;
  defaultValue?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<"write" | "preview">("write");

  return (
    <div className="rounded-lg border border-slate-300">
      <div className="flex border-b border-slate-200 text-sm font-medium">
        <button
          type="button"
          onClick={() => setTab("write")}
          className={`px-4 py-2 ${tab === "write" ? "border-b-2 border-brand-600 text-brand-700" : "text-slate-500"}`}
        >
          Write
        </button>
        <button
          type="button"
          onClick={() => setTab("preview")}
          className={`px-4 py-2 ${tab === "preview" ? "border-b-2 border-brand-600 text-brand-700" : "text-slate-500"}`}
        >
          Preview
        </button>
      </div>
      <div className="p-3">
        {tab === "write" ? (
          <textarea
            name={name}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            rows={16}
            placeholder="Write your post in Markdown..."
            className="w-full resize-y font-mono text-sm outline-none"
          />
        ) : (
          <div className="min-h-[16rem]">
            {value.trim() ? (
              <MarkdownContent body={value} />
            ) : (
              <p className="text-sm text-slate-400">Nothing to preview yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
