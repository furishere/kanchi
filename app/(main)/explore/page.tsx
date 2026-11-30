"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import PostCard from "@/components/PostCard";
import {
  MOODS,
  MOOD_DOT,
  MOOD_TAGLINE,
  Mood,
  PostItem,
} from "@/lib/kanchi-ui";

function ExploreContent() {
  const searchParams = useSearchParams();
  const paramMood = searchParams.get("mood") || "";

  const [posts, setPosts] = useState<PostItem[]>([]);
  const [mood, setMood] = useState<Mood | "">(
    MOODS.includes(paramMood as Mood) ? (paramMood as Mood) : ""
  );
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const m = searchParams.get("mood") || "";
    setMood(MOODS.includes(m as Mood) ? (m as Mood) : "");
  }, [searchParams]);

  const loadExplore = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "25", sort: "trending" });
      if (mood) params.set("mood", mood);

      const res = await fetch(`/api/explore?${params.toString()}`, {
        credentials: "include",
      });
      if (!res.ok) return;
      const data = await res.json();
      setPosts(data.posts ?? []);
    } finally {
      setLoading(false);
    }
  }, [mood]);

  useEffect(() => {
    loadExplore();
  }, [loadExplore]);

  const searchHits = query.trim()
    ? posts.filter((p) =>
        p.body.toLowerCase().includes(query.trim().toLowerCase())
      )
    : [];

  return (
    <div>
      <header className="sticky top-0 z-10 bg-background/88 backdrop-blur-md border-b border-gray-2 h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
        <h1 className="font-serif text-[1.3rem] sm:text-[1.5rem] font-normal">
          {mood ? `Explore · ${mood}` : "Explore"}
        </h1>
        {mood && (
          <button
            type="button"
            onClick={() => setMood("")}
            className="h-[34px] px-3.5 rounded-full border border-border font-sans text-[0.82rem] text-foreground/70 hover:text-foreground cursor-pointer"
          >
            All moods
          </button>
        )}
      </header>

      <div className="px-4 sm:px-6">
        <div className="pt-5 pb-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search"
            placeholder="Search for a feeling, a word, a moment…"
            className="w-full h-12 bg-gray-1 border border-border rounded-full px-5 font-sans text-[16px] sm:text-[0.95rem] placeholder:text-gray-4 focus:outline-none focus:border-accent"
          />
        </div>

        {query.trim() ? (
          <div>
            {searchHits.length > 0 ? (
              searchHits.map((p) => (
                <PostCard
                  key={p.id}
                  post={p}
                  onDeleted={(id) =>
                    setPosts((prev) => prev.filter((item) => item.id !== id))
                  }
                />
              ))
            ) : (
              <div className="text-center py-20 text-gray-4 font-sans">
                <div className="font-serif text-[2rem] text-foreground/70">
                  No one has said that yet.
                </div>
              </div>
            )}
          </div>
        ) : mood ? (
          <div>
            {loading ? (
              <div className="py-12 text-center text-gray-4 font-sans">
                Loading…
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-20 text-gray-4 font-sans">
                <div className="font-serif text-[2rem] text-foreground/70">
                  Nothing here yet.
                </div>
              </div>
            ) : (
              posts.map((p) => (
                <PostCard
                  key={p.id}
                  post={p}
                  onDeleted={(id) =>
                    setPosts((prev) => prev.filter((item) => item.id !== id))
                  }
                />
              ))
            )}
          </div>
        ) : (
          <div>
            <h2 className="font-serif text-[1.5rem] font-normal mt-8 mb-1">
              Browse by feeling
            </h2>
            <p className="font-sans text-[0.85rem] text-foreground/70 mb-5">
              Choose a mood to see what others are carrying.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  className="text-left bg-surface border border-gray-2 rounded-[10px] p-4 sm:p-5 grid gap-6 hover:border-gray-3 transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 font-mono text-[0.72rem] tracking-[0.06em] text-foreground/75">
                    <span
                      className={`w-[9px] h-[9px] rounded-full border-[1.5px] ${MOOD_DOT[m]}`}
                    />
                    {m}
                  </span>
                  <span className="font-serif text-[1.3rem] sm:text-[1.45rem] leading-[1.15]">
                    {MOOD_TAGLINE[m]}
                  </span>
                </button>
              ))}
            </div>

            <h2 className="font-serif text-[1.5rem] font-normal mt-14 mb-2">
              Most felt
            </h2>

            {loading ? (
              <div className="py-8 text-gray-4 font-sans">Loading…</div>
            ) : (
              <div>
                {posts.slice(0, 5).map((p, i) => (
                  <Link
                    key={p.id}
                    href={`/posts/${p.id}`}
                    className="grid grid-cols-[28px_1fr] sm:grid-cols-[40px_1fr] gap-3 sm:gap-4 py-6 border-b border-gray-2 hover:bg-surface/40 transition-colors"
                  >
                    <span className="font-serif text-[1.6rem] sm:text-[1.8rem] text-gray-4 leading-none">
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-serif text-[1.25rem] leading-[1.35] break-words">
                        {p.body.length > 100
                          ? `${p.body.slice(0, 100).trim()}…`
                          : p.body}
                      </h3>
                      <p className="font-mono text-[0.8rem] text-gray-4 mt-2">
                        {p.feltCount} felt this · {p.mood}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 font-sans text-gray-4">Loading explore…</div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
