export type Mood =
  | "lonely"
  | "anxious"
  | "hopeful"
  | "grateful"
  | "angry"
  | "numb"
  | "heartbroken"
  | "relieved";

export const MOODS: Mood[] = [
  "lonely",
  "anxious",
  "hopeful",
  "grateful",
  "angry",
  "numb",
  "heartbroken",
  "relieved",
];

// Monochrome mood dot styles matching the Kanchi HTML prototype
export const MOOD_DOT: Record<Mood, string> = {
  lonely: "bg-gray-4 border-gray-4",
  anxious: "bg-transparent border-foreground",
  hopeful: "bg-foreground border-foreground",
  grateful: "bg-transparent border-gray-4",
  angry:
    "bg-gradient-to-r from-foreground from-50% to-transparent to-50% border-foreground",
  numb: "bg-gray-3 border-gray-3",
  heartbroken:
    "bg-gradient-to-r from-gray-4 from-50% to-transparent to-50% border-gray-4",
  relieved: "bg-transparent border-gray-3",
};

export const MOOD_TAGLINE: Record<Mood, string> = {
  lonely: "You are not the only one awake.",
  anxious: "Breathe. Then say it out loud.",
  hopeful: "Small light, still counts.",
  grateful: "Say thank you somewhere.",
  angry: "It is allowed to be loud here.",
  numb: "Flat days happen. Write one down.",
  heartbroken: "We will sit with you.",
  relieved: "Finally, exhale.",
};

export interface PostItem {
  id: string;
  body: string;
  mood: Mood;
  contentWarning: string | null;
  status?: "VISIBLE" | "HIDDEN" | "REMOVED";
  feltCount: number;
  warmCount: number;
  replyCount: number;
  createdAt: string;
  savedCount?: number;
  isSaved?: boolean;
  shouldBlur?: boolean;
  isOwner?: boolean;
}

export interface CommentItem {
  id: string;
  postId: string;
  parentId: string | null;
  body: string;
  status: "VISIBLE" | "HIDDEN" | "REMOVED";
  createdAt: string;
  isOwner?: boolean;
}

const ADJ = [
  "Quiet",
  "Paper",
  "Slow",
  "Amber",
  "Grey",
  "Salt",
  "Late",
  "Cold",
  "Pale",
  "Still",
  "Brass",
  "Soft",
  "Dim",
  "Warm",
  "Faded",
  "Hollow",
];
const NOUN = [
  "Fox",
  "Moth",
  "River",
  "Wren",
  "Heron",
  "Lamp",
  "Rain",
  "Tea",
  "Lantern",
  "Water",
  "Key",
  "Owl",
  "Moon",
  "Fern",
  "Ember",
  "Tide",
];

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function anonName(seed: string): string {
  const h = hashString(seed);
  return `${ADJ[h % 16]} ${NOUN[(h >>> 7) % 16]}`;
}

export function anonInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function timeAgo(dateInput: string | Date): string {
  const m = Math.floor((Date.now() - new Date(dateInput).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h}h ago` : `${Math.floor(h / 24)}d ago`;
}

export const REPORT_REASONS = [
  {
    value: "harm",
    title: "Harmful content",
    desc: "Methods or encouragement for hurting yourself or others.",
  },
  {
    value: "hate",
    title: "Hate or harassment",
    desc: "Targets a person or a group.",
  },
  {
    value: "identifying",
    title: "Identifies someone",
    desc: "Names, contact details, workplaces or other identifying details.",
  },
  {
    value: "spam",
    title: "Spam or promotion",
    desc: "Ads, links or selling.",
  },
  {
    value: "other",
    title: "Something else",
    desc: "It doesn't fit the others.",
  },
] as const;

export function applyTheme(dark: boolean, persist = true) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", dark);
  if (persist) {
    try {
      localStorage.setItem("kanchi-theme", dark ? "dark" : "light");
    } catch {
      // ignore
    }
  }
}

export function initTheme(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const saved = localStorage.getItem("kanchi-theme");
    const dark =
      saved !== null
        ? saved === "dark"
        : window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
    applyTheme(dark, false);
    return dark;
  } catch {
    return false;
  }
}

