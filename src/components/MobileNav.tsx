"use client";

import React from "react";
import { LayoutDashboard, BrainCircuit, CalendarDays, FileText } from "lucide-react";

interface MobileNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  dueRevisionCount?: number;
}

export default function MobileNav({ activeTab, setActiveTab, dueRevisionCount = 0 }: MobileNavProps) {
  const NAV = [
    { id: "dashboard", label: "Hub", icon: LayoutDashboard },
    { id: "revisions", label: "Revise", icon: BrainCircuit, badge: dueRevisionCount },
    { id: "planner", label: "Plan", icon: CalendarDays },
    { id: "notes", label: "Notes", icon: FileText },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-4 bg-slate-900/95 px-2 py-2 backdrop-blur-md border-t border-slate-800 lg:hidden">
      {NAV.map(item => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button key={item.id} onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center rounded-2xl py-2 relative transition-colors ${isActive ? "bg-indigo-500/15 text-indigo-300 font-bold" : "text-slate-400 hover:text-slate-200"}`}>
            <div className="relative">
              <Icon className="w-5 h-5" />
              {item.badge ? (
                <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-[9px] font-extrabold min-w-4 h-4 px-1 rounded-full flex items-center justify-center animate-pulse">{item.badge}</span>
              ) : null}
            </div>
            <span className="text-[10px] mt-1">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
