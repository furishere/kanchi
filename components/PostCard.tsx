"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  MOOD_DOT,
  PostItem,
  REPORT_REASONS,
  timeAgo,
} from "@/lib/kanchi-ui";

interface PostCardProps {
  post: PostItem;
  detail?: boolean;
  onDeleted?: (id: string) => void;
}

export default function PostCard({
  post,
  detail = false,
  onDeleted,
}: PostCardProps) {
  const [feltCount, setFeltCount] = useState(post.feltCount);
  const [warmCount, setWarmCount] = useState(post.warmCount);
  const [feltOn, setFeltOn] = useState(false);
  const [warmOn, setWarmOn] = useState(false);
  const [saved, setSaved] = useState(Boolean(post.isSaved));
  const [cwRevealed, setCwRevealed] = useState(!post.shouldBlur);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<string>("harm");
  const [reportMsg, setReportMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const name = "Anonymous";
  const initials = "A";

  useEffect(() => {
    let active = true;
    fetch(`/api/posts/${post.id}/reactions`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !d?.reactions) return;
        setFeltCount(d.reactions.feltCount ?? post.feltCount);
        setWarmCount(d.reactions.warmCount ?? post.warmCount);
        setFeltOn(Boolean(d.reactions.hasFelt));
        setWarmOn(Boolean(d.reactions.hasWarmed));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [post.id, post.feltCount, post.warmCount]);

  async function react(type: "FELT" | "WARM") {
    try {
      const res = await fetch(`/api/posts/${post.id}/reactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ type }),
      });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      const active = data.action === "ADDED";
      if (type === "FELT") {
        setFeltOn(active);
        setFeltCount((c) => (active ? c + 1 : Math.max(0, c - 1)));
      } else {
        setWarmOn(active);
        setWarmCount((c) => (active ? c + 1 : Math.max(0, c - 1)));
      }
    } catch {
      // ignore
    }
  }

  async function toggleSave() {
    try {
      const res = await fetch(`/api/posts/${post.id}/save`, {
        method: saved ? "DELETE" : "POST",
        credentials: "include",
      });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (res.ok) setSaved(!saved);
    } catch {
      // ignore
    }
  }

  async function handleDelete() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setMenuOpen(false);
        onDeleted?.(post.id);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleMute() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/posts/${post.id}/mute`, {
        method: "POST",
        credentials: "include",
      });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (res.ok) {
        setMenuOpen(false);
        onDeleted?.(post.id);
      }
    } finally {
      setBusy(false);
    }
  }

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setReportMsg(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ postId: post.id, reason: reportReason }),
      });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setReportMsg(data?.message || "Could not send report.");
        return;
      }
      setReportMsg("Reported. A moderator will take a look.");
      setTimeout(() => {
        setReportOpen(false);
        setReportMsg(null);
      }, 1200);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <article
        className={`py-5 sm:py-6 ${detail ? "" : "border-b border-gray-2"}`}
      >
        <div className="flex items-center gap-3 mb-3.5">
          <span className="w-9 h-9 rounded-full shrink-0 grid place-items-center font-mono text-[0.78rem] font-medium bg-gray-2 text-foreground border border-border">
            {initials}
          </span>

          <div className="flex-1 min-w-0">
            <div className="font-sans text-[0.9rem] font-medium flex items-center gap-2">
              <span className="truncate">{name}</span>
              {post.isOwner && (
                <span className="font-mono text-[0.64rem] font-medium uppercase tracking-[0.06em] border border-border rounded-full px-1.5 py-0.5 text-gray-4">
                  you
                </span>
              )}
            </div>
            <div className="font-mono text-[0.74rem] text-gray-4 flex items-center gap-1.5 flex-wrap">
              <span>{timeAgo(post.createdAt)}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5 text-foreground/70">
                <span
                  className={`w-[9px] h-[9px] rounded-full border-[1.5px] ${MOOD_DOT[post.mood]}`}
                />
                {post.mood}
              </span>
            </div>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="More options"
              className="w-9 h-9 rounded-full grid place-items-center text-gray-4 hover:bg-surface hover:text-foreground transition-colors cursor-pointer"
            >
              <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="5" cy="12" r="1" />
                <circle cx="12" cy="12" r="1" />
                <circle cx="19" cy="12" r="1" />
              </svg>
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-10 z-30 min-w-[180px] bg-surface border border-border rounded-[10px] p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.22)]">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setReportOpen(true);
                  }}
                  className="w-full text-left px-3 py-2 rounded-[6px] font-sans text-[0.84rem] text-foreground/80 hover:bg-gray-1 hover:text-foreground cursor-pointer"
                >
                  Report this
                </button>
                {!post.isOwner && (
                  <button
                    type="button"
                    onClick={handleMute}
                    disabled={busy}
                    className="w-full text-left px-3 py-2 rounded-[6px] font-sans text-[0.84rem] text-foreground/80 hover:bg-gray-1 hover:text-foreground cursor-pointer"
                  >
                    Mute this person
                  </button>
                )}
                {post.isOwner && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={busy}
                    className="w-full text-left px-3 py-2 rounded-[6px] font-sans text-[0.84rem] text-danger hover:bg-gray-1 cursor-pointer"
                  >
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {post.status === "HIDDEN" && (
          <div className="font-sans text-[0.84rem] text-foreground/70 border border-border bg-surface rounded-[6px] px-3.5 py-2.5 mb-3.5">
            Hidden by a moderator. Only you can see this.
          </div>
        )}

        {post.contentWarning && !cwRevealed ? (
          <div className="bg-gray-1 border border-dashed border-border rounded-[6px] p-4 flex flex-wrap items-center justify-between gap-3 font-sans text-[0.9rem] text-foreground/75">
            <span>Content warning: {post.contentWarning}</span>
            <button
              type="button"
              onClick={() => setCwRevealed(true)}
              className="h-[34px] px-3.5 rounded-full border border-border bg-background text-foreground text-[0.82rem] font-medium hover:border-gray-4 cursor-pointer"
            >
              Show anyway
            </button>
          </div>
        ) : (
          <>
            {post.contentWarning && (
              <div className="mb-2.5">
                <span className="inline-block font-mono text-[0.64rem] font-medium uppercase tracking-[0.06em] border border-border rounded-full px-2 py-0.5 text-gray-4">
                  content warning · {post.contentWarning}
                </span>
              </div>
            )}

            {detail ? (
              <div className="font-serif text-[1.4rem] sm:text-[1.7rem] leading-[1.45] tracking-[-0.005em] whitespace-pre-wrap break-words">
                {post.body}
              </div>
            ) : (
              <Link
                href={`/posts/${post.id}`}
                className="block font-serif text-[1.2rem] sm:text-[1.4rem] leading-[1.45] tracking-[-0.005em] whitespace-pre-wrap break-words hover:underline decoration-gray-3 underline-offset-[5px]"
              >
                {post.body}
              </Link>
            )}
          </>
        )}

        {post.status !== "HIDDEN" && post.status !== "REMOVED" && (
          <div className="flex items-center flex-wrap gap-0.5 mt-4 -ml-2.5">
            <button
              type="button"
              onClick={() => react("FELT")}
              className={`inline-flex items-center gap-2 h-9 sm:h-[34px] px-2.5 sm:px-3 rounded-full font-sans text-[0.82rem] transition-colors cursor-pointer ${
                feltOn
                  ? "bg-gray-2 text-foreground"
                  : "text-gray-4 hover:bg-surface hover:text-foreground"
              }`}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill={feltOn ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
              </svg>
              <span className="hidden min-[380px]:inline">I feel this</span>
              <span className="font-mono text-[0.75rem]">{feltCount}</span>
            </button>

            <button
              type="button"
              onClick={() => react("WARM")}
              className={`inline-flex items-center gap-2 h-9 sm:h-[34px] px-2.5 sm:px-3 rounded-full font-sans text-[0.82rem] transition-colors cursor-pointer ${
                warmOn
                  ? "bg-gray-2 text-foreground"
                  : "text-gray-4 hover:bg-surface hover:text-foreground"
              }`}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill={warmOn ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 13V6a1.5 1.5 0 0 1 3 0v5m0-6a1.5 1.5 0 0 1 3 0v6m0-4a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-3l-2-3a1.5 1.5 0 0 1 2.4-1.8L8 14" />
              </svg>
              <span className="hidden min-[380px]:inline">Warmth</span>
              <span className="font-mono text-[0.75rem]">{warmCount}</span>
            </button>

            <Link
              href={`/posts/${post.id}`}
              aria-label="Replies"
              className="inline-flex items-center gap-2 h-9 sm:h-[34px] px-2.5 sm:px-3 rounded-full font-sans text-[0.82rem] text-gray-4 hover:bg-surface hover:text-foreground transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 5h16v11H9l-5 4z" />
              </svg>
              <span className="font-mono text-[0.75rem]">{post.replyCount}</span>
            </Link>

            <button
              type="button"
              onClick={toggleSave}
              aria-label="Save"
              className={`ml-auto inline-flex items-center justify-center h-9 sm:h-[34px] px-3 rounded-full transition-colors cursor-pointer ${
                saved
                  ? "bg-gray-2 text-foreground"
                  : "text-gray-4 hover:bg-surface hover:text-foreground"
              }`}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 4h10v16l-5-4-5 4z" />
              </svg>
            </button>
          </div>
        )}
      </article>

      {/* Report Modal */}
      {reportOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[4px] flex items-end sm:items-start justify-center sm:pt-[8vh] p-0 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReportOpen(false);
          }}
        >
          <div className="w-full sm:max-w-[520px] bg-surface border border-border rounded-t-[16px] sm:rounded-[14px] p-5 sm:p-6 pb-[calc(20px+env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-serif text-[1.6rem] font-normal">
                Report this
              </h3>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="w-9 h-9 rounded-full grid place-items-center text-gray-4 hover:bg-gray-2 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="font-sans text-[0.85rem] text-foreground/70 mb-4">
              A moderator will take a look. If someone is in immediate danger,
              call 112.
            </p>
            <form onSubmit={submitReport} className="space-y-2.5">
              {REPORT_REASONS.map((r) => (
                <label
                  key={r.value}
                  className={`flex items-start gap-3 p-3 rounded-[6px] border cursor-pointer ${
                    reportReason === r.value
                      ? "border-foreground bg-gray-1"
                      : "border-border"
                  }`}
                >
                  <input
                    type="radio"
                    name={`reason-${post.id}`}
                    value={r.value}
                    checked={reportReason === r.value}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="mt-1 accent-accent shrink-0"
                  />
                  <div>
                    <b className="block font-sans text-[0.9rem] font-medium">
                      {r.title}
                    </b>
                    <span className="block font-sans text-[0.8rem] text-foreground/70">
                      {r.desc}
                    </span>
                  </div>
                </label>
              ))}

              {reportMsg && (
                <p className="font-sans text-[0.84rem] text-foreground pt-1">
                  {reportMsg}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="h-[34px] px-3.5 rounded-full font-sans text-[0.84rem] text-foreground/70 hover:bg-gray-2 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="h-[34px] px-4 rounded-full bg-button text-button-text font-sans text-[0.84rem] font-medium cursor-pointer"
                >
                  {busy ? "Sending..." : "Send report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

