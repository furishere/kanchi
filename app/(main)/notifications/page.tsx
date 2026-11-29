"use client"
import React, { useState } from 'react';

type Tab = 'posts' | 'reposts' | 'likes';

export default function ProfileTabs() {
  const [activeTab, setActiveTab] = useState<Tab>('posts');

  const tabs: { id: Tab; label: string }[] = [
    { id: 'posts', label: 'Posts' },
    { id: 'reposts', label: 'Reposts' },
    { id: 'likes', label: 'Likes' },
  ];

  return (
    <div className="w-full max-w-xl mx-auto">
      {/* Top Navigation Bar (stays fixed in place) */}
      <div className="flex border-b border-gray-200">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 text-center font-medium transition-colors ${
                isActive
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Bottom Dynamic Content */}
      <div className="p-4">
        {activeTab === 'posts' && (
          <div>
            <p>Your Posts will appear here.</p>
          </div>
        )}

        {activeTab === 'reposts' && (
          <div>
            <p>Your Reposts will appear here.</p>
          </div>
        )}

        {activeTab === 'likes' && (
          <div>
            <p>Your Likes will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}