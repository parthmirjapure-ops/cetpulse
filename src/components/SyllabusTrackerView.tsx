"use client";

import React, { useState, useEffect } from "react";
import {
  GraduationCap,
  Filter,
  CheckCircle2,
  BookOpen,
  Layers,
  Star,
  Plus,
  TrendingUp,
  Award,
  Sparkles,
  RefreshCw,
} from "lucide-react";

interface SyllabusTrackerViewProps {
  currentUser: any;
}

export default function SyllabusTrackerView({ currentUser }: SyllabusTrackerViewProps) {
  const [syllabus, setSyllabus] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchSyllabus = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/syllabus?userId=${currentUser.id}`);
      const data = await res.json();
      if (data.success) {
        setSyllabus(data.data);
      }
    } catch (err) {
      console.error("Error fetching syllabus:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSyllabus();
  }, [currentUser]);

  const handleUpdateStatus = async (id: number, newStatus: string) => {
    setUpdatingId(id);
    try {
      setSyllabus((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
      );
      await fetch(`/api/syllabus/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch (err) {
      console.error(err);
      fetchSyllabus();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleIncrementPYQ = async (id: number, currentCount: number) => {
    const nextCount = currentCount + 5;
    setSyllabus((prev) =>
      prev.map((item) => (item.id === id ? { ...item, pyqCount: nextCount } : item))
    );
    try {
      await fetch(`/api/syllabus/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pyqCount: nextCount }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleSetConfidence = async (id: number, level: number) => {
    setSyllabus((prev) =>
      prev.map((item) => (item.id === id ? { ...item, confidenceLevel: level } : item))
    );
    try {
      await fetch(`/api/syllabus/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confidenceLevel: level }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredItems = syllabus.filter((item) => {
    if (subjectFilter !== "All" && item.subject !== subjectFilter) return false;
    if (gradeFilter !== "All" && item.classGrade !== gradeFilter) return false;
    if (statusFilter !== "All" && item.status !== statusFilter) return false;
    return true;
  });

  // Calculate stats
  const totalChapters = syllabus.length || 1;
  const masteredCount = syllabus.filter((i) => i.status === "Mastered").length;
  const pyqDoneCount = syllabus.filter((i) => i.status === "PYQ Solved" || i.status === "Mastered").length;
  const totalPyqs = syllabus.reduce((a, b) => a + (b.pyqCount || 0), 0);
  const masteryPct = Math.round((masteredCount / totalChapters) * 100);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-950/60 via-slate-900 to-slate-900 border border-blue-500/30 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="space-y-2 max-w-2xl z-10">
          <div className="inline-flex items-center space-x-2 bg-blue-500/20 text-blue-300 border border-blue-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <GraduationCap className="w-3.5 h-3.5 text-blue-400" />
            <span>80% Class 12 vs 20% Class 11 Weightage Rule</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            MHT-CET PCM Complete Syllabus Blueprint
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            In MHT-CET, <strong>80% of questions come from Class 12</strong> and <strong>20% from Class 11</strong>. High weightage topics like Integration, Rotational Dynamics, and Electrochemistry guarantee maximum yield. Track your PYQ solved counts and aim for 100% mastery!
          </p>
        </div>

        <div className="bg-slate-950/80 backdrop-blur-md border border-slate-700/80 rounded-2xl p-5 flex flex-col items-center justify-center min-w-[160px] text-center shrink-0 z-10 shadow-inner">
          <div className="text-3xl font-black text-blue-400 font-mono">{masteryPct}%</div>
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-1">
            Syllabus Mastered
          </div>
          <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden mt-3">
            <div style={{ width: `${masteryPct}%` }} className="bg-blue-500 h-full rounded-full" />
          </div>
        </div>
      </div>

      {/* Stats overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-white">{masteredCount} / {totalChapters}</div>
            <div className="text-xs text-slate-400 font-medium">Chapters Mastered</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-emerald-400">{pyqDoneCount}</div>
            <div className="text-xs text-slate-400 font-medium">Chapters PYQ Solved</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-indigo-400">{totalPyqs}</div>
            <div className="text-xs text-slate-400 font-medium">Total PYQs Logged Here</div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl flex flex-col justify-center space-y-2">
          <div className="flex items-center justify-between space-x-2">
            <span className="text-[10px] font-bold uppercase text-slate-500">Subject:</span>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-xs font-semibold text-white rounded-lg px-2 py-1 focus:outline-none focus:border-indigo-500 flex-1"
            >
              <option value="All">All Subjects</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Mathematics">Mathematics</option>
            </select>
          </div>
          <div className="flex items-center justify-between space-x-2">
            <span className="text-[10px] font-bold uppercase text-slate-500">Grade:</span>
            <select
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-xs font-semibold text-white rounded-lg px-2 py-1 focus:outline-none focus:border-indigo-500 flex-1"
            >
              <option value="All">All Grades (11 & 12)</option>
              <option value="Class 12">Class 12 (80% weight)</option>
              <option value="Class 11">Class 11 (20% weight)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Chapters Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 flex flex-col items-center justify-center space-y-3">
          <RefreshCw className="w-8 h-8 animate-spin text-indigo-500" />
          <span className="text-sm font-semibold">Loading MHT-CET Syllabus Blueprint...</span>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center max-w-xl mx-auto my-8">
          <GraduationCap className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="font-extrabold text-lg text-white mb-1">No chapters match filter</h3>
          <p className="text-sm text-slate-400 mb-6">Try selecting "All Subjects" or "All Grades" to view chapters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const isMastered = item.status === "Mastered";
            const isPyqDone = item.status === "PYQ Solved";
            const isHighWeight = item.weightage === "High";

            const subjColor =
              item.subject === "Physics"
                ? "text-indigo-400 border-indigo-500/30 bg-indigo-500/10"
                : item.subject === "Chemistry"
                ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                : "text-amber-400 border-amber-500/30 bg-amber-500/10";

            return (
              <div
                key={item.id}
                className={`bg-slate-900 border rounded-2xl p-5 transition-all flex flex-col justify-between ${
                  isMastered
                    ? "border-emerald-500/50 bg-emerald-950/10 shadow-md"
                    : isHighWeight
                    ? "border-slate-700 shadow-sm"
                    : "border-slate-800"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border uppercase ${subjColor}`}>
                      {item.subject}
                    </span>

                    <div className="flex items-center space-x-1.5">
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
                        {item.classGrade}
                      </span>
                      {isHighWeight && (
                        <span className="text-[10px] font-black text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center">
                          ⚡ High Yield
                        </span>
                      )}
                    </div>
                  </div>

                  <h4 className="font-bold text-white text-base tracking-tight mb-3">
                    {item.chapterName}
                  </h4>
                </div>

                {/* Progress controls */}
                <div className="space-y-3 pt-4 border-t border-slate-800/80">
                  {/* Status selector */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-semibold">Stage:</span>
                    <select
                      value={item.status}
                      onChange={(e) => handleUpdateStatus(item.id, e.target.value)}
                      className={`text-xs font-bold px-2.5 py-1 rounded-xl border focus:outline-none cursor-pointer transition-colors ${
                        isMastered
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                          : isPyqDone
                          ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/40"
                          : item.status === "Theory Done"
                          ? "bg-blue-500/20 text-blue-300 border-blue-500/40"
                          : "bg-slate-950 text-slate-400 border-slate-800"
                      }`}
                    >
                      <option value="Not Started" className="bg-slate-900 text-slate-300">Not Started</option>
                      <option value="Theory Done" className="bg-slate-900 text-blue-300">Theory Done</option>
                      <option value="PYQ Solved" className="bg-slate-900 text-indigo-300">PYQ Solved</option>
                      <option value="Mastered" className="bg-slate-900 text-emerald-300">Mastered (100%)</option>
                    </select>
                  </div>

                  {/* PYQ Counter button */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-semibold">PYQs Solved:</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-black text-white font-mono min-w-[30px] text-right">
                        {item.pyqCount || 0}
                      </span>
                      <button
                        onClick={() => handleIncrementPYQ(item.id, item.pyqCount || 0)}
                        className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-400 hover:text-indigo-300 text-xs font-extrabold border border-slate-700 transition-colors"
                        title="Add +5 PYQs Solved"
                      >
                        +5 PYQs
                      </button>
                    </div>
                  </div>

                  {/* Confidence Rating */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-semibold">Confidence:</span>
                    <div className="flex items-center space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => handleSetConfidence(item.id, star)}
                          className="p-0.5 focus:outline-none transition-transform hover:scale-125"
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              star <= (item.confidenceLevel || 1)
                                ? "text-amber-400 fill-amber-400"
                                : "text-slate-700"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
