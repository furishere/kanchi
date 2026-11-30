import LeftSidebar from "@/components/sidebar/LeftSidebar";
import RightSidebar from "@/components/sidebar/RightSidebar";
import React from "react";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)_300px]">
      <LeftSidebar />

      <main className="min-w-0 pb-24 md:pb-16">{children}</main>

      <div className="hidden lg:block">
        <RightSidebar />
      </div>
    </div>
  );
}
