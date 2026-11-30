"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Loader from "@/components/Loader";
import PostCard from "@/components/PostCard";
import {
  CommentItem,
  PostItem,
  timeAgo,
} from "@/lib/kanchi-ui";

export default function PostDetailPage() {
  const params = useParams<{ id: string }>();
  const postId = params.id;

  const [post, setPost] = useState<PostItem | null>(null);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyBody, setReplyBody] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [postRes, commRes] = await Promise.all([
        fetch(`/api/posts/${postId}`, { credentials: "include" }),
        fetch(`/api/posts/${postId}/comments`, { credentials: "include" }),
      ]);
      if (postRes.ok) {
        const pData = await postRes.json();
        setPost(pData.post ?? pData);
      } else {
        setPost(null);
      }
      if (commRes.ok) {
        const cData = await commRes.json();
        setComments(cData.comments ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function submitReply(e: React.FormEvent) {
    e.preventDefault();
    if (replyBody.trim().length < 2 || sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          body: replyBody.trim(),
          parentId: replyTo,
        }),
      });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.message || "Could not send reply.");
        return;
      }
      setReplyBody("");
      setReplyTo(null);
      await loadData();
    } finally {
      setSending(false);
    }
  }

  async function deleteComment(commentId: string) {
    const res = await fetch(`/api/posts/${postId}/comments/${commentId}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (res.ok) await loadData();
  }

  const roots = comments.filter((c) => !c.parentId);
  const repliesByParent = (parentId: string) =>
    comments.filter((c) => c.parentId === parentId);

  return (
    <div>
      <header className="sticky top-0 z-10 bg-background/88 backdrop-blur-md border-b border-gray-2 h-16 px-4 sm:px-6 flex items-center gap-2">
        <Link
          href="/home"
          aria-label="Back"
          className="w-9 h-9 rounded-full grid place-items-center text-gray-4 hover:bg-surface hover:text-foreground transition-colors"
        >
          <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
        </Link>
        <h1 className="font-serif text-[1.3rem] sm:text-[1.5rem] font-normal">
          Confession
        </h1>
      </header>

      <div className="px-4 sm:px-6">
        {loading ? (
          <Loader label="Opening confession…" />
        ) : !post ? (
          <div className="text-center py-20 font-sans text-gray-4">
            <div className="font-serif text-[2rem] text-foreground/70 mb-2">
              This confession is no longer here.
            </div>
            <p>It may have been removed.</p>
          </div>
        ) : (
          <>
            <PostCard post={post} detail />

            <section className="mt-6">
              <h2 className="font-serif text-[1.5rem] font-normal">Replies</h2>

              <div className="mt-4 mb-2 p-3.5 rounded-[6px] bg-surface border border-border font-sans text-[0.88rem]">
                Be gentle. You don&apos;t need to fix anything. Sometimes
                &quot;me too&quot; is the whole answer.
              </div>

              {roots.length === 0 ? (
                <p className="font-sans text-[0.85rem] text-gray-4 py-5">
                  No replies yet.
                </p>
              ) : (
                <div>
                  {roots.map((c) => {
                    const name = "Anonymous";
                    const children = repliesByParent(c.id);
                    return (
                      <div key={c.id}>
                        <div className="flex gap-3 py-4 border-b border-gray-2">
                          <span className="w-7 h-7 rounded-full bg-gray-2 border border-border grid place-items-center font-mono text-[0.66rem] font-medium shrink-0">
                            A
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="font-sans text-[0.8rem] text-gray-4 flex items-center gap-2 flex-wrap">
                              <b className="text-foreground/80 font-medium">
                                {name}
                              </b>
                              <span>{timeAgo(c.createdAt)}</span>
                            </div>
                            <p className="mt-1 text-[1rem] whitespace-pre-wrap break-words">
                              {c.body}
                            </p>
                            <div className="flex items-center gap-4 mt-1.5">
                              <button
                                type="button"
                                onClick={() => setReplyTo(c.id)}
                                className="font-sans text-[0.8rem] font-medium text-gray-4 hover:text-foreground cursor-pointer"
                              >
                                Reply
                              </button>
                              {c.isOwner && (
                                <button
                                  type="button"
                                  onClick={() => deleteComment(c.id)}
                                  className="font-sans text-[0.8rem] font-medium text-danger cursor-pointer"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        {children.map((r) => {
                          const rName = "Anonymous";
                          return (
                            <div
                              key={r.id}
                              className="flex gap-3 py-4 ml-5 sm:ml-10 border-b border-gray-2"
                            >
                              <span className="w-7 h-7 rounded-full bg-gray-2 border border-border grid place-items-center font-mono text-[0.66rem] font-medium shrink-0">
                                A
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="font-sans text-[0.8rem] text-gray-4 flex items-center gap-2 flex-wrap">
                                  <b className="text-foreground/80 font-medium">
                                    {rName}
                                  </b>
                                  <span>{timeAgo(r.createdAt)}</span>
                                </div>
                                <p className="mt-1 text-[1rem] whitespace-pre-wrap break-words">
                                  {r.body}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Reply Composer */}
              <form
                onSubmit={submitReply}
                className="mt-6 bg-surface border border-gray-2 rounded-[10px] p-5 space-y-3"
              >
                {replyTo && (
                  <div className="inline-flex items-center justify-between gap-2 font-sans text-[0.82rem] text-foreground/75 bg-gray-1 border border-border rounded-full px-3 py-1">
                    <span>Replying to a comment</span>
                    <button
                      type="button"
                      onClick={() => setReplyTo(null)}
                      className="text-gray-4 hover:text-foreground cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                )}

                <textarea
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  maxLength={600}
                  placeholder="Say something kind…"
                  className="w-full min-h-[90px] bg-gray-1 border border-border rounded-[6px] p-3 font-serif text-[16px] leading-[1.6] placeholder:text-gray-4 focus:outline-none focus:border-accent resize-y"
                />

                {error && (
                  <p className="font-sans text-[0.82rem] text-danger">{error}</p>
                )}

                <div className="flex items-center justify-between">
                  <span className="font-mono text-[0.75rem] text-gray-4">
                    {replyBody.length} / 600
                  </span>
                  <button
                    type="submit"
                    disabled={replyBody.trim().length < 2 || sending}
                    className="h-[34px] px-4 rounded-full bg-button text-button-text font-sans text-[0.84rem] font-medium hover:opacity-88 disabled:opacity-40 cursor-pointer"
                  >
                    {sending ? "Sending..." : "Reply"}
                  </button>
                </div>
              </form>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

