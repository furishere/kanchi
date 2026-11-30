"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MOODS, MOOD_DOT, Mood, applyTheme, initTheme } from "@/lib/kanchi-ui";
import Bell from "../svg/Bell";
import Home from "../svg/Home";
import Moderator from "../svg/Moderator";
import Profile from "../svg/Profile";
import Search from "../svg/Search";
import Setting from "../svg/Setting";

interface CurrentUser {
  id: string;
  username: string;
  role: "USER" | "MOD";
}

interface NavItem {
  id: string;
  name: string;
  href: string;
  icon: React.ReactNode;
  modOnly?: boolean;
}

const CW_SUGGESTIONS = ["grief", "self-harm", "abuse", "loss", "illness"];

const NAV_ITEMS: NavItem[] = [
  { id: "home", name: "Home", href: "/home", icon: <Home /> },
  { id: "explore", name: "Explore", href: "/explore", icon: <Search /> },
  {
    id: "notifications",
    name: "Notifications",
    href: "/notifications",
    icon: <Bell />,
  },
  { id: "profile", name: "Profile", href: "/profile", icon: <Profile /> },
  { id: "settings", name: "Settings", href: "/settings", icon: <Setting /> },
  {
    id: "moderation",
    name: "Moderation",
    href: "/moderation",
    icon: <Moderator />,
    modOnly: true,
  },
];

export default function LeftSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<CurrentUser | null>(null);
  const [userLoaded, setUserLoaded] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [dark, setDark] = useState(false);

  // Compose modal state
  const [composeOpen, setComposeOpen] = useState(false);
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<Mood | null>(null);
  const [cwEnabled, setCwEnabled] = useState(false);
  const [contentWarning, setContentWarning] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    setDark(initTheme());
  }, []);

  useEffect(() => {
    let active = true;

    async function loadSidebarData() {
      try {
        const [meRes, unreadRes] = await Promise.all([
          fetch("/api/auth/me", { credentials: "include" }),
          fetch("/api/notifications/unread-count", { credentials: "include" }),
        ]);

        if (!active) return;

        if (meRes.ok) {
          const meData = await meRes.json();
          if (meData?.user) setUser(meData.user);
        } else {
          setUser(null);
        }

        if (unreadRes.ok) {
          const unreadData = await unreadRes.json();
          if (typeof unreadData?.unreadCount === "number") {
            setUnreadCount(unreadData.unreadCount);
          }
        }
      } catch {
        // ignore network errors
      } finally {
        if (active) setUserLoaded(true);
      }
    }

    loadSidebarData();
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    const onOpenCompose = () => setComposeOpen(true);
    window.addEventListener("kanchi:open-compose", onOpenCompose);
    return () =>
      window.removeEventListener("kanchi:open-compose", onOpenCompose);
  }, []);

  useEffect(() => {
    if (!composeOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setComposeOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [composeOpen]);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    applyTheme(next, true);
  }

  const hasCrisisKeywords =
    /(kill myself|suicid|end it all|want to die|hurt myself)/i.test(body);
  const canSubmit = body.trim().length >= 5 && mood !== null && !submitting;

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || !mood) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          body: body.trim(),
          mood,
          contentWarning: cwEnabled
            ? contentWarning.trim() || "heavy topic"
            : null,
        }),
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Could not publish confession.");
      }

      setBody("");
      setMood(null);
      setCwEnabled(false);
      setContentWarning("");
      setComposeOpen(false);
      window.dispatchEvent(new CustomEvent("kanchi:post-created"));
      router.refresh();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.modOnly || user?.role === "MOD"
  );

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : "AN";

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className="hidden md:flex flex-col sticky top-0 h-screen px-5 py-7 gap-7 border-r border-gray-2"
        aria-label="Sidebar"
      >
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/home"
            className="font-serif text-[1.7rem] tracking-[-0.01em] leading-none inline-flex items-baseline gap-0.5"
          >
            kanchi<span className="not-italic">.</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="w-9 h-9 rounded-full grid place-items-center text-gray-4 hover:bg-surface hover:text-foreground transition-colors cursor-pointer"
          >
            {dark ? (
              <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
              </svg>
            )}
          </button>
        </div>

        <nav aria-label="Primary" className="grid gap-0.5">
          {visibleNav.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3.5 h-11 px-3.5 rounded-[6px] font-sans text-[0.95rem] transition-colors ${
                  active
                    ? "bg-surface text-foreground"
                    : "text-foreground/70 hover:bg-surface hover:text-foreground"
                }`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.name}</span>
                {item.id === "notifications" && unreadCount > 0 && (
                  <span className="ml-auto font-mono text-[0.68rem] font-medium bg-accent text-button-text px-[7px] py-[3px] rounded-full leading-none">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setComposeOpen(true)}
          className="w-full h-[42px] px-5 rounded-full bg-button text-button-text font-sans text-[0.92rem] font-medium hover:opacity-88 active:scale-[0.98] transition cursor-pointer"
        >
          Write a confession
        </button>

        <div className="mt-auto">
          {!userLoaded ? (
            <div className="flex items-center gap-3 p-2.5 rounded-[6px]">
              <div className="w-7 h-7 rounded-full bg-gray-2 animate-pulse shrink-0" />
              <div className="space-y-1.5 flex-1">
                <div className="h-3 w-20 bg-gray-2 rounded animate-pulse" />
                <div className="h-2.5 w-24 bg-gray-1 rounded animate-pulse" />
              </div>
            </div>
          ) : user ? (
            <Link
              href="/profile"
              className="flex items-center gap-3 p-2.5 rounded-[6px] hover:bg-surface transition-colors min-w-0"
            >
              <span className="w-7 h-7 rounded-full shrink-0 grid place-items-center font-mono text-[0.66rem] font-medium bg-gray-2 text-foreground border border-border">
                {initials}
              </span>
              <span className="min-w-0 font-sans text-[0.85rem] leading-tight">
                <b className="block font-medium text-foreground truncate">
                  @{user.username}
                </b>
                <span className="block text-gray-4 truncate">
                  only you see this
                </span>
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="flex items-center justify-between gap-2 p-2.5 rounded-[6px] border border-border hover:bg-surface transition-colors font-sans text-[0.85rem]"
            >
              <span className="font-medium text-foreground">Log in</span>
              <span className="text-gray-4 text-[0.76rem]">stay anonymous</span>
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 items-center bg-background/92 backdrop-blur-md border-t border-gray-2 px-1 py-1.5 pb-[calc(6px+env(safe-area-inset-bottom))]"
      >
        <Link
          href="/home"
          aria-label="Home"
          className={`grid place-items-center h-12 ${
            isActive("/home") ? "text-foreground" : "text-gray-4"
          }`}
        >
          <Home />
        </Link>

        <Link
          href="/explore"
          aria-label="Explore"
          className={`grid place-items-center h-12 ${
            isActive("/explore") ? "text-foreground" : "text-gray-4"
          }`}
        >
          <Search />
        </Link>

        <button
          type="button"
          onClick={() => setComposeOpen(true)}
          aria-label="Write a confession"
          className="w-12 h-12 mx-auto rounded-full bg-button text-button-text grid place-items-center cursor-pointer"
        >
          <svg className="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>

        <Link
          href="/notifications"
          aria-label="Notifications"
          className={`relative grid place-items-center h-12 ${
            isActive("/notifications") ? "text-foreground" : "text-gray-4"
          }`}
        >
          <Bell />
          {unreadCount > 0 && (
            <span className="absolute top-2.5 right-[calc(50%-16px)] w-[7px] h-[7px] rounded-full bg-accent" />
          )}
        </Link>

        <Link
          href="/profile"
          aria-label="Profile"
          className={`grid place-items-center h-12 ${
            isActive("/profile") ? "text-foreground" : "text-gray-4"
          }`}
        >
          <Profile />
        </Link>
      </nav>

      {/* Compose Confession Modal */}
      {composeOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[4px] flex items-end sm:items-start justify-center sm:pt-[8vh] p-0 sm:p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setComposeOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Write a confession"
            className="w-full sm:max-w-[580px] bg-surface border border-border rounded-t-[16px] sm:rounded-[14px] p-5 sm:p-6 pb-[calc(20px+env(safe-area-inset-bottom))] max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="font-serif text-[1.6rem] font-normal">
                What are you carrying?
              </h3>
              <button
                type="button"
                onClick={() => setComposeOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-full grid place-items-center text-gray-4 hover:bg-gray-2 hover:text-foreground transition-colors cursor-pointer"
              >
                <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handlePublish} className="space-y-4">
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={1200}
                autoFocus
                placeholder="Write it down. No name, no profile, no one will know."
                className="w-full min-h-[170px] bg-gray-1 border border-border rounded-[6px] p-3.5 font-serif text-[16px] sm:text-[1.25rem] leading-[1.6] placeholder:text-gray-4 focus:outline-none focus:border-accent resize-y"
              />

              {hasCrisisKeywords && (
                <div className="p-3.5 rounded-[6px] bg-background border border-border font-sans text-[0.88rem]">
                  It sounds like tonight is heavy. You&apos;re welcome to write
                  it here, and you can also talk to someone right now:{" "}
                  <Link
                    href="/settings#help"
                    onClick={() => setComposeOpen(false)}
                    className="border-b border-border hover:border-accent"
                  >
                    find support
                  </Link>
                  .
                </div>
              )}

              <div className="space-y-2.5">
                <span className="block font-mono text-[0.72rem] font-medium tracking-[0.14em] uppercase text-gray-4">
                  How does it feel?
                </span>
                <div className="flex flex-wrap gap-2">
                  {MOODS.map((m) => {
                    const selected = mood === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMood(selected ? null : m)}
                        aria-pressed={selected}
                        className={`inline-flex items-center gap-2 h-[34px] px-3.5 rounded-full border font-sans text-[0.85rem] transition-colors cursor-pointer ${
                          selected
                            ? "border-foreground text-foreground bg-gray-1"
                            : "border-border text-foreground/70 hover:text-foreground hover:border-gray-4"
                        }`}
                      >
                        <span
                          className={`w-[9px] h-[9px] rounded-full border-[1.5px] shrink-0 ${MOOD_DOT[m]}`}
                        />
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="flex items-start gap-2.5 font-sans text-[0.88rem] text-foreground/70 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cwEnabled}
                    onChange={(e) => setCwEnabled(e.target.checked)}
                    className="mt-1 accent-accent shrink-0"
                  />
                  <span>
                    Add a content warning{" "}
                    <span className="text-gray-4">
                      (grief, abuse, heavy topics)
                    </span>
                  </span>
                </label>

                {cwEnabled && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={contentWarning}
                      onChange={(e) => setContentWarning(e.target.value)}
                      maxLength={80}
                      placeholder="e.g. grief, loss"
                      className="w-full bg-gray-1 border border-border rounded-[6px] px-3.5 py-2.5 font-sans text-[16px] sm:text-[0.9rem] focus:outline-none focus:border-accent"
                    />
                    <div className="flex flex-wrap gap-2">
                      {CW_SUGGESTIONS.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setContentWarning(tag)}
                          className="h-[34px] px-3.5 rounded-full border border-border font-sans text-[0.82rem] text-foreground/70 hover:text-foreground hover:border-gray-4 transition-colors cursor-pointer"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {submitError && (
                <p className="font-sans text-[0.84rem] text-danger">
                  {submitError}
                </p>
              )}

              <div className="flex items-center justify-between pt-1">
                <span className="font-mono text-[0.75rem] text-gray-4">
                  {body.length} / 1200
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setComposeOpen(false)}
                    className="h-[34px] px-3.5 rounded-full font-sans text-[0.84rem] font-medium text-foreground/70 hover:text-foreground hover:bg-gray-2 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!canSubmit}
                    className="h-[34px] px-4 rounded-full bg-button text-button-text font-sans text-[0.84rem] font-medium hover:opacity-88 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
                  >
                    {submitting ? "Releasing..." : "Release it"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
