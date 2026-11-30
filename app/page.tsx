"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MOODS, MOOD_DOT, Mood, PostItem, applyTheme, initTheme } from "@/lib/kanchi-ui";

const FALLBACK_CARDS: Array<{
  id: string;
  body: string;
  mood: Mood;
  feltCount: number;
}> = [
  {
    id: "f1",
    body: "I rehearse phone calls in the shower. By the time I'm dressed I've used up everything I had.",
    mood: "anxious" as const,
    feltCount: 301,
  },
  {
    id: "f2",
    body: "Three hundred and twelve days. I didn't tell anyone. I just wanted to say it quietly: I'm still here.",
    mood: "hopeful" as const,
    feltCount: 389,
  },
  {
    id: "f3",
    body: "A stranger held my bag for twenty minutes when I started crying and never once looked at me.",
    mood: "grateful" as const,
    feltCount: 176,
  },
];

export default function LandingPage() {
  const [dark, setDark] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [wallPosts, setWallPosts] = useState(FALLBACK_CARDS);

  useEffect(() => {
    setDark(initTheme());
    fetch("/api/auth/me", { credentials: "include" })
      .then((r) => {
        if (r.ok) setLoggedIn(true);
      })
      .catch(() => {});

    fetch("/api/explore?sort=trending&limit=3", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.posts) && d.posts.length > 0) {
          setWallPosts(
            (d.posts as PostItem[]).slice(0, 3).map((p) => ({
              id: p.id,
              body: p.body,
              mood: p.mood,
              feltCount: p.feltCount,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    applyTheme(next, true);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-background/88 backdrop-blur-md border-b border-gray-2">
        <div className="max-w-[1080px] mx-auto px-4 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="font-serif text-[1.5rem] sm:text-[1.7rem] tracking-[-0.01em] inline-flex items-baseline gap-0.5"
          >
            kanchi<span className="not-italic">.</span>
          </Link>

          <nav className="hidden md:flex gap-7 font-sans text-[0.9rem] text-foreground/70">
            <a href="#how" className="hover:text-foreground transition-colors">
              About
            </a>
            <a href="#moods" className="hover:text-foreground transition-colors">
              Moods
            </a>
            <Link href="/explore" className="hover:text-foreground transition-colors">
              Read
            </Link>
          </nav>

          <div className="flex items-center gap-2">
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

            {!loggedIn && (
              <Link
                href="/login"
                className="hidden min-[380px]:inline-flex items-center justify-center h-[34px] px-3.5 rounded-full font-sans text-[0.84rem] font-medium text-foreground/70 hover:text-foreground hover:bg-surface transition-colors"
              >
                Log in
              </Link>
            )}

            <Link
              href={loggedIn ? "/home" : "/signup-register"}
              className="inline-flex items-center justify-center h-[34px] px-4 rounded-full bg-button text-button-text font-sans text-[0.84rem] font-medium hover:opacity-88 transition-opacity"
            >
              {loggedIn ? "Open app" : "Join"}
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="max-w-[1080px] mx-auto px-4 sm:px-5 pt-14 pb-12 md:pt-24 md:pb-18">
          <p className="font-mono text-[0.72rem] font-medium tracking-[0.14em] uppercase text-gray-4">
            <span className="inline-block w-[7px] h-[7px] rounded-full bg-accent mr-2 animate-live-dot" />
            Quiet, anonymous confessions
          </p>

          <h1 className="font-serif font-normal tracking-[-0.01em] leading-[1.05] text-[clamp(2.4rem,7vw,5rem)] max-w-[14ch] mt-6">
            Say it here. <em className="italic">Nobody</em> will know it was
            you.
          </h1>

          <p className="font-serif text-[1.125rem] text-foreground/70 max-w-[52ch] mt-7 leading-[1.6]">
            Kanchi is a quiet, anonymous place for the things you carry and
            can&apos;t say out loud. No email. No followers. No performance. Just
            people who understand.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href={loggedIn ? "/home" : "/signup-register"}
              className="inline-flex items-center justify-center h-[42px] px-5 rounded-full bg-button text-button-text font-sans text-[0.92rem] font-medium hover:opacity-88 transition-opacity w-full sm:w-auto"
            >
              {loggedIn ? "Go to your feed" : "Write your first confession"}
            </Link>
            <Link
              href="/explore"
              className="inline-flex items-center justify-center h-[42px] px-5 rounded-full border border-border font-sans text-[0.92rem] font-medium hover:border-gray-4 transition-colors w-full sm:w-auto"
            >
              Read what others wrote
            </Link>
          </div>
        </section>

        {/* Staggered Confession Wall */}
        <section
          aria-label="Recent confessions"
          className="max-w-[1080px] mx-auto px-4 sm:px-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            {wallPosts.map((item, idx) => (
              <article
                key={item.id}
                className={`bg-surface border border-gray-2 rounded-[10px] p-6 flex flex-col justify-between gap-7 min-h-[210px] ${
                  idx === 1 ? "md:mt-8" : idx === 2 ? "md:mt-16" : ""
                }`}
              >
                <p className="font-serif text-[1.3rem] leading-[1.4] line-clamp-5">
                  {item.body}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-[0.72rem] tracking-[0.06em] text-foreground/75">
                    <span
                      className={`w-[9px] h-[9px] rounded-full border-[1.5px] ${MOOD_DOT[item.mood]}`}
                    />
                    {item.mood}
                  </span>
                  <span className="font-mono text-[0.8rem] text-gray-4">
                    {item.feltCount} felt this
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section
          id="how"
          className="max-w-[1080px] mx-auto px-4 sm:px-5 mt-20 md:mt-28"
        >
          <p className="font-mono text-[0.72rem] font-medium tracking-[0.14em] uppercase text-gray-4">
            How it works
          </p>
          <h2 className="font-serif font-normal text-[clamp(1.8rem,4.5vw,3rem)] leading-[1.05] mt-4 mb-10 max-w-[16ch]">
            Built so you can be honest.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-border">
            {[
              {
                no: "01",
                title: "Truly anonymous",
                desc: "Sign up with just a username and password. Your username is never shown, and every confession gets a fresh random name.",
              },
              {
                no: "02",
                title: "Feel, don't perform",
                desc: 'People can say "I feel this" or send warmth. That\'s it. No rankings, no follower counts.',
              },
              {
                no: "03",
                title: "Held with care",
                desc: "Anyone can report a post. Heavy topics sit behind a content warning you choose to open. Hard moments get resources, not judgment.",
              },
            ].map((f, i) => (
              <div
                key={f.no}
                className={`py-8 md:pr-7 ${
                  i > 0 ? "md:pl-7 border-t md:border-t-0" : ""
                } ${i < 2 ? "md:border-r" : ""} border-gray-2`}
              >
                <span className="font-mono text-[0.72rem] font-medium tracking-[0.1em] text-gray-4">
                  {f.no}
                </span>
                <h3 className="font-serif font-normal text-[1.5rem] mt-3.5 mb-2">
                  {f.title}
                </h3>
                <p className="font-sans text-[0.94rem] text-foreground/70 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Mood chips */}
        <section
          id="moods"
          className="max-w-[1080px] mx-auto px-4 sm:px-5 mt-20 md:mt-28"
        >
          <p className="font-mono text-[0.72rem] font-medium tracking-[0.14em] uppercase text-gray-4">
            How does it feel today?
          </p>
          <div className="flex flex-wrap gap-2 mt-5">
            {MOODS.map((m) => (
              <Link
                key={m}
                href={`/explore?mood=${m}`}
                className="inline-flex items-center gap-2 h-[34px] px-3.5 border border-border rounded-full font-sans text-[0.85rem] text-foreground/70 hover:text-foreground hover:border-gray-4 transition-colors"
              >
                <span
                  className={`w-[9px] h-[9px] rounded-full border-[1.5px] ${MOOD_DOT[m]}`}
                />
                {m}
              </Link>
            ))}
          </div>
        </section>

        {/* CTA Band */}
        <section className="max-w-[1080px] mx-auto px-4 sm:px-5 mt-20 md:mt-28">
          <div className="text-center py-14 sm:py-24 px-5 border border-border rounded-[16px] bg-[radial-gradient(ellipse_at_50%_120%,var(--gray-2),transparent_60%)]">
            <h2 className="font-serif font-normal text-[clamp(1.8rem,4.5vw,3rem)] leading-[1.05]">
              You don&apos;t have to carry it <em className="italic">alone</em>.
            </h2>
            <p className="font-serif text-[1.125rem] text-foreground/70 max-w-[52ch] mx-auto mt-5 mb-8">
              It takes a minute to join, and nobody will ever see who you are.
            </p>
            <Link
              href={loggedIn ? "/home" : "/signup-register"}
              className="inline-flex items-center justify-center h-[42px] px-6 rounded-full bg-button text-button-text font-sans text-[0.92rem] font-medium hover:opacity-88 transition-opacity"
            >
              {loggedIn ? "Open Kanchi" : "Join Kanchi"}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-2 mt-20 py-10 text-gray-4 font-sans text-[0.85rem]">
        <div className="max-w-[1080px] mx-auto px-4 sm:px-5 flex flex-wrap justify-between gap-8">
          <div className="space-y-2">
            <div className="font-serif text-[1.7rem] text-foreground leading-none">
              kanchi.
            </div>
            <p>Say it here. Nobody will know it was you.</p>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-3 items-center">
            <Link href="/explore" className="hover:text-foreground">
              Explore
            </Link>
            <Link href="/login" className="hover:text-foreground">
              Log in
            </Link>
            <Link href="/signup-register" className="hover:text-foreground">
              Join
            </Link>
            <Link href="/settings#help" className="hover:text-foreground">
              Get help
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
