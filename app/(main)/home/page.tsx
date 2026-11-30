"use client";

import React, { useCallback, useEffect, useState } from "react";
import PostCard from "@/components/PostCard";
import { MOODS, Mood, PostItem } from "@/lib/kanchi-ui";

export default function HomePage() {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [mood, setMood] = useState<Mood | "">("");
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = useCallback(
    async (nextCursor?: string | null) => {
      const isMore = Boolean(nextCursor);
      if (isMore) setLoadingMore(true);
      else {
        setLoading(true);
        setError(null);
      }

      try {
        const params = new URLSearchParams({ limit: "20" });
        if (mood) params.set("mood", mood);
        if (nextCursor) params.set("cursor", nextCursor);

        const res = await fetch(`/api/posts?${params.toString()}`, {
          credentials: "include",
        });
        if (!res.ok) {
          const err = await res.json().catch(() => null);
          setError(err?.message || "Could not load confessions from the server.");
          return;
        }
        const data = await res.json();
        const incoming: PostItem[] = data.posts ?? [];
        setPosts((prev) => (isMore ? [...prev, ...incoming] : incoming));
        setHasMore(Boolean(data.pagination?.hasMore));
        setCursor(data.pagination?.nextCursor ?? null);
      } catch {
        setError("Could not reach the backend API.");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [mood]
  );

  useEffect(() => {
    fetchPosts(null);
  }, [fetchPosts]);

  useEffect(() => {
    const onCreated = () => fetchPosts(null);
    window.addEventListener("kanchi:post-created", onCreated);
    return () => window.removeEventListener("kanchi:post-created", onCreated);
  }, [fetchPosts]);

  return (
    <div>
      {/* Sticky Header */}
      <header className="sticky top-0 z-10 bg-background/88 backdrop-blur-md border-b border-gray-2 h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
        <h1 className="font-serif text-[1.3rem] sm:text-[1.5rem] font-normal">
          Tonight
        </h1>
        <span className="font-sans text-[0.85rem] text-gray-4 inline-flex items-center">
          <span className="inline-block w-[7px] h-[7px] rounded-full bg-accent mr-2 animate-live-dot" />
          live
        </span>
      </header>

      {/* Mood Filter Tabs */}
      <div
        role="tablist"
        className="flex gap-1 px-3 border-b border-gray-2 overflow-x-auto scrollbar-none"
      >
        {["", ...MOODS].map((m) => {
          const active = mood === m;
          return (
            <button
              key={m || "all"}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMood(m as Mood | "")}
              className={`relative px-4 py-3.5 font-sans text-[0.9rem] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? "text-foreground after:content-[''] after:absolute after:left-3 after:right-3 after:bottom-0 after:h-[2px] after:bg-accent after:rounded-sm"
                  : "text-gray-4 hover:text-foreground"
              }`}
            >
              {m || "All"}
            </button>
          );
        })}
      </div>

      {/* Main Body */}
      <div className="px-4 sm:px-6">
        <button
          type="button"
          onClick={() =>
            window.dispatchEvent(new CustomEvent("kanchi:open-compose"))
          }
          className="w-full text-left mt-5 bg-surface border border-gray-2 rounded-[10px] p-5 sm:p-6 flex items-center justify-between gap-3 text-gray-4 font-serif text-[1.1rem] sm:text-[1.3rem] hover:border-gray-3 transition-colors cursor-pointer"
        >
          <span>What are you carrying tonight?</span>
          <span className="h-[34px] px-4 rounded-full bg-button text-button-text font-sans text-[0.84rem] font-medium inline-flex items-center shrink-0">
            Write
          </span>
        </button>

        {loading ? (
          <div className="divide-y divide-gray-2 mt-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="py-6 space-y-3">
                <div className="h-4 w-32 bg-gray-2 rounded animate-pulse" />
                <div className="h-16 w-full bg-gray-1 rounded animate-pulse" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 px-5 text-gray-4 font-sans">
            <div className="font-serif text-[1.8rem] text-foreground/70 mb-2">
              {error}
            </div>
            <button
              type="button"
              onClick={() => fetchPosts(null)}
              className="mt-3 h-[36px] px-4 rounded-full border border-border text-[0.85rem] hover:border-gray-4 cursor-pointer"
            >
              Try again
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 px-5 text-gray-4 font-sans">
            <div className="font-serif text-[2rem] text-foreground/70 mb-2">
              Nothing here yet.
            </div>
            <p>Be the first to say something.</p>
          </div>
        ) : (
          <div>
            {posts.map((p) => (
              <PostCard
                key={p.id}
                post={p}
                onDeleted={(id) =>
                  setPosts((prev) => prev.filter((item) => item.id !== id))
                }
              />
            ))}
          </div>
        )}

        {hasMore && (
          <div className="py-6 text-center">
            <button
              type="button"
              onClick={() => fetchPosts(cursor)}
              disabled={loadingMore}
              className="h-[42px] px-5 rounded-full border border-border font-sans text-[0.9rem] font-medium hover:border-gray-4 transition-colors cursor-pointer"
            >
              {loadingMore ? "Loading..." : "Show more"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
