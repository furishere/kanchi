"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { applyTheme, initTheme } from "@/lib/kanchi-ui";

export default function SignupPage() {
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [agreed, setAgreed] = useState(false);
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

  const strength = (() => {
    let s = 0;
    if (password.length >= 8) s++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) s++;
    if (/\d/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password) || password.length >= 14) s++;
    return s;
  })();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const clean = username.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(clean)) {
      setError("Use 3–20 lowercase letters, numbers or underscores.");
      return;
    }
    if (password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    if (!agreed) {
      setError("Please confirm you are 18 or older to continue.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username: clean, password }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.message || "Could not create account.");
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
              Join, quietly.
            </h1>
            <p className="text-foreground/70">
              Pick a username and password. We don&apos;t ask for your email,
              and your username is never shown next to what you write.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-1.5">
              <label
                htmlFor="reg-username"
                className="font-sans text-[0.82rem] text-foreground/70"
              >
                Username
              </label>
              <input
                id="reg-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="quiet_fox_42"
                className="w-full bg-gray-1 border border-border rounded-[6px] px-3.5 py-3 font-sans text-[16px] sm:text-[0.95rem] focus:outline-none focus:border-accent"
              />
              <span className="font-sans text-[0.78rem] text-gray-4">
                3–20 letters, numbers or underscores. Only used to sign in.
              </span>
            </div>

            <div className="grid gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="reg-password"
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
                id="reg-password"
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className="w-full bg-gray-1 border border-border rounded-[6px] px-3.5 py-3 font-sans text-[16px] sm:text-[0.95rem] focus:outline-none focus:border-accent"
              />
              <div className="h-[3px] rounded-[3px] bg-border overflow-hidden mt-1">
                <div
                  className="h-full bg-accent transition-all duration-200"
                  style={{ width: `${strength * 25}%` }}
                />
              </div>
              <span className="font-mono text-[0.72rem] text-gray-4 min-h-[1em]">
                {["", "Weak", "Okay", "Good", "Strong"][strength]}
              </span>
            </div>

            <div className="grid gap-1.5">
              <label
                htmlFor="reg-confirm"
                className="font-sans text-[0.82rem] text-foreground/70"
              >
                Confirm password
              </label>
              <input
                id="reg-confirm"
                type={showPw ? "text" : "password"}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                placeholder="••••••••"
                className="w-full bg-gray-1 border border-border rounded-[6px] px-3.5 py-3 font-sans text-[16px] sm:text-[0.95rem] focus:outline-none focus:border-accent"
              />
            </div>

            <label className="flex items-start gap-2.5 font-sans text-[0.88rem] text-foreground/70 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-1 accent-accent shrink-0"
              />
              <span>
                I am 18 or older, and I&apos;ve read the community guidelines.
              </span>
            </label>

            {error && (
              <p className="font-sans text-[0.82rem] text-danger">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-[44px] rounded-full bg-button text-button-text font-sans text-[0.92rem] font-medium hover:opacity-88 disabled:opacity-45 transition-opacity cursor-pointer"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="font-sans text-[0.85rem] text-foreground/70">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-foreground border-b border-border hover:border-accent"
            >
              Log in
            </Link>
          </p>
        </div>
      </section>

      <aside
        aria-hidden="true"
        className="hidden md:flex bg-surface border-l border-gray-2 items-end p-14 relative overflow-hidden"
      >
        <span className="absolute w-[340px] h-[340px] rounded-full bg-gray-3 opacity-35 blur-[80px] -top-20 -right-14" />
        <span className="absolute w-[260px] h-[260px] rounded-full bg-gray-4 opacity-18 blur-[80px] bottom-[20%] -left-20" />
        <blockquote className="font-serif text-[clamp(1.6rem,2.6vw,2.3rem)] leading-[1.25] max-w-[20ch] relative z-10">
          &ldquo;I didn&apos;t know how much I needed to say it until I
          did.&rdquo;
          <small className="block mt-5 font-mono text-[0.72rem] tracking-[0.1em] uppercase text-gray-4">
            Anonymous · relieved
          </small>
        </blockquote>
      </aside>
    </div>
  );
}
