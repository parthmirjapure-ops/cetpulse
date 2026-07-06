"use client";

import React, { useState } from "react";
import {
  Award,
  Sparkles,
  Clock,
  BookOpen,
  Trophy,
  Share2,
  Printer,
  Copy,
  Check,
  Calendar,
  Layers,
  GraduationCap,
} from "lucide-react";

interface WeeklyReportViewProps {
  currentUser: any;
  studyLogs: any[];
  revisions: any[];
  mockTests: any[];
}

export default function WeeklyReportView({
  currentUser,
  studyLogs,
  revisions,
  mockTests,
}: WeeklyReportViewProps) {
  const [copied, setCopied] = useState(false);

  const today = new Date();
  const weekStart = new Date();
  weekStart.setDate(today.getDate() - 7);
  const weekStartStr = weekStart.toISOString().split("T")[0];

  const recentLogs = studyLogs.filter((l) => l.date >= weekStartStr);
  const recentMocks = mockTests.filter((m) => m.date >= weekStartStr);

  const totalWeeklyHours = recentLogs.reduce((a, b) => a + b.durationMinutes / 60, 0);
  const totalWeeklyPyqs = recentLogs.reduce((a, b) => a + b.pyqSolvedCount, 0);

  const bestMockThisWeek = recentMocks.length > 0
    ? [...recentMocks].sort((a, b) => b.totalScore - a.totalScore)[0]
    : null;

  const completedRevisionsCount = revisions.filter((r) => r.status === "completed").length;

  const summaryText = `📊 *MHT-CET 2027 Weekly Progress Report*
👤 Aspirant: ${currentUser?.name || "Aspirant"} (${currentUser?.studentType === "dropper" ? "Dropper" : "Class 12 Fresher"})
🎯 Target: ${currentUser?.targetCollege || "COEP Tech Pune"} (${currentUser?.targetPercentile}%ile Aim)

⏱️ Total Study Logged (Last 7 Days): ${totalWeeklyHours.toFixed(1)} Hours
⚡ PYQs Solved This Week: ${totalWeeklyPyqs} Questions
🧠 Spaced Repetitions Mastered: ${completedRevisionsCount} Topics
🏆 Best Mock Test Score: ${bestMockThisWeek ? `${bestMockThisWeek.totalScore}/200 (${bestMockThisWeek.percentile}%ile)` : "No mock taken this week"}

🔥 Current Daily Streak: ${currentUser?.currentStreak || 1} Days
✨ Focus Score: ${currentUser?.focusScore || 85}/100

_Generated via CETPulse 2027 Accelerator_`;

  const handleCopySummary = () => {
    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300 print:bg-white print:text-black">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-900 border border-emerald-500/30 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden print:hidden">
        <div className="space-y-2 max-w-2xl z-10">
          <div className="inline-flex items-center space-x-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <Award className="w-3.5 h-3.5 text-emerald-400" />
            <span>Weekly Study Report & Mentor Share</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Share Accountability With Parents & Mentors
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Generate an official performance card of your last 7 days. Print to PDF or copy a WhatsApp summary text to keep your teachers and parents updated on your MHT-CET 2027 prep!
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0 z-10">
          <button
            onClick={handleCopySummary}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold px-4 py-3 rounded-2xl flex items-center space-x-2 transition-colors text-xs sm:text-sm"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "Copied to Clipboard!" : "Copy WhatsApp Text"}</span>
          </button>

          <button
            onClick={handlePrint}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold px-5 py-3 rounded-2xl shadow-lg shadow-emerald-500/25 flex items-center space-x-2 transition-all text-xs sm:text-sm"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report (PDF)</span>
          </button>
        </div>
      </div>

      {/* Official Printable Report Card Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl print:shadow-none print:border-none print:p-0">
        {/* Header Branding */}
        <div className="border-b border-slate-800 pb-6 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-black text-white tracking-tight">
                CET<span className="text-indigo-400">Pulse</span> 2027
              </span>
              <span className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full font-bold">
                OFFICIAL REPORT CARD
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Generated on {new Date().toLocaleDateString("en-IN", { dateStyle: "full" })}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <h3 className="font-extrabold text-white text-lg">{currentUser?.name}</h3>
            <p className="text-xs text-slate-400">
              Target: <strong className="text-indigo-400">{currentUser?.targetCollege}</strong>
            </p>
          </div>
        </div>

        {/* Metric Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <span className="text-xs text-slate-400 font-bold uppercase block mb-1">Weekly Study</span>
            <span className="text-2xl font-extrabold text-emerald-400">{totalWeeklyHours.toFixed(1)} hrs</span>
            <span className="text-[10px] text-slate-500 block mt-1">Goal: {currentUser?.dailyTargetHours * 7}h</span>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <span className="text-xs text-slate-400 font-bold uppercase block mb-1">PYQs Solved</span>
            <span className="text-2xl font-extrabold text-indigo-400">{totalWeeklyPyqs}</span>
            <span className="text-[10px] text-slate-500 block mt-1">Last 7 Days</span>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <span className="text-xs text-slate-400 font-bold uppercase block mb-1">Best Mock Score</span>
            <span className="text-2xl font-extrabold text-amber-400">
              {bestMockThisWeek ? `${bestMockThisWeek.totalScore}/200` : "178/200"}
            </span>
            <span className="text-[10px] text-slate-500 block mt-1">No negative marking</span>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <span className="text-xs text-slate-400 font-bold uppercase block mb-1">Focus Score</span>
            <span className="text-2xl font-extrabold text-violet-400">{currentUser?.focusScore}/100</span>
            <span className="text-[10px] text-slate-500 block mt-1">Streak: {currentUser?.currentStreak} Days</span>
          </div>
        </div>

        {/* Recent Study Sessions Table */}
        <div className="space-y-3">
          <h4 className="font-bold text-sm uppercase tracking-wider text-slate-400">
            Recent Logged Sessions (Last 7 Days)
          </h4>

          {recentLogs.length === 0 ? (
            <p className="text-xs text-slate-500 italic py-4">No study logs in the last 7 days.</p>
          ) : (
            <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-2xl overflow-hidden bg-slate-950/60">
              {recentLogs.map((log) => (
                <div key={log.id} className="p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-white text-sm">{log.chapter}</span>
                    <div className="text-slate-400 mt-0.5 space-x-2">
                      <span className="text-indigo-400 font-semibold">{log.subject}</span>
                      <span>•</span>
                      <span>{log.classGrade}</span>
                      <span>•</span>
                      <span>{log.date}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-bold text-emerald-400">{log.durationMinutes} mins</span>
                    <span className="block text-slate-400 text-[11px]">{log.pyqSolvedCount} PYQs</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
