"use client";
import { apiFetch } from "@/lib/api-fetch";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MOODS, MOOD_DOT, Mood, PostItem } from "@/lib/kanchi-ui";

export default function RightSidebar() {
  const [counts, setCounts] = useState<Partial<Record<Mood, number>>>({});

  useEffect(() => {
    let active = true;
    apiFetch("/api/posts?limit=50")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data?.posts)) return;
        const map: Partial<Record<Mood, number>> = {};
        (data.posts as PostItem[]).forEach((p) => {
          map[p.mood] = (map[p.mood] ?? 0) + 1;
        });
        setCounts(map);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const topMoods = [...MOODS]
    .sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0))
    .slice(0, 5);

  return (
    <aside className="sticky top-0 h-screen overflow-y-auto py-7 px-6 grid gap-7 content-start">
      <section>
        <h4 className="font-mono text-[0.72rem] font-medium tracking-[0.14em] uppercase text-gray-4 mb-3.5">
          Right now
        </h4>
        <div className="grid gap-1">
          {topMoods.map((m) => (
            <Link
              key={m}
              href={`/explore?mood=${m}`}
              className="flex items-center justify-between py-2 font-sans text-[0.9rem] text-foreground/70 hover:text-foreground transition-colors"
            >
              <span className="inline-flex items-center gap-2 font-mono text-[0.75rem] tracking-[0.06em]">
                <span
                  className={`w-[9px] h-[9px] rounded-full border-[1.5px] ${MOOD_DOT[m]}`}
                />
                {m}
              </span>
              <span className="font-mono text-[0.72rem] text-gray-4">
                {counts[m] ?? 0}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-surface border border-gray-2 rounded-[10px] p-5">
        <h4 className="font-serif text-[1.3rem] font-normal mb-2">
          If tonight is heavy
        </h4>
        <p className="font-sans text-[0.85rem] text-foreground/70 leading-relaxed">
          You&apos;re not a burden. If you&apos;re thinking about hurting
          yourself, please talk to someone right now.
        </p>
        <Link
          href="/settings#help"
          className="mt-3.5 inline-flex items-center justify-center w-full h-[34px] px-3.5 rounded-full border border-border font-sans text-[0.84rem] font-medium hover:border-gray-4 transition-colors"
        >
          Find support
        </Link>
      </section>

      <nav className="flex flex-wrap gap-4 font-sans text-[0.85rem] text-gray-4">
        <Link href="/explore" className="hover:text-foreground">
          Explore
        </Link>
        <Link href="/settings#help" className="hover:text-foreground">
          Support
        </Link>
      </nav>
    </aside>
  );
}
