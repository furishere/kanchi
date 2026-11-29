import LeftSidebar from "@/components/sidebar/LeftSidebar";
import RightSidebar from "@/components/sidebar/RightSidebar";
import React from "react";

export default function HomeLayout({
    children
}: {
    children : React.ReactNode
}){
    return <div className="flex h-screen overflow-hidden">
    <div className="flex-1 border border-border p-[1rem] hidden md:block">
      <LeftSidebar />
    </div>
      <div className="flex-[1.9] overflow-y-auto scrollbar-none">
        {children}
      </div>
      
      <div className="flex-[1.2] p-[1rem] hidden md:block">
        <RightSidebar />
      </div>
    </div>
}