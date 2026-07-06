"use client";

import React, { useState } from "react";
import {
  Target,
  Sparkles,
  Award,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  BookOpen,
  Building2,
  ChevronRight,
  Calculator,
} from "lucide-react";

interface CollegePredictorViewProps {
  currentUser: any;
  mockTests: any[];
}

const COLLEGES_DATA = [
  {
    name: "COEP Technological University, Pune",
    code: "6006",
    branches: [
      { name: "Computer Engineering", minPercentile: 99.85, requiredScore: 182, category: "GOPEN" },
      { name: "Information Technology", minPercentile: 99.72, requiredScore: 176, category: "GOPEN" },
      { name: "Electronics & Telecommunication", minPercentile: 99.45, requiredScore: 168, category: "GOPEN" },
      { name: "Electrical Engineering", minPercentile: 98.90, requiredScore: 155, category: "GOPEN" },
      { name: "Mechanical Engineering", minPercentile: 98.40, requiredScore: 148, category: "GOPEN" },
      { name: "Civil Engineering", minPercentile: 97.20, requiredScore: 135, category: "GOPEN" },
    ],
  },
  {
    name: "VJTI, Mumbai (Veermata Jijabai Technological Institute)",
    code: "3012",
    branches: [
      { name: "Computer Engineering", minPercentile: 99.88, requiredScore: 184, category: "GOPEN" },
      { name: "Information Technology", minPercentile: 99.75, requiredScore: 178, category: "GOPEN" },
      { name: "Electronics & Telecommunication", minPercentile: 99.50, requiredScore: 170, category: "GOPEN" },
      { name: "Electrical Engineering", minPercentile: 98.95, requiredScore: 156, category: "GOPEN" },
      { name: "Mechanical Engineering", minPercentile: 98.50, requiredScore: 150, category: "GOPEN" },
    ],
  },
  {
    name: "PICT Pune (Pune Institute of Computer Technology)",
    code: "6271",
    branches: [
      { name: "Computer Engineering", minPercentile: 99.65, requiredScore: 173, category: "GOPEN" },
      { name: "Information Technology", minPercentile: 99.52, requiredScore: 169, category: "GOPEN" },
      { name: "Artificial Intelligence & Data Science", minPercentile: 99.40, requiredScore: 165, category: "GOPEN" },
      { name: "Electronics & Telecommunication", minPercentile: 98.90, requiredScore: 154, category: "GOPEN" },
    ],
  },
  {
    name: "ICT Mumbai (Institute of Chemical Technology)",
    code: "3029",
    branches: [
      { name: "Chemical Engineering", minPercentile: 99.30, requiredScore: 162, category: "GOPEN" },
      { name: "Dyestuff & Polymer Technology", minPercentile: 98.20, requiredScore: 145, category: "GOPEN" },
      { name: "Food Engineering & Tech", minPercentile: 97.80, requiredScore: 140, category: "GOPEN" },
    ],
  },
  {
    name: "SPCE Mumbai (Sardar Patel College of Engineering)",
    code: "3014",
    branches: [
      { name: "Mechanical Engineering", minPercentile: 98.70, requiredScore: 152, category: "GOPEN" },
      { name: "Civil Engineering", minPercentile: 97.50, requiredScore: 138, category: "GOPEN" },
      { name: "Electrical Engineering", minPercentile: 98.30, requiredScore: 147, category: "GOPEN" },
    ],
  },
  {
    name: "VIT Pune (Vishwakarma Institute of Technology)",
    code: "6146",
    branches: [
      { name: "Computer Engineering", minPercentile: 99.20, requiredScore: 160, category: "GOPEN" },
      { name: "Information Technology", minPercentile: 99.00, requiredScore: 156, category: "GOPEN" },
      { name: "Artificial Intelligence & Machine Learning", minPercentile: 98.85, requiredScore: 153, category: "GOPEN" },
      { name: "Electronics & Telecommunication", minPercentile: 97.90, requiredScore: 142, category: "GOPEN" },
    ],
  },
  {
    name: "Walchand College of Engineering, Sangli",
    code: "6007",
    branches: [
      { name: "Computer Science & Engineering", minPercentile: 99.10, requiredScore: 158, category: "GOPEN" },
      { name: "Information Technology", minPercentile: 98.80, requiredScore: 152, category: "GOPEN" },
      { name: "Electronics Engineering", minPercentile: 97.60, requiredScore: 139, category: "GOPEN" },
      { name: "Mechanical Engineering", minPercentile: 96.80, requiredScore: 130, category: "GOPEN" },
    ],
  },
];

export default function CollegePredictorView({ currentUser, mockTests }: CollegePredictorViewProps) {
  const [selectedCollegeIndex, setSelectedCollegeIndex] = useState(0);
  const [selectedBranchIndex, setSelectedBranchIndex] = useState(0);

  const bestMock = mockTests.length > 0
    ? [...mockTests].sort((a, b) => b.totalScore - a.totalScore)[0]
    : null;

  const currentScore = bestMock ? bestMock.totalScore : 158;
  const currentPercentile = bestMock ? bestMock.percentile : 99.15;

  const activeCollege = COLLEGES_DATA[selectedCollegeIndex];
  const activeBranch = activeCollege.branches[selectedBranchIndex] || activeCollege.branches[0];

  const scoreGap = activeBranch.requiredScore - currentScore;
  const isTargetAchieved = scoreGap <= 0;

  // Recommended subject splits to hit the target
  const targetMaths = Math.min(100, Math.round(activeBranch.requiredScore * 0.48));
  const targetPhysics = Math.min(50, Math.round(activeBranch.requiredScore * 0.26));
  const targetChemistry = Math.min(50, activeBranch.requiredScore - targetMaths - targetPhysics);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="space-y-2 max-w-2xl z-10">
          <div className="inline-flex items-center space-x-2 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <Calculator className="w-3.5 h-3.5 text-indigo-400" />
            <span>MHT-CET 2027 Cutoff & Target Score Predictor</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Engineering Admission Target Matrix
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Select your target Maharashtra engineering college and branch to calculate required subject marks and see how close your best mock score ({currentScore}/200) is to the target!
          </p>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 text-center shrink-0 min-w-[170px] z-10">
          <div className="text-xs text-slate-400 font-bold uppercase">Your Best Mock Score</div>
          <div className="text-3xl font-black text-indigo-400 font-mono mt-1">{currentScore} / 200</div>
          <div className="text-[11px] text-emerald-400 font-bold mt-1">~{currentPercentile}%ile</div>
        </div>
      </div>

      {/* College & Branch Selectors */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Selectors */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md space-y-5">
          <h3 className="font-bold text-base text-white flex items-center space-x-2">
            <Building2 className="w-5 h-5 text-indigo-400" />
            <span>Select Target Institute</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Institute Name
            </label>
            <select
              value={selectedCollegeIndex}
              onChange={(e) => {
                setSelectedCollegeIndex(Number(e.target.value));
                setSelectedBranchIndex(0);
              }}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-3 text-white text-sm font-semibold focus:outline-none focus:border-indigo-500"
            >
              {COLLEGES_DATA.map((col, idx) => (
                <option key={col.code} value={idx}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Engineering Branch
            </label>
            <select
              value={selectedBranchIndex}
              onChange={(e) => setSelectedBranchIndex(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-3 text-white text-sm font-semibold focus:outline-none focus:border-indigo-500"
            >
              {activeCollege.branches.map((b, idx) => (
                <option key={b.name} value={idx}>
                  {b.name} ({b.minPercentile}%ile / {b.requiredScore} marks)
                </option>
              ))}
            </select>
          </div>

          {/* Quick Cutoff Summary Box */}
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between text-slate-400 font-semibold">
              <span>Required Cutoff:</span>
              <span className="text-white font-extrabold">{activeBranch.minPercentile}%ile</span>
            </div>
            <div className="flex justify-between text-slate-400 font-semibold">
              <span>Required Marks:</span>
              <span className="text-indigo-400 font-extrabold">{activeBranch.requiredScore} / 200</span>
            </div>
            <div className="flex justify-between text-slate-400 font-semibold">
              <span>Seat Quota:</span>
              <span className="text-amber-400 font-extrabold">{activeBranch.category} (MH State)</span>
            </div>
          </div>
        </div>

        {/* Right 2 cols: Analysis & Subject Split Strategy */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
              <div>
                <h3 className="font-extrabold text-lg text-white">
                  Target: {activeCollege.name.split(",")[0]}
                </h3>
                <p className="text-xs text-indigo-400 font-semibold mt-0.5">
                  Branch: {activeBranch.name}
                </p>
              </div>

              <span
                className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border ${
                  isTargetAchieved
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : "bg-amber-500/20 text-amber-300 border-amber-500/40"
                }`}
              >
                {isTargetAchieved ? "✅ Cutoff Cleared in Mocks" : `⚠️ Need +${scoreGap} Marks`}
              </span>
            </div>

            {/* Strategy Marks Breakdown */}
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Recommended Subject Score Strategy to Hit {activeBranch.requiredScore} Marks
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Mathematics Target */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-amber-500/30">
                <div className="text-xs font-bold text-amber-400 uppercase">Mathematics (100m)</div>
                <div className="text-2xl font-black text-white font-mono mt-1">
                  {targetMaths} <span className="text-xs font-normal text-slate-400">/ 100</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Target {Math.round(targetMaths / 2)} / 50 questions correct (2m each).
                </p>
              </div>

              {/* Physics Target */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-indigo-500/30">
                <div className="text-xs font-bold text-indigo-400 uppercase">Physics (50m)</div>
                <div className="text-2xl font-black text-white font-mono mt-1">
                  {targetPhysics} <span className="text-xs font-normal text-slate-400">/ 50</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Target {targetPhysics} / 50 questions correct (1m each).
                </p>
              </div>

              {/* Chemistry Target */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-emerald-500/30">
                <div className="text-xs font-bold text-emerald-400 uppercase">Chemistry (50m)</div>
                <div className="text-2xl font-black text-white font-mono mt-1">
                  {targetChemistry} <span className="text-xs font-normal text-slate-400">/ 50</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  High scoring section! Aim 90%+ accuracy.
                </p>
              </div>
            </div>
          </div>

          {/* Action Advice */}
          <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-slate-300">
            <span className="font-bold text-indigo-300 block mb-1">💡 Preparation Action Plan:</span>
            <p>
              {isTargetAchieved
                ? "Your mock performance meets the required cutoff! Maintain speed in Mathematics and keep reviewing 1-3-7-21 spaced repetition items to secure this seat."
                : `Focus your study hours on high-weightage Class 12 topics (Vectors, Integration, Rotational Dynamics, Electrochemistry). Gaining +${scoreGap} marks across 3 subjects will place you in the cutoff bracket.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
