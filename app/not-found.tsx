
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 text-foreground">
        <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
          Seems like this page doesn't exist. Maybe it was moved,
          deleted, or never existed in the first place.
        </p>
    </main>
  );
}
