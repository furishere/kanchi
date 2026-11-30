"use client";

import React, { useCallback, useEffect, useState } from "react";
import Loader from "@/components/Loader";

interface ModReport {
  id: string;
  reason: string;
  status: "OPEN" | "RESOLVED";
  createdAt: string;
  post: {
    id: string;
    body: string;
    mood: string;
    status: string;
  } | null;
  comment: {
    id: string;
    body: string;
    status: string;
    postId: string;
  } | null;
}

export default function ModerationPage() {
  const [reports, setReports] = useState<ModReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/mod/reports", { credentials: "include" });
      if (res.status === 403 || res.status === 401) {
        setError("Moderators only.");
        setReports([]);
        return;
      }
      if (!res.ok) {
        setError("Failed to load reports.");
        return;
      }
      const data = await res.json();
      setReports(data.reports ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  async function resolveReport(id: string, hideContent: boolean) {
    const res = await fetch(`/api/mod/reports/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ hideContent }),
    });
    if (res.ok) {
      setReports((prev) => prev.filter((r) => r.id !== id));
    }
  }

  return (
    <div>
      <header className="sticky top-0 z-10 bg-background/88 backdrop-blur-md border-b border-gray-2 h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
        <h1 className="font-serif text-[1.3rem] sm:text-[1.5rem] font-normal">
          Moderation
        </h1>
      </header>

      <div className="px-4 sm:px-6 pt-4">
        {loading ? (
          <Loader label="Loading moderation queue…" />
        ) : error ? (
          <div className="text-center py-20 font-sans text-gray-4">
            <div className="font-serif text-[2rem] text-foreground/70">
              {error}
            </div>
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-20 font-sans text-gray-4">
            <div className="font-serif text-[2rem] text-foreground/70">
              Queue is clear.
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map((r) => {
              const target = r.post ?? r.comment;
              if (!target) return null;
              return (
                <div
                  key={r.id}
                  className="border border-border rounded-[10px] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[0.64rem] font-medium uppercase tracking-[0.06em] border border-border rounded-full px-2 py-0.5 text-gray-4">
                      {r.post ? "Confession" : "Reply"}
                    </span>
                    <span className="font-mono text-[0.64rem] font-medium uppercase tracking-[0.06em] border border-border rounded-full px-2 py-0.5 text-gray-4">
                      {target.status}
                    </span>
                    <span className="font-mono text-[0.64rem] font-medium uppercase tracking-[0.06em] border border-border rounded-full px-2 py-0.5 text-gray-4">
                      {r.reason}
                    </span>
                  </div>

                  <p className="font-serif text-[1.1rem] leading-relaxed break-words line-clamp-5">
                    {target.body}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => resolveReport(r.id, false)}
                      className="h-[34px] px-3.5 rounded-full border border-border font-sans text-[0.84rem] font-medium hover:border-gray-4 cursor-pointer"
                    >
                      Keep up
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveReport(r.id, true)}
                      className="h-[34px] px-3.5 rounded-full border border-danger/40 text-danger font-sans text-[0.84rem] font-medium hover:bg-danger/10 cursor-pointer"
                    >
                      Hide content
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
