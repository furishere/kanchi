
"use client";

import { useState } from "react";
import Heading from "@/components/Heading";

type Tab = "Your confessions" | "Saved" | "Your moods";

interface TabItem {
  id: Tab;
  label: string;
}

const tabs: TabItem[] = [
  {
    id: "Your confessions",
    label: "Your confessions",
  },
  {
    id: "Saved",
    label: "Saved",
  },
  {
    id: "Your moods",
    label: "Your moods",
  },
];

export default function Profile() {
  const [activeTab, setActiveTab] = useState<Tab>("Your confessions");

  return (
    <div>
      <div>
        <Heading text="Profile" />
      </div>

      <div>@paper_moth</div>

      <div>
        Only you can see this page. Other people never see your username or
        your history.
      </div>

      <div>
        <div>
          <span>3</span>
          <span>confessions</span>
        </div>

        <div>
          <span>690</span>
          <span>times someone felt this</span>
        </div>

        <div>
          <span>2</span>
          <span>replies given</span>
        </div>
      </div>

      <div className="flex border-b border-b-border">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 text-center font-medium transition-colors ${
                isActive
                  ? "border-b-2 border-blue-500 text-blue-600"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-4">
        {activeTab === "Your confessions" && (
          <div>
            <p>Your posts will appear here.</p>
          </div>
        )}

        {activeTab === "Saved" && (
          <div>
            <p>Your saved posts will appear here.</p>
          </div>
        )}

        {activeTab === "Your moods" && (
          <div>
            <p>Your moods will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
