"use client";

import React, { useState } from "react";
import {
  Menu, X, Trophy, Calculator, GraduationCap, ShieldAlert, Award,
  Zap, BookOpenCheck, LayoutDashboard, BrainCircuit, CalendarDays, FileText, UserCircle, Users,
} from "lucide-react";

interface MobileFeatureDrawerProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  dueRevisionCount?: number;
}

const GROUPS = [
  {
    label: "Core Prep",
    items: [
      { id: "dashboard", label: "CET Hub", icon: LayoutDashboard, note: "Overview & countdown" },
      { id: "revisions", label: "Smart Revisions", icon: BrainCircuit, note: "1→3→7→21→30→45 day engine" },
      { id: "planner", label: "Daily Planner", icon: CalendarDays, note: "Schedule sessions" },
      { id: "study-logs", label: "Study Logs", icon: BookOpenCheck, note: "Hours & PYQs" },
    ],
  },
  {
    label: "Knowledge Tools",
    items: [
      { id: "flashcards", label: "Formula Flashcards", icon: Zap, note: "Built-in + your cards" },
      { id: "notes", label: "Chapter Notes", icon: FileText, note: "Formula & shortcut bank" },
    ],
  },
  {
    label: "Performance & Analysis",
    items: [
      { id: "mock-tests", label: "Mock Tests (200m)", icon: Trophy, note: "PCM score tracker" },
      { id: "predictor", label: "COEP/VJTI Predictor", icon: Calculator, note: "Cutoff calculator" },
      { id: "syllabus", label: "Syllabus Mastery", icon: GraduationCap, note: "Class 11 & 12 status" },
    ],
  },
  {
    label: "Discipline",
    items: [
      { id: "detox", label: "Phone Lock & Detox", icon: ShieldAlert, note: "Focus timer & tracker" },
      { id: "partner", label: "Duo Mode / Partner", icon: Users, note: "Sync with a friend" },
      { id: "report", label: "Weekly Report", icon: Award, note: "PDF/mentor share" },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "profile", label: "My Profile", icon: UserCircle, note: "Edit profile, achievements, logout" },
    ],
  },
];

export default function MobileFeatureDrawer({ activeTab, setActiveTab, dueRevisionCount = 0 }: MobileFeatureDrawerProps) {
  const [open, setOpen] = useState(false);

  const choose = (id: string) => { setActiveTab(id); setOpen(false); };

  return (
    <>
      <button onClick={() => setOpen(true)} className="fixed right-3 top-[18px] z-50 flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-700 bg-slate-900/95 text-slate-200 shadow-xl backdrop-blur-md lg:hidden" title="All features">
        <Menu className="h-5 w-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute right-0 top-0 h-full w-[88vw] max-w-xs overflow-y-auto border-l border-slate-800 bg-slate-950 p-4 shadow-2xl animate-in slide-in-from-right duration-200" onClick={e => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-black text-white">All Features</h3>
                <p className="text-[11px] text-slate-500">Full CETPulse navigation</p>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-xl bg-slate-900 p-2 text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            <div className="space-y-5">
              {GROUPS.map(group => (
                <div key={group.label}>
                  <div className="text-[10px] font-black uppercase tracking-wider text-slate-600 mb-2 px-1">{group.label}</div>
                  <div className="grid gap-1.5">
                    {group.items.map(item => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      return (
                        <button key={item.id} onClick={() => choose(item.id)} className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-all ${active ? "border-indigo-500/60 bg-indigo-500/15 text-white" : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"}`}>
                          <div className={`rounded-xl p-1.5 ${active ? "bg-indigo-500/20 text-indigo-300" : "bg-slate-950 text-slate-500"}`}><Icon className="h-4 w-4" /></div>
                          <div>
                            <div className="text-xs font-bold">{item.label}</div>
                            <div className="text-[10px] text-slate-500">{item.note}</div>
                          </div>
                          {item.id === "revisions" && dueRevisionCount > 0 && (
                            <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-black text-white animate-pulse">{dueRevisionCount}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
