import React from "react";

export default function StatusTabs({ tabs, activeTab, setActiveTab, counts }) {
  if (!tabs || !counts) return null;

  return (
    <div className="flex gap-8 border-b border-dark/10 mb-10 font-sans">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`pb-4 px-2 text-sm font-bold transition-all relative cursor-pointer ${
            activeTab === tab.id ? "text-dark" : "text-primary/50 hover:text-primary"
          }`}
        >
          {tab.label}
          <span className="ml-2 px-2 py-0.5 bg-[#F3F3F3] rounded-md text-[10px] text-primary/60 font-mono">
            {counts[tab.id] || 0}
          </span>
          {activeTab === tab.id && (
            <div className="absolute bottom-0 left-0 w-full h-1 bg-dark rounded-t-full animate-in slide-in-from-bottom-1" />
          )}
        </button>
      ))}
    </div>
  );
}