"use client";

import React from "react";
import { Flame, Target, Sparkles, RefreshCw, LogOut, User as UserIcon } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  studentType: string;
  targetCollege: string;
  targetPercentile: string;
  dailyTargetHours: number;
  currentStreak: number;
  focusScore: number;
  totalStudyHours: number;
}

interface AuthUserType {
  uid: string;
  email: string;
  name: string;
  picture: string;
}

interface HeaderProps {
  currentUser: User | null;
  onOpenProfile: () => void;
  onRefreshData: () => void;
  isRefreshing?: boolean;
  authUser?: AuthUserType | null;
  onSignOut?: () => Promise<void>;
}

export default function Header({
  currentUser,
  onOpenProfile,
  onRefreshData,
  isRefreshing = false,
  authUser,
  onSignOut,
}: HeaderProps) {
  if (!currentUser) {
    return (
      <header className="h-16 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center space-x-2 animate-pulse">
          <div className="w-8 h-8 rounded-full bg-slate-800" />
          <div className="w-32 h-5 rounded bg-slate-800" />
        </div>
      </header>
    );
  }

  const isDropper = currentUser.studentType === "dropper";

  const handleSignOut = async () => {
    if (!onSignOut) return;
    if (!confirm("Log out of CETPulse?")) return;
    await onSignOut();
    window.location.href = "/login";
  };

  return (
    <header className="h-16 border-b border-slate-800/80 bg-slate-900/80 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Left: avatar → profile */}
      <button
        onClick={onOpenProfile}
        className="flex items-center space-x-3 p-1.5 -ml-1.5 rounded-xl hover:bg-slate-800/80 transition-all border border-transparent hover:border-slate-700 group"
        title="Open My Profile"
      >
        <div className="relative">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-10 h-10 rounded-full object-cover border-2 border-indigo-500/50 group-hover:border-indigo-400 transition-colors bg-slate-800"
          />
          <span className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-slate-900 ${isDropper ? "bg-amber-400" : "bg-emerald-400"}`} />
        </div>
        <div className="text-left hidden sm:block">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-sm text-white group-hover:text-indigo-300 transition-colors">
              {currentUser.name}
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold uppercase tracking-wider ${isDropper ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"}`}>
              {isDropper ? "Dropper" : "Fresher"}
            </span>
          </div>
          <div className="flex items-center text-xs text-slate-400 space-x-1.5 mt-0.5">
            <Target className="w-3 h-3 text-indigo-400" />
            <span className="truncate max-w-[200px]">
              {currentUser.targetCollege.split(" - ")[0]} ({currentUser.targetPercentile}%ile)
            </span>
          </div>
        </div>
      </button>

      {/* Right: streak, focus, profile, refresh, logout */}
      <div className="flex items-center space-x-2 pr-12 lg:pr-0">
        <div className="flex items-center space-x-1.5 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-full text-amber-400 font-bold text-xs shadow-sm">
          <Flame className="w-4 h-4 fill-amber-400" />
          <span className="hidden xs:inline">{currentUser.currentStreak} Day</span>
          <span className="xs:hidden">{currentUser.currentStreak}</span>
        </div>

        <div className="hidden md:flex items-center space-x-1.5 bg-indigo-500/10 border border-indigo-500/30 px-3 py-1.5 rounded-full text-indigo-300 font-semibold text-xs">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Focus {currentUser.focusScore}/100</span>
        </div>

        <button
          onClick={onOpenProfile}
          className="hidden sm:flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors"
        >
          <UserIcon className="w-4 h-4 text-indigo-400" />
          <span>My Profile</span>
        </button>

        <button
          onClick={onRefreshData}
          disabled={isRefreshing}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 transition-colors disabled:opacity-50"
          title="Refresh Data"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-indigo-400" : ""}`} />
        </button>

        {authUser && onSignOut && (
          <button
            onClick={handleSignOut}
            className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/50 text-slate-400 hover:text-rose-400 border border-slate-700 transition-colors"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
}
