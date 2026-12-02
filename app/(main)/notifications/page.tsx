"use client";
import { apiFetch } from "@/lib/api-fetch";
import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Loader from "@/components/Loader";
import { timeAgo } from "@/lib/kanchi-ui";
import Comment from "@/components/svg/Comment";
import Hand from "@/components/svg/Hand";
import Heart from "@/components/svg/Heart";

interface NotificationItem {
  id: string;
  type: "FELT" | "WARM" | "REPLY" | "MOD";
  postId: string | null;
  commentId: string | null;
  count: number;
  message: string | null;
  quote: string | null;
  read: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/notifications");
      if (!res.ok) return;
      const data = await res.json();
      setItems(data.notifications ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  async function markAllRead() {
  const res = await apiFetch("/api/notifications/read-all", {
    method: "PATCH",
  });

  if (res.ok) {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  }
}

  async function markOneRead(id: string) {
  setItems((prev) =>
    prev.map((n) => (n.id === id ? { ...n, read: true } : n))
  );

  await apiFetch(`/api/notifications/${id}`, {
    method: "PATCH",
  }).catch(() => {});
}

  const textFor = (n: NotificationItem) => {
    if (n.message) return n.message;
    if (n.type === "FELT") {
      return `${n.count} ${n.count === 1 ? "person" : "people"} felt this`;
    }
    if (n.type === "WARM") {
      return `${n.count} ${n.count === 1 ? "person" : "people"} sent you warmth`;
    }
    return "Someone replied to your confession";
  };

  const visible =
    filter === "unread" ? items.filter((n) => !n.read) : items;

  return (
    <div>
      <header className="sticky top-0 z-10 bg-background/88 backdrop-blur-md border-b border-gray-2 h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
        <h1 className="font-serif text-[1.3rem] sm:text-[1.5rem] font-normal">
          Notifications
        </h1>
        <button
          type="button"
          onClick={markAllRead}
          className="h-[34px] px-3.5 rounded-full font-sans text-[0.84rem] text-foreground/70 hover:text-foreground hover:bg-surface cursor-pointer"
        >
          Mark all read
        </button>
      </header>

      <div className="flex gap-1 px-3 border-b border-gray-2">
        {(["all", "unread"] as const).map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`relative px-4 py-3.5 font-sans text-[0.9rem] cursor-pointer ${
                active
                  ? "text-foreground after:content-[''] after:absolute after:left-3 after:right-3 after:bottom-0 after:h-[2px] after:bg-accent after:rounded-sm"
                  : "text-gray-4 hover:text-foreground"
              }`}
            >
              {tab === "all" ? "All" : "Unread"}
            </button>
          );
        })}
      </div>

      <div className="px-6 sm:px-7">
        {loading ? (
          <Loader />
        ) : visible.length === 0 ? (
          <div className="text-center py-20 font-sans text-gray-4">
            <div className="font-serif text-[2rem] text-foreground/70">
              All quiet.
            </div>
          </div>
        ) : (
          <div>
            {visible.map((n) => {
              const row = (
                <div
                  onClick={() => !n.read && markOneRead(n.id)}
                  className="flex gap-3.5 py-4 border-b border-gray-2 relative"
                >
                  {!n.read && (
                    <span className="absolute -left-3.5 top-7 w-1.5 h-1.5 rounded-full bg-accent" />
                  )}
                  <div className="w-9 h-9 rounded-full border border-border grid place-items-center text-gray-4 shrink-0">
                    {n.type === "FELT"
                      ? <Heart />
                      : n.type === "WARM"
                      ? <Hand />
                      : n.type === "REPLY"
                      ? <Comment />
                      : "✓"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-sans text-[0.95rem]">{textFor(n)}</p>
                    {n.quote && (
                      <div className="font-serif text-[1.05rem] text-foreground/70 mt-1 break-words">
                        &ldquo;{n.quote}&rdquo;
                      </div>
                    )}
                  </div>
                  <span className="font-mono text-[0.8rem] text-gray-4 whitespace-nowrap">
                    {timeAgo(n.createdAt).replace(" ago", "")}
                  </span>
                </div>
              );

              return n.postId ? (
                <Link key={n.id} href={`/posts/${n.postId}`} className="block">
                  {row}
                </Link>
              ) : (
                <div key={n.id}>{row}</div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
