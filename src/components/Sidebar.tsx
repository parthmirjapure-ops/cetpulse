"use client";

import React from "react";
import {
  LayoutDashboard, BrainCircuit, BookOpenCheck, Trophy, GraduationCap,
  ShieldAlert, ChevronRight, Clock, Zap, Calculator, Award, CalendarDays, FileText, UserCircle, Users,
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  dueRevisionCount?: number;
  totalHours?: number;
  studentType?: string;
}

export default function Sidebar({ activeTab, setActiveTab, dueRevisionCount = 0, totalHours = 0, studentType = "dropper" }: SidebarProps) {
  const isDropper = studentType === "dropper";

  const GROUPS = [
    {
      label: "Core Prep",
      items: [
        { id: "dashboard", label: "CET Hub", icon: LayoutDashboard, color: "text-indigo-400" },
        { id: "revisions", label: "Smart Revisions", icon: BrainCircuit, color: "text-rose-400", badge: dueRevisionCount > 0 ? `${dueRevisionCount} Due!` : null, badgeColor: "bg-rose-500 text-white animate-pulse" },
        { id: "planner", label: "Daily Planner", icon: CalendarDays, color: "text-blue-400" },
        { id: "study-logs", label: "Study Logs", icon: BookOpenCheck, color: "text-emerald-400" },
      ],
    },
    {
      label: "Knowledge Tools",
      items: [
        { id: "flashcards", label: "Formula Flashcards", icon: Zap, color: "text-violet-400", badge: "High Yield", badgeColor: "bg-violet-500/20 text-violet-300 border border-violet-500/30" },
        { id: "notes", label: "Chapter Notes Bank", icon: FileText, color: "text-cyan-400" },
      ],
    },
    {
      label: "Performance",
      items: [
        { id: "mock-tests", label: "Mock Tests (200m)", icon: Trophy, color: "text-amber-400", badge: "No Neg", badgeColor: "bg-amber-500/20 text-amber-300 border border-amber-500/30" },
        { id: "predictor", label: "COEP/VJTI Predictor", icon: Calculator, color: "text-indigo-300", badge: "Cutoffs", badgeColor: "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30" },
        { id: "syllabus", label: "Syllabus Mastery", icon: GraduationCap, color: "text-blue-400", badge: "80/20", badgeColor: "bg-blue-500/20 text-blue-300 border border-blue-500/30" },
      ],
    },
    {
      label: "Discipline",
      items: [
        { id: "detox", label: "Phone Lock & Detox", icon: ShieldAlert, color: "text-violet-400" },
        { id: "partner", label: "Duo Mode / Partner", icon: Users, color: "text-pink-400", badge: "Sync", badgeColor: "bg-pink-500/20 text-pink-300 border border-pink-500/30" },
        { id: "report", label: "Weekly Report", icon: Award, color: "text-teal-400" },
      ],
    },
    {
      label: "Account",
      items: [
        { id: "profile", label: "My Profile & Logout", icon: UserCircle, color: "text-pink-400" },
      ],
    },
  ];

  return (
    <aside className="w-60 bg-slate-900 border-r border-slate-800/80 flex flex-col h-screen sticky top-0 shrink-0 hidden lg:flex">
      {/* Brand */}
      <div className="h-16 px-5 flex items-center space-x-3 border-b border-slate-800/80 bg-slate-950/40">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-amber-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Zap className="w-5 h-5 text-white fill-white" />
        </div>
        <div>
          <h1 className="font-extrabold text-white tracking-tight text-lg flex items-center">
            CET<span className="text-indigo-400">Pulse</span>
            <span className="ml-1 text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded font-bold">2027</span>
          </h1>
          <p className="text-[10px] text-slate-400 font-medium -mt-0.5">MHT-CET Full Prep Hub</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
        {GROUPS.map(group => (
          <div key={group.label}>
            <div className="px-3 mb-1.5 text-[10px] font-black uppercase tracking-wider text-slate-600">{group.label}</div>
            <div className="space-y-0.5">
              {group.items.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button key={item.id} onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-xs transition-all group ${isActive ? "bg-gradient-to-r from-indigo-600/20 to-violet-600/10 text-white border border-indigo-500/40 shadow-md" : "text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent"}`}>
                    <div className="flex items-center space-x-2.5 truncate mr-1">
                      <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${isActive ? item.color : "text-slate-500 group-hover:" + item.color}`} />
                      <span className={`truncate ${isActive ? "font-bold text-white" : ""}`}>{item.label}</span>
                    </div>
                    {(item as any).badge ? (
                      <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full shrink-0 ${(item as any).badgeColor || "bg-slate-800 text-slate-300"}`}>{(item as any).badge}</span>
                    ) : isActive ? (
                      <ChevronRight className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Motivational card */}
        <div className={`p-3.5 rounded-2xl border mt-4 ${isDropper ? "bg-amber-950/30 border-amber-500/25" : "bg-emerald-950/30 border-emerald-500/25"}`}>
          <p className="text-[11px] font-bold text-slate-300 leading-relaxed">
            {isDropper ? "🚀 Drop year is your superpower. 10h+ daily gets COEP CSE." : "📚 80% CET = Class 12. Master it & board prep = CET prep!"}
          </p>
          <div className="mt-2.5 flex items-center justify-between text-[10px] font-bold pt-2 border-t border-slate-800 text-slate-500">
            <span className="flex items-center"><Clock className="w-3 h-3 mr-1 text-indigo-400" />Total logged:</span>
            <span className="text-white font-extrabold">{totalHours.toFixed(1)} hrs</span>
          </div>
        </div>
      </div>

      <div className="p-3 border-t border-slate-800/80 bg-slate-950/40 text-center">
        <p className="text-[10px] text-slate-500">No Negative Marking • <span className="text-indigo-400 font-medium">Aim 99.85%ile</span></p>
      </div>
    </aside>
  );
}
