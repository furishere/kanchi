"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MOODS, MOOD_DOT, Mood, applyTheme, initTheme } from "@/lib/kanchi-ui";

interface SettingsState {
  notifyReplies: boolean;
  notifyReactions: boolean;
  quietHours: { start: string; end: string } | null;
  blurCw: boolean;
  hiddenMoods: Mood[];
}

interface MutedUser {
  mutedUserId: string;
  createdAt: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [username, setUsername] = useState<string>("");
  const [settings, setSettings] = useState<SettingsState>({
    notifyReplies: true,
    notifyReactions: true,
    quietHours: null,
    blurCw: true,
    hiddenMoods: [],
  });
  const [lastQuiet, setLastQuiet] = useState({ start: "23:00", end: "07:00" });
  const [mutedUsers, setMutedUsers] = useState<MutedUser[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  // Delete account modal
  const [delOpen, setDelOpen] = useState(false);
  const [delConfirm, setDelConfirm] = useState("");
  const [delPassword, setDelPassword] = useState("");
  const [delError, setDelError] = useState<string | null>(null);

  useEffect(() => {
    setDark(initTheme());

    async function load() {
      const [meRes, setRes, muteRes] = await Promise.all([
        fetch("/api/auth/me", { credentials: "include" }),
        fetch("/api/settings", { credentials: "include" }),
        fetch("/api/users/muted", { credentials: "include" }),
      ]);

      if (meRes.ok) {
        const d = await meRes.json();
        setUsername(d.user?.username || "");
      }
      if (setRes.ok) {
        const d = await setRes.json();
        if (d.settings) {
          setSettings(d.settings);
          if (d.settings.quietHours) setLastQuiet(d.settings.quietHours);
        }
      }
      if (muteRes.ok) {
        const d = await muteRes.json();
        setMutedUsers(d.mutedUsers ?? []);
      }
    }
    load();
  }, []);

  function showToast(msg: string) {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 2500);
  }

  async function patchSettings(patch: Partial<SettingsState>, msg: string) {
    setSettings((prev) => ({ ...prev, ...patch }));
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(patch),
    });
    if (res.ok) showToast(msg);
  }

  function toggleDark(v: boolean) {
    setDark(v);
    applyTheme(v, true);
  }

  function toggleMood(m: Mood) {
    const exists = settings.hiddenMoods.includes(m);
    const next = exists
      ? settings.hiddenMoods.filter((x) => x !== m)
      : [...settings.hiddenMoods, m];
    patchSettings(
      { hiddenMoods: next },
      next.length ? `Hiding ${next.length} mood(s)` : "Showing all moods"
    );
  }

  async function unmuteUser(id: string) {
    const res = await fetch(`/api/users/${id}/mute`, {
      method: "DELETE",
      credentials: "include",
    });
    if (res.ok) {
      setMutedUsers((prev) => prev.filter((u) => u.mutedUserId !== id));
      showToast("Unmuted");
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword.length < 8) {
      setPwMsg("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwMsg("Passwords don't match.");
      return;
    }
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setPwMsg(data?.message || "Could not update password.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPwMsg("Password updated.");
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    }).catch(() => {});
    router.push("/login");
    router.refresh();
  }

  async function handleDeleteAccount() {
    setDelError(null);
    const res = await fetch("/api/auth/delete-account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ password: delPassword }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setDelError(data?.message || "Could not delete account.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  const Switch = ({
    checked,
    onChange,
  }: {
    checked: boolean;
    onChange: (v: boolean) => void;
  }) => (
    <label className="relative w-[42px] h-6 shrink-0 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10"
      />
      <span
        className={`absolute inset-0 rounded-full transition-colors ${
          checked ? "bg-accent" : "bg-gray-3"
        }`}
      >
        <span
          className={`absolute top-[3px] left-[3px] w-[18px] h-[18px] rounded-full bg-background transition-transform ${
            checked ? "translate-x-[18px]" : ""
          }`}
        />
      </span>
    </label>
  );

  return (
    <div>
      <header className="sticky top-0 z-10 bg-background/88 backdrop-blur-md border-b border-gray-2 h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
        <h1 className="font-serif text-[1.3rem] sm:text-[1.5rem] font-normal">
          Settings
        </h1>
        {statusMsg && (
          <span className="font-sans text-[0.8rem] text-foreground/70 bg-surface border border-border px-3 py-1 rounded-full">
            {statusMsg}
          </span>
        )}
      </header>

      <div className="px-4 sm:px-6">
        <h2 className="font-serif text-[1.4rem] sm:text-[1.5rem] font-normal mt-8 mb-1">
          Appearance
        </h2>
        <div className="flex items-center justify-between gap-4 py-5 border-b border-gray-2">
          <div>
            <h4 className="font-sans font-medium text-[0.95rem]">Dark mode</h4>
            <p className="font-sans text-[0.84rem] text-foreground/70 mt-0.5">
              Easier on the eyes at night. Follows your device until you choose.
            </p>
          </div>
          <Switch checked={dark} onChange={toggleDark} />
        </div>

        <h2 className="font-serif text-[1.4rem] sm:text-[1.5rem] font-normal mt-10 mb-1">
          Notifications
        </h2>
        <div className="flex items-center justify-between gap-4 py-5 border-b border-gray-2">
          <div>
            <h4 className="font-sans font-medium text-[0.95rem]">
              Replies to my confessions
            </h4>
            <p className="font-sans text-[0.84rem] text-foreground/70 mt-0.5">
              Tell me when someone writes back.
            </p>
          </div>
          <Switch
            checked={settings.notifyReplies}
            onChange={(v) =>
              patchSettings({ notifyReplies: v }, v ? "Turned on" : "Turned off")
            }
          />
        </div>

        <div className="flex items-center justify-between gap-4 py-5 border-b border-gray-2">
          <div>
            <h4 className="font-sans font-medium text-[0.95rem]">
              &quot;I feel this&quot; and warmth
            </h4>
            <p className="font-sans text-[0.84rem] text-foreground/70 mt-0.5">
              Gentle, batched summaries. Never one ping per reaction.
            </p>
          </div>
          <Switch
            checked={settings.notifyReactions}
            onChange={(v) =>
              patchSettings(
                { notifyReactions: v },
                v ? "Turned on" : "Turned off"
              )
            }
          />
        </div>

        <div className="flex items-center justify-between gap-4 py-5 border-b border-gray-2">
          <div>
            <h4 className="font-sans font-medium text-[0.95rem]">
              Quiet hours
            </h4>
            <p className="font-sans text-[0.84rem] text-foreground/70 mt-0.5">
              No notifications during these hours.
            </p>
          </div>
          <Switch
            checked={Boolean(settings.quietHours)}
            onChange={(v) => {
              if (!v && settings.quietHours) setLastQuiet(settings.quietHours);
              patchSettings(
                { quietHours: v ? lastQuiet : null },
                v ? "Quiet hours on" : "Quiet hours off"
              );
            }}
          />
        </div>

        {settings.quietHours && (
          <div className="flex flex-wrap gap-4 py-4 border-b border-gray-2 font-sans text-[0.85rem] text-foreground/70">
            <label className="flex items-center gap-2">
              From
              <input
                type="time"
                value={settings.quietHours.start}
                onChange={(e) => {
                  const next = {
                    start: e.target.value,
                    end: settings.quietHours!.end,
                  };
                  setLastQuiet(next);
                  patchSettings({ quietHours: next }, "Quiet hours updated");
                }}
                className="bg-gray-1 border border-border rounded-[6px] px-3 py-1.5"
              />
            </label>
            <label className="flex items-center gap-2">
              To
              <input
                type="time"
                value={settings.quietHours.end}
                onChange={(e) => {
                  const next = {
                    start: settings.quietHours!.start,
                    end: e.target.value,
                  };
                  setLastQuiet(next);
                  patchSettings({ quietHours: next }, "Quiet hours updated");
                }}
                className="bg-gray-1 border border-border rounded-[6px] px-3 py-1.5"
              />
            </label>
          </div>
        )}

        <h2 className="font-serif text-[1.4rem] sm:text-[1.5rem] font-normal mt-10 mb-1">
          What you see
        </h2>
        <div className="flex items-center justify-between gap-4 py-5 border-b border-gray-2">
          <div>
            <h4 className="font-sans font-medium text-[0.95rem]">
              Blur posts with content warnings
            </h4>
            <p className="font-sans text-[0.84rem] text-foreground/70 mt-0.5">
              You choose whether to open them.
            </p>
          </div>
          <Switch
            checked={settings.blurCw}
            onChange={(v) =>
              patchSettings(
                { blurCw: v },
                v
                  ? "Content warnings will be blurred"
                  : "Content warnings will show openly"
              )
            }
          />
        </div>

        <div className="py-5 border-b border-gray-2">
          <h4 className="font-sans font-medium text-[0.95rem]">
            Hide moods I don&apos;t want to see
          </h4>
          <p className="font-sans text-[0.84rem] text-foreground/70 mt-0.5 mb-3">
            Tap any feelings to filter them out of your feed.
          </p>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => {
              const hidden = settings.hiddenMoods.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleMood(m)}
                  className={`inline-flex items-center gap-2 h-[34px] px-3.5 rounded-full border font-sans text-[0.85rem] transition-colors cursor-pointer ${
                    hidden
                      ? "border-foreground text-foreground bg-gray-1"
                      : "border-border text-foreground/70 hover:text-foreground"
                  }`}
                >
                  <span
                    className={`w-[9px] h-[9px] rounded-full border-[1.5px] ${MOOD_DOT[m]}`}
                  />
                  {m}
                </button>
              );
            })}
          </div>
        </div>

        <div className="py-5 border-b border-gray-2">
          <h4 className="font-sans font-medium text-[0.95rem]">Muted people</h4>
          <p className="font-sans text-[0.84rem] text-foreground/70 mt-0.5 mb-2">
            You won&apos;t see their confessions or replies.
          </p>
          {mutedUsers.length === 0 ? (
            <p className="font-sans text-[0.85rem] text-gray-4">
              You haven&apos;t muted anyone.
            </p>
          ) : (
            <div className="divide-y divide-gray-2">
              {mutedUsers.map((u, idx) => (
                <div
                  key={u.mutedUserId}
                  className="flex items-center justify-between py-2.5 font-sans text-[0.85rem]"
                >
                  <span>Muted person {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => unmuteUser(u.mutedUserId)}
                    className="h-[34px] px-3.5 rounded-full border border-border hover:border-gray-4 cursor-pointer"
                  >
                    Unmute
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <h2 className="font-serif text-[1.4rem] sm:text-[1.5rem] font-normal mt-10 mb-1">
          Account
        </h2>
        {username && (
          <p className="font-sans text-[0.85rem] text-foreground/70 py-2">
            Signed in as <b className="font-medium">@{username}</b>
          </p>
        )}

        <form
          onSubmit={handleChangePassword}
          className="space-y-4 py-3 max-w-[420px]"
        >
          <div className="grid gap-1.5">
            <label className="font-sans text-[0.82rem] text-foreground/70">
              Current password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full bg-gray-1 border border-border rounded-[6px] px-3.5 py-2.5 font-sans text-[16px] sm:text-[0.9rem]"
            />
          </div>
          <div className="grid gap-1.5">
            <label className="font-sans text-[0.82rem] text-foreground/70">
              New password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full bg-gray-1 border border-border rounded-[6px] px-3.5 py-2.5 font-sans text-[16px] sm:text-[0.9rem]"
            />
          </div>
          <div className="grid gap-1.5">
            <label className="font-sans text-[0.82rem] text-foreground/70">
              Confirm new password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-gray-1 border border-border rounded-[6px] px-3.5 py-2.5 font-sans text-[16px] sm:text-[0.9rem]"
            />
          </div>
          {pwMsg && (
            <p className="font-sans text-[0.84rem] text-foreground/80">
              {pwMsg}
            </p>
          )}
          <button
            type="submit"
            className="h-[34px] px-4 rounded-full border border-border font-sans text-[0.84rem] font-medium hover:border-gray-4 cursor-pointer"
          >
            Change password
          </button>
        </form>

        <div className="flex items-center justify-between py-5 border-b border-gray-2">
          <h4 className="font-sans font-medium text-[0.95rem]">Log out</h4>
          <button
            type="button"
            onClick={handleLogout}
            className="h-[34px] px-4 rounded-full border border-border font-sans text-[0.84rem] font-medium hover:border-gray-4 cursor-pointer"
          >
            Log out
          </button>
        </div>

        <h2
          id="help"
          className="font-serif text-[1.4rem] sm:text-[1.5rem] font-normal mt-10 mb-3"
        >
          Need support?
        </h2>
        <div className="bg-surface border border-gray-2 rounded-[10px] p-6">
          <p className="text-foreground/70">
            Kanchi is a place to be heard, not a replacement for care. If
            you&apos;re in crisis or thinking about ending your life, please
            reach out to someone who can help right now.
          </p>
          <div className="mt-5 space-y-2.5 font-sans text-[0.9rem]">
            <div className="flex justify-between">
              <span>India — Tele-MANAS</span>
              <span className="font-mono">14416</span>
            </div>
            <div className="flex justify-between">
              <span>India — iCall</span>
              <span className="font-mono">9152987821</span>
            </div>
            <div className="flex justify-between">
              <span>Emergency services</span>
              <span className="font-mono">112</span>
            </div>
          </div>
        </div>

        <h2 className="font-serif text-[1.4rem] sm:text-[1.5rem] font-normal mt-10 mb-1 text-danger">
          Danger zone
        </h2>
        <div className="flex items-center justify-between gap-4 py-5">
          <div>
            <h4 className="font-sans font-medium text-[0.95rem]">
              Delete my account
            </h4>
            <p className="font-sans text-[0.84rem] text-foreground/70 mt-0.5">
              This removes your account and everything you&apos;ve written. It
              can&apos;t be undone.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDelOpen(true)}
            className="h-[34px] px-4 rounded-full border border-danger/40 text-danger font-sans text-[0.84rem] font-medium hover:bg-danger/10 cursor-pointer shrink-0"
          >
            Delete
          </button>
        </div>
      </div>

      {delOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[4px] flex items-end sm:items-start justify-center sm:pt-[8vh] p-0 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDelOpen(false);
          }}
        >
          <div className="w-full sm:max-w-[500px] bg-surface border border-border rounded-t-[16px] sm:rounded-[14px] p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-serif text-[1.6rem] font-normal">
                Delete everything?
              </h3>
              <button
                type="button"
                onClick={() => setDelOpen(false)}
                className="w-9 h-9 rounded-full grid place-items-center text-gray-4 hover:bg-gray-2 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-foreground/70 text-[0.95rem] mb-4">
              All your confessions, replies and settings will be removed
              permanently. Type <b className="text-foreground">{username}</b>{" "}
              and enter your password to confirm.
            </p>
            <div className="space-y-3">
              <input
                type="text"
                value={delConfirm}
                onChange={(e) => setDelConfirm(e.target.value)}
                placeholder={username}
                className="w-full bg-gray-1 border border-border rounded-[6px] px-3.5 py-2.5 font-sans text-[16px] sm:text-[0.9rem]"
              />
              <input
                type="password"
                value={delPassword}
                onChange={(e) => setDelPassword(e.target.value)}
                placeholder="Your password"
                className="w-full bg-gray-1 border border-border rounded-[6px] px-3.5 py-2.5 font-sans text-[16px] sm:text-[0.9rem]"
              />
              {delError && (
                <p className="font-sans text-[0.84rem] text-danger">
                  {delError}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDelOpen(false)}
                  className="h-[34px] px-3.5 rounded-full font-sans text-[0.84rem] text-foreground/70 hover:bg-gray-2 cursor-pointer"
                >
                  Keep my account
                </button>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={
                    delConfirm.trim().toLowerCase() !== username || !delPassword
                  }
                  className="h-[34px] px-4 rounded-full border border-danger/40 text-danger font-sans text-[0.84rem] font-medium disabled:opacity-40 cursor-pointer"
                >
                  Delete forever
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
