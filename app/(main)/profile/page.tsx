"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Loader from "@/components/Loader";
import PostCard from "@/components/PostCard";
import { MOOD_DOT, Mood, PostItem } from "@/lib/kanchi-ui";

interface ProfilePayload {
  username: string;
  stats: {
    confessions: number;
    feltCount: number;
    repliesGiven: number;
  };
  moods: {
    period: string;
    total: number;
    breakdown: Array<{ mood: Mood; count: number; percentage: number }>;
  };
  posts: PostItem[];
}

export default function ProfilePage() {
  const [tab, setTab] = useState<"mine" | "saved" | "moods">("mine");
  const [profile, setProfile] = useState<ProfilePayload | null>(null);
  const [savedPosts, setSavedPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [profRes, savedRes] = await Promise.all([
          fetch("/api/profile", { credentials: "include" }),
          fetch("/api/saved-posts", { credentials: "include" }),
        ]);

        if (profRes.ok) {
          const d = await profRes.json();
          if (d.profile) {
            setProfile({
              ...d.profile,
              posts: (d.profile.posts ?? []).map((p: PostItem) => ({
                ...p,
                isOwner: true,
              })),
            });
          }
        }
        if (savedRes.ok) {
          const d = await savedRes.json();
          setSavedPosts(d.savedPosts ?? []);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const initials = profile?.username
    ? profile.username.slice(0, 2).toUpperCase()
    : "AN";

  return (
    <div>
      <header className="sticky top-0 z-10 bg-background/88 backdrop-blur-md border-b border-gray-2 h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
        <h1 className="font-serif text-[1.3rem] sm:text-[1.5rem] font-normal">
          Your space
        </h1>
        <Link
          href="/settings"
          className="h-[34px] px-3.5 rounded-full border border-border font-sans text-[0.84rem] font-medium inline-flex items-center hover:border-gray-4 transition-colors"
        >
          Settings
        </Link>
      </header>

      <div className="px-4 sm:px-6">
        {loading ? (
          <Loader label="Loading your space…" />
        ) : !profile ? (
          <div className="text-center py-20 font-sans text-gray-4">
            <div className="font-serif text-[1.8rem] text-foreground/70 mb-2">
              Sign in to view your space.
            </div>
            <Link
              href="/login"
              className="inline-flex h-[40px] px-5 rounded-full bg-button text-button-text items-center text-[0.9rem] font-medium mt-3"
            >
              Log in
            </Link>
          </div>
        ) : (
          <>
            <section className="py-7">
              <div className="flex items-center gap-4 sm:gap-5">
                <span className="w-[64px] h-[64px] sm:w-[72px] sm:h-[72px] rounded-full shrink-0 grid place-items-center font-mono text-[1.25rem] sm:text-[1.4rem] font-medium bg-gray-2 border border-border">
                  {initials}
                </span>
                <div className="min-w-0 space-y-1">
                  <h2 className="font-serif font-normal text-[clamp(1.5rem,6vw,2rem)] leading-tight break-all">
                    @{profile.username}
                  </h2>
                  <p className="font-sans text-[0.85rem] text-gray-4">
                    Each confession gets a new random name. This username is
                    only shown to you.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-x-10 gap-y-5 mt-7">
                <div className="grid gap-1">
                  <b className="font-serif font-normal text-[1.8rem] sm:text-[2.2rem] leading-none">
                    {profile.stats.confessions}
                  </b>
                  <span className="font-sans text-[0.78rem] text-gray-4">
                    confessions
                  </span>
                </div>
                <div className="grid gap-1">
                  <b className="font-serif font-normal text-[1.8rem] sm:text-[2.2rem] leading-none">
                    {profile.stats.feltCount.toLocaleString()}
                  </b>
                  <span className="font-sans text-[0.78rem] text-gray-4">
                    times someone felt this
                  </span>
                </div>
                <div className="grid gap-1">
                  <b className="font-serif font-normal text-[1.8rem] sm:text-[2.2rem] leading-none">
                    {profile.stats.repliesGiven}
                  </b>
                  <span className="font-sans text-[0.78rem] text-gray-4">
                    replies given
                  </span>
                </div>
              </div>

              <div className="mt-6 p-3.5 rounded-[6px] bg-surface border border-border font-sans text-[0.88rem]">
                Only you can see this page. Other people never see your username
                or your history.
              </div>
            </section>

            {/* Tabs */}
            <div className="flex gap-1 -mx-3 px-3 border-b border-gray-2 overflow-x-auto scrollbar-none">
              {[
                { id: "mine", label: "Your confessions" },
                { id: "saved", label: "Saved" },
                { id: "moods", label: "Your moods" },
              ].map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id as "mine" | "saved" | "moods")}
                    className={`relative px-4 py-3.5 font-sans text-[0.9rem] whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? "text-foreground after:content-[''] after:absolute after:left-3 after:right-3 after:bottom-0 after:h-[2px] after:bg-accent after:rounded-sm"
                        : "text-gray-4 hover:text-foreground"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {tab === "mine" && (
              <div>
                {profile.posts.length === 0 ? (
                  <div className="text-center py-20 font-sans text-gray-4">
                    <div className="font-serif text-[2rem] text-foreground/70 mb-2">
                      Nothing written yet.
                    </div>
                    <p>Whatever you&apos;re carrying can go here.</p>
                  </div>
                ) : (
                  profile.posts.map((p) => (
                    <PostCard
                      key={p.id}
                      post={p}
                      onDeleted={(id) =>
                        setProfile((prev) =>
                          prev
                            ? {
                                ...prev,
                                posts: prev.posts.filter((x) => x.id !== id),
                              }
                            : null
                        )
                      }
                    />
                  ))
                )}
              </div>
            )}

            {tab === "saved" && (
              <div>
                {savedPosts.length === 0 ? (
                  <div className="text-center py-20 font-sans text-gray-4">
                    <div className="font-serif text-[2rem] text-foreground/70 mb-2">
                      Nothing saved.
                    </div>
                    <p>Tap the bookmark on a confession to keep it.</p>
                  </div>
                ) : (
                  savedPosts.map((p) => <PostCard key={p.id} post={p} />)
                )}
              </div>
            )}

            {tab === "moods" && (
              <div className="py-6">
                <h2 className="font-serif text-[1.5rem] font-normal">
                  How you&apos;ve been feeling
                </h2>
                <p className="font-sans text-[0.85rem] text-foreground/70 mt-1 mb-6">
                  Private to you. Based on the moods you chose in the last{" "}
                  {profile.moods.period}.
                </p>

                {profile.moods.breakdown.length === 0 ? (
                  <div className="text-center py-16 font-sans text-gray-4">
                    <div className="font-serif text-[1.8rem] text-foreground/70">
                      No data yet.
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {profile.moods.breakdown.map((m) => (
                      <div key={m.mood} className="flex items-center gap-3">
                        <span className="w-[104px] shrink-0 inline-flex items-center gap-2 font-mono text-[0.75rem] text-foreground/75">
                          <span
                            className={`w-[9px] h-[9px] rounded-full border-[1.5px] ${MOOD_DOT[m.mood]}`}
                          />
                          {m.mood}
                        </span>
                        <div className="flex-1 h-1.5 bg-gray-2 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-foreground"
                            style={{ width: `${m.percentage}%` }}
                          />
                        </div>
                        <span className="w-10 text-right font-mono text-[0.82rem] text-gray-4">
                          {m.percentage}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
