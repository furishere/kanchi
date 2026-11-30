import React from "react";

interface LoaderProps {
  label?: string;
}

export default function Loader({ label = "Loading…" }: LoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[45vh] w-full flex flex-col items-center justify-center gap-3.5 py-12 text-center"
    >
      <span
        aria-hidden="true"
        className="w-6 h-6 rounded-full border-2 border-gray-3 border-t-foreground animate-spin"
      />
      <span className="font-serif italic text-[1.05rem] text-gray-4">
        {label}
      </span>
    </div>
  );
}
