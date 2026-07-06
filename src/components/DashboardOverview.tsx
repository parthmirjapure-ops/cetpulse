"use client";

import React, { useState, useEffect } from "react";
import {
  Clock,
  Flame,
  Edit2,
  Save,
  X,
  BrainCircuit,
  Trophy,
  ShieldAlert,
  Target,
  ChevronRight,
  BookOpen,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
  TrendingUp,
  Zap,
} from "lucide-react";

interface DashboardOverviewProps {
  currentUser: any;
  studyLogs: any[];
  revisions: any[];
  mockTests: any[];
  onNavigate: (tab: string) => void;
}

export default function DashboardOverview({
  currentUser,
  studyLogs,
  revisions,
  mockTests,
  onNavigate,
}: DashboardOverviewProps) {
  // Editable exam countdown target
  const defaultExamDateTime = currentUser?.targetExamDateTime || "2027-05-10T09:00";
  const [targetExamDateTime, setTargetExamDateTime] = useState(defaultExamDateTime);
  const [draftExamDateTime, setDraftExamDateTime] = useState(defaultExamDateTime);
  const [isEditingCountdown, setIsEditingCountdown] = useState(false);
  const [isSavingCountdown, setIsSavingCountdown] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0 });

  useEffect(() => {
    const nextTarget = currentUser?.targetExamDateTime || "2027-05-10T09:00";
    setTargetExamDateTime(nextTarget);
    setDraftExamDateTime(nextTarget);
  }, [currentUser?.targetExamDateTime]);

  useEffect(() => {
    const updateCountdown = () => {
      const targetDate = new Date(targetExamDateTime).getTime();
      const now = new Date().getTime();
      const difference = targetDate - now;
      if (Number.isNaN(targetDate) || difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0 });
        return;
      }
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      setTimeLeft({ days, hours, minutes });
    };
    updateCountdown();
    const timer = setInterval(updateCountdown, 60000);
    return () => clearInterval(timer);
  }, [targetExamDateTime]);

  if (!currentUser) return null;

  const isDropper = currentUser.studentType === "dropper";

  // Compute subject breakdown
  const subjectHours: Record<string, number> = { Physics: 0, Chemistry: 0, Mathematics: 0, Biology: 0 };
  studyLogs.forEach((log) => {
    const hours = log.durationMinutes / 60;
    if (subjectHours[log.subject] !== undefined) {
      subjectHours[log.subject] += hours;
    } else {
      subjectHours.Mathematics += hours;
    }
  });

  const totalLogged = Object.values(subjectHours).reduce((a, b) => a + b, 0) || 1;
  const physicsPct = Math.round((subjectHours.Physics / totalLogged) * 100);
  const chemistryPct = Math.round((subjectHours.Chemistry / totalLogged) * 100);
  const mathsPct = 100 - physicsPct - chemistryPct;

  // Best Mock Test
  const bestMock = mockTests.length > 0
    ? [...mockTests].sort((a, b) => b.totalScore - a.totalScore)[0]
    : null;

  // Revisions due today
  const today = new Date().toISOString().split("T")[0];
  const dueTodayCount = revisions.filter((r) => r.status !== "completed" && r.nextRevisionDate <= today).length;

  const handleResetAllData = async () => {
    if (!currentUser?.id) return;
    if (!confirm("Reset all your stats, study logs, revisions, mocks, notes, planner & flashcards to zero? This cannot be undone.")) return;
    const res = await fetch(`/api/users/${currentUser.id}/reset`, { method: "POST" });
    const data = await res.json();
    if (data.success) {
      alert("All stats reset to zero. Refreshing now.");
      window.location.reload();
    } else {
      alert("Reset failed: " + data.error);
    }
  };

  const handleSaveExamDateTime = async () => {
    if (!currentUser?.id || !draftExamDateTime) return;
    setIsSavingCountdown(true);
    try {
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetExamDateTime: draftExamDateTime }),
      });
      const data = await res.json();
      if (data.success) {
        setTargetExamDateTime(draftExamDateTime);
        setIsEditingCountdown(false);
      } else {
        alert("Could not save exam date: " + data.error);
      }
    } catch (error) {
      alert("Could not save exam date. Please try again.");
    } finally {
      setIsSavingCountdown(false);
    }
  };

  const QUOTES = [
    "Rank is rented daily. Pay with today's PYQs. 🔥",
    "COEP doesn't select the smartest — it selects the most consistent.",
    "Every formula you revise today is 1 mark saved in May 2027.",
    "Your competitor just finished a mock. Your move. ⚡",
    "Discipline > Motivation. Show up even on bad days.",
    "200 marks, no negative marking — attempt everything, master speed.",
    "The syllabus doesn't shrink. Your excuses should.",
    "1% better every day = 37x better in a year.",
    "Maths carries 100 marks. Give it 45% of your day.",
    "Toppers revise. Average students re-read. Use the 1-3-7-21 engine!",
  ];
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const todayQuote = QUOTES[dayOfYear % QUOTES.length];

  const formattedExamDate = new Date(targetExamDateTime).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Top Banner: Countdown to MHT-CET 2027 */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-violet-900 to-slate-900 p-6 sm:p-8 border border-indigo-500/30 shadow-2xl">
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center space-x-2 bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>MHT-CET 2027 Accelerator • {isDropper ? "Dropper Mode" : "Fresher Mode"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Targeting {currentUser.targetCollege.split(" - ")[0]}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {isDropper
                ? "Your dedication defines your rank. 200 marks without negative marking means speed + accuracy in Mathematics (100m) is your greatest weapon!"
                : "Master your Class 12 PCM syllabus early! Since 80% of CET questions come from Class 12, every board chapter you study is direct CET preparation."}
            </p>
          </div>

          {/* Editable Countdown Box */}
          <div className="bg-slate-950/80 backdrop-blur-md border border-slate-700/80 rounded-2xl p-4 sm:p-5 shadow-inner shrink-0 min-w-[310px]">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
              <div>
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">Paper countdown target</div>
                <div className="text-xs font-bold text-indigo-300">{formattedExamDate}</div>
              </div>
              <button
                onClick={() => setIsEditingCountdown((v) => !v)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                title="Edit exam date and time"
              >
                {isEditingCountdown ? <X className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
              </button>
            </div>

            {isEditingCountdown ? (
              <div className="space-y-3">
                <input
                  type="datetime-local"
                  value={draftExamDateTime}
                  onChange={(e) => setDraftExamDateTime(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setDraftExamDateTime(targetExamDateTime);
                      setIsEditingCountdown(false);
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-bold hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveExamDateTime}
                    disabled={isSavingCountdown}
                    className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" /> {isSavingCountdown ? "Saving" : "Save"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4 sm:space-x-6">
                <div className="text-center">
                  <div className="text-2xl sm:text-3xl font-black text-indigo-400 font-mono">{timeLeft.days}</div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Days</div>
                </div>
                <div className="text-slate-600 font-bold text-xl">:</div>
                <div className="text-center">
                  <div className="text-2xl sm:text-3xl font-black text-violet-400 font-mono">{timeLeft.hours}</div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Hours</div>
                </div>
                <div className="text-slate-600 font-bold text-xl">:</div>
                <div className="text-center">
                  <div className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">{timeLeft.minutes}</div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Mins</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Daily Motivation Quote */}
      <div className="rounded-2xl border border-violet-500/25 bg-gradient-to-r from-violet-950/40 via-slate-900 to-slate-900 px-5 py-4 flex items-center gap-3 shadow-md">
        <span className="text-2xl shrink-0">💬</span>
        <p className="text-sm sm:text-base font-bold text-violet-200 italic leading-snug">"{todayQuote}"</p>
      </div>

      {/* Quick Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Card 1: Study Hours */}
        <div
          onClick={() => onNavigate("study-logs")}
          className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 hover:border-indigo-500/50 transition-all cursor-pointer group shadow-sm"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Study Hours</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white">
              {currentUser.totalStudyHours.toFixed(1)}
            </span>
            <span className="text-sm font-semibold text-slate-400">hrs</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/80">
            <span>Daily Goal: <strong className="text-white">{currentUser.dailyTargetHours}h</strong></span>
            <span className="text-indigo-400 font-bold flex items-center">View Logs <ChevronRight className="w-3.5 h-3.5" /></span>
          </div>
        </div>

        {/* Card 2: Spaced Repetition Queue */}
        <div
          onClick={() => onNavigate("revisions")}
          className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 hover:border-rose-500/50 transition-all cursor-pointer group shadow-sm"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">1-3-7-21 Revisions</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 group-hover:scale-110 transition-transform">
              <BrainCircuit className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-rose-400">
              {dueTodayCount}
            </span>
            <span className="text-sm font-semibold text-slate-400">topics due</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/80">
            <span className={dueTodayCount > 0 ? "text-rose-400 font-semibold" : "text-emerald-400"}>
              {dueTodayCount > 0 ? "⚠️ Revision Pending!" : "✅ All Clear Today"}
            </span>
            <span className="text-rose-400 font-bold flex items-center">Review Now <ChevronRight className="w-3.5 h-3.5" /></span>
          </div>
        </div>

        {/* Card 3: Best Mock Score */}
        <div
          onClick={() => onNavigate("mock-tests")}
          className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 hover:border-amber-500/50 transition-all cursor-pointer group shadow-sm"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Best PCM Mock</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 group-hover:scale-110 transition-transform">
              <Trophy className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-400">
              {bestMock ? `${bestMock.totalScore}` : "0"}
            </span>
            <span className="text-sm font-semibold text-slate-400">/ 200 marks</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/80">
            <span>Aim: <strong className="text-white">170+</strong> ({currentUser.targetPercentile}%ile)</span>
            <span className="text-amber-400 font-bold flex items-center">Mocks <ChevronRight className="w-3.5 h-3.5" /></span>
          </div>
        </div>

        {/* Card 4: Focus Score & Detox */}
        <div
          onClick={() => onNavigate("detox")}
          className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 hover:border-violet-500/50 transition-all cursor-pointer group shadow-sm"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Phone Detox Score</span>
            <div className="p-2 rounded-xl bg-violet-500/10 text-violet-400 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-violet-400">
              {currentUser.focusScore}
            </span>
            <span className="text-sm font-semibold text-slate-400">/ 100 focus</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/80">
            <span>Locked: <strong className="text-white">{currentUser.distractionLockHoursTotal.toFixed(1)} hrs</strong></span>
            <span className="text-violet-400 font-bold flex items-center">Lock Phone <ChevronRight className="w-3.5 h-3.5" /></span>
          </div>
        </div>
      </div>

      {/* Middle Section: Subject Hours Breakdown & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Subject Study Hours Progress */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-base sm:text-lg text-white">Subject-Wise Study Hours Breakdown</h3>
                <p className="text-xs text-slate-400">MHT-CET PCM balance (Mathematics carries 50% total weightage!)</p>
              </div>
              <button
                onClick={() => onNavigate("study-logs")}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center"
              >
                Detailed Logs <ChevronRight className="w-4 h-4 ml-0.5" />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-4 bg-slate-950 rounded-full overflow-hidden flex my-4 border border-slate-800">
              <div
                style={{ width: `${physicsPct}%` }}
                className="bg-indigo-500 h-full transition-all duration-500"
                title={`Physics: ${subjectHours.Physics.toFixed(1)} hrs`}
              />
              <div
                style={{ width: `${chemistryPct}%` }}
                className="bg-emerald-500 h-full transition-all duration-500"
                title={`Chemistry: ${subjectHours.Chemistry.toFixed(1)} hrs`}
              />
              <div
                style={{ width: `${mathsPct}%` }}
                className="bg-amber-500 h-full transition-all duration-500"
                title={`Mathematics: ${subjectHours.Mathematics.toFixed(1)} hrs`}
              />
            </div>

            {/* Legend & Stats */}
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-indigo-500" />
                  <span className="text-xs font-bold text-slate-300">Physics (50m)</span>
                </div>
                <div className="text-lg font-extrabold text-white mt-1">
                  {subjectHours.Physics.toFixed(1)} <span className="text-xs font-normal text-slate-400">hrs</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{physicsPct}% of time</div>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-xs font-bold text-slate-300">Chemistry (50m)</span>
                </div>
                <div className="text-lg font-extrabold text-white mt-1">
                  {subjectHours.Chemistry.toFixed(1)} <span className="text-xs font-normal text-slate-400">hrs</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{chemistryPct}% of time</div>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <span className="text-xs font-bold text-slate-300">Maths (100m)</span>
                </div>
                <div className="text-lg font-extrabold text-white mt-1">
                  {subjectHours.Mathematics.toFixed(1)} <span className="text-xs font-normal text-slate-400">hrs</span>
                </div>
                <div className="text-[11px] text-amber-400/80 font-bold mt-0.5">⚡ 2 Marks/Q!</div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>💡 <strong>Pro Tip:</strong> Spend at least 45% of your daily time on Mathematics PYQs!</span>
            <span className="text-indigo-400 font-bold">Total: {totalLogged.toFixed(1)}h</span>
          </div>
        </div>

        {/* Right Col: Quick Actions & CET Nuggets */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md flex flex-col justify-between space-y-4">
          <div>
            <h3 className="font-bold text-base text-white mb-3 flex items-center">
              <Zap className="w-4 h-4 mr-2 text-indigo-400" />
              Quick Actions
            </h3>
            <div className="space-y-2.5">
              <button
                onClick={() => onNavigate("revisions")}
                className="w-full bg-gradient-to-r from-rose-600/20 to-rose-600/10 hover:from-rose-600/30 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-2xl font-bold text-sm flex items-center justify-between transition-all group"
              >
                <div className="flex items-center space-x-2.5">
                  <BrainCircuit className="w-4 h-4 text-rose-400" />
                  <span>Review Today's Revisions ({dueTodayCount})</span>
                </div>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate("study-logs")}
                className="w-full bg-gradient-to-r from-emerald-600/20 to-emerald-600/10 hover:from-emerald-600/30 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-2xl font-bold text-sm flex items-center justify-between transition-all group"
              >
                <div className="flex items-center space-x-2.5">
                  <BookOpen className="w-4 h-4 text-emerald-400" />
                  <span>Log New Study Session</span>
                </div>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate("detox")}
                className="w-full bg-gradient-to-r from-violet-600/20 to-violet-600/10 hover:from-violet-600/30 border border-violet-500/30 text-violet-300 px-4 py-3 rounded-2xl font-bold text-sm flex items-center justify-between transition-all group"
              >
                <div className="flex items-center space-x-2.5">
                  <ShieldAlert className="w-4 h-4 text-violet-400" />
                  <span>Enter Phone Lock Mode</span>
                </div>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate("mock-tests")}
                className="w-full bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-slate-200 px-4 py-3 rounded-2xl font-bold text-sm flex items-center justify-between transition-all group"
              >
                <div className="flex items-center space-x-2.5">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>Add Mock Test Score</span>
                </div>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={handleResetAllData}
                className="w-full bg-rose-950/30 hover:bg-rose-900/40 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-2xl font-bold text-sm flex items-center justify-between transition-all group"
              >
                <div className="flex items-center space-x-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  <span>Reset All Stats to Zero</span>
                </div>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400">
            <p className="font-bold text-slate-300 mb-1">🔥 1, 3, 7, 21, 30, 45 Formula</p>
            <p>
              When you study a topic, your brain forgets 70% in 24 hours. Our spaced repetition engine reminds you exactly on Day 1, 3, 7, 21, 30, and 45 to lock it in permanent memory!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
