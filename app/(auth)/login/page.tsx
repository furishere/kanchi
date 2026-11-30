"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { applyTheme, initTheme } from "@/lib/kanchi-ui";

export default function LoginPage() {
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDark(initTheme());
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    applyTheme(next, true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const clean = username.trim().toLowerCase();
    if (!clean || !password) {
      setError("Enter your username and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username: clean, password }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.message || "Invalid username or password.");
        return;
      }

      router.push("/home");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-background text-foreground relative">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle dark mode"
        className="fixed top-4 right-4 z-20 w-9 h-9 rounded-full grid place-items-center text-gray-4 hover:bg-surface hover:text-foreground transition-colors cursor-pointer"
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

      <section className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="w-full max-w-[380px] mx-auto space-y-7">
          <Link
            href="/"
            className="font-serif text-[1.7rem] tracking-[-0.01em] inline-flex items-baseline gap-0.5"
          >
            kanchi<span className="not-italic">.</span>
          </Link>

          <div className="space-y-2">
            <h1 className="font-serif font-normal text-[clamp(2.1rem,8vw,2.6rem)] leading-[1.05]">
              Welcome back.
            </h1>
            <p className="text-foreground/70">Pick up where you left off.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-2">
              <label
                htmlFor="login-username"
                className="font-sans text-[0.82rem] text-foreground/70"
              >
                Username
              </label>
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="your_username"
                className="w-full bg-gray-1 border border-border rounded-[6px] px-3.5 py-3 font-sans text-[16px] sm:text-[0.95rem] focus:outline-none focus:border-accent"
              />
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="font-sans text-[0.82rem] text-foreground/70"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="font-sans text-[0.8rem] text-gray-4 hover:text-foreground cursor-pointer"
                >
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id="login-password"
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full bg-gray-1 border border-border rounded-[6px] px-3.5 py-3 font-sans text-[16px] sm:text-[0.95rem] focus:outline-none focus:border-accent"
              />
            </div>

            {error && (
              <p className="font-sans text-[0.82rem] text-danger">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-[44px] rounded-full bg-button text-button-text font-sans text-[0.92rem] font-medium hover:opacity-88 disabled:opacity-45 transition-opacity cursor-pointer"
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <div className="space-y-2">
            <p className="font-sans text-[0.85rem] text-foreground/70">
              New here?{" "}
              <Link
                href="/signup-register"
                className="text-foreground border-b border-border hover:border-accent"
              >
                Create an account
              </Link>
            </p>
            <p className="font-sans text-[0.78rem] text-gray-4">
              Kanchi stores no email, so passwords can&apos;t be reset by email.
              Keep yours somewhere safe.
            </p>
          </div>
        </div>
      </section>

      <aside
        aria-hidden="true"
        className="hidden md:flex bg-surface border-l border-gray-2 items-end p-14 relative overflow-hidden"
      >
        <span className="absolute w-[340px] h-[340px] rounded-full bg-gray-3 opacity-35 blur-[80px] -top-20 -right-14" />
        <span className="absolute w-[260px] h-[260px] rounded-full bg-gray-4 opacity-18 blur-[80px] bottom-[20%] -left-20" />
        <blockquote className="font-serif text-[clamp(1.6rem,2.6vw,2.3rem)] leading-[1.25] max-w-[20ch] relative z-10">
          &ldquo;Some things get lighter the moment you say them to no one in
          particular.&rdquo;
          <small className="block mt-5 font-mono text-[0.72rem] tracking-[0.1em] uppercase text-gray-4">
            Anonymous · hopeful
          </small>
        </blockquote>
      </aside>
    </div>
  );
}

