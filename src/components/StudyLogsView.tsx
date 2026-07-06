"use client";

import React, { useState } from "react";
import {
  BookOpenCheck,
  Plus,
  Clock,
  Filter,
  Star,
  Trash2,
  Edit2,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
} from "lucide-react";

interface StudyLogsViewProps {
  currentUser: any;
  studyLogs: any[];
  onRefresh: () => void;
}

export default function StudyLogsView({
  currentUser,
  studyLogs,
  onRefresh,
}: StudyLogsViewProps) {
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Form state
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [subject, setSubject] = useState("Mathematics");
  const [chapter, setChapter] = useState("");
  const [classGrade, setClassGrade] = useState("Class 12");
  const [topicStatus, setTopicStatus] = useState("PYQ Solved");
  const [durationMinutes, setDurationMinutes] = useState(120);
  const [pyqSolvedCount, setPyqSolvedCount] = useState(30);
  const [focusRating, setFocusRating] = useState(5);
  const [notes, setNotes] = useState("");
  const [createRevision, setCreateRevision] = useState(true);

  const filteredLogs = studyLogs.filter((log) => {
    if (subjectFilter !== "All" && log.subject !== subjectFilter) return false;
    if (gradeFilter !== "All" && log.classGrade !== gradeFilter) return false;
    return true;
  });

  // Calculate summary metrics
  const totalHours = filteredLogs.reduce((a, b) => a + b.durationMinutes / 60, 0);
  const totalPyqs = filteredLogs.reduce((a, b) => a + b.pyqSolvedCount, 0);
  const avgFocus = filteredLogs.length > 0
    ? (filteredLogs.reduce((a, b) => a + b.focusRating, 0) / filteredLogs.length).toFixed(1)
    : "5.0";

  const handleOpenModal = (logToEdit?: any) => {
    if (logToEdit) {
      setEditingLog(logToEdit);
      setDate(logToEdit.date);
      setSubject(logToEdit.subject);
      setChapter(logToEdit.chapter);
      setClassGrade(logToEdit.classGrade);
      setTopicStatus(logToEdit.topicStatus);
      setDurationMinutes(logToEdit.durationMinutes);
      setPyqSolvedCount(logToEdit.pyqSolvedCount);
      setFocusRating(logToEdit.focusRating);
      setNotes(logToEdit.notes || "");
    } else {
      setEditingLog(null);
      setDate(new Date().toISOString().split("T")[0]);
      setSubject("Mathematics");
      setChapter("");
      setClassGrade("Class 12");
      setTopicStatus("PYQ Solved");
      setDurationMinutes(120);
      setPyqSolvedCount(30);
      setFocusRating(5);
      setNotes("");
      setCreateRevision(true);
    }
    setIsModalOpen(true);
  };

  const handleSaveLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapter) return alert("Please enter chapter name");
    setLoading(true);

    try {
      if (editingLog) {
        await fetch(`/api/study-logs/${editingLog.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            date,
            subject,
            chapter,
            classGrade,
            topicStatus,
            durationMinutes,
            pyqSolvedCount,
            focusRating,
            notes,
          }),
        });
      } else {
        await fetch("/api/study-logs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: currentUser?.id || "user-dropper-1",
            date,
            subject,
            chapter,
            classGrade,
            topicStatus,
            durationMinutes,
            pyqSolvedCount,
            focusRating,
            notes,
            createRevision,
          }),
        });
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLog = async (id: number) => {
    if (!confirm("Are you sure you want to delete this study log? Total study hours will be adjusted.")) return;
    try {
      await fetch(`/api/study-logs/${id}`, { method: "DELETE" });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Header & Stats Banner */}
      <div className="bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-900 border border-emerald-500/30 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="space-y-2 max-w-2xl z-10">
          <div className="inline-flex items-center space-x-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <BookOpenCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Daily Study & PYQ Tracker</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Consistency breeds 99.8+ %ile
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Track your study hours, PYQs solved, and focus levels. In MHT-CET, Class 12 carries 80% weightage while Class 11 carries 20%. Keep your logs detailed to analyze patterns in your prep!
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-emerald-500/25 flex items-center space-x-2 shrink-0 z-10 transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Log Study Session</span>
        </button>
      </div>

      {/* Summary Bar & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-white">{totalHours.toFixed(1)} hrs</div>
            <div className="text-xs text-slate-400 font-medium">Total Hours in View</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-indigo-400">{totalPyqs}</div>
            <div className="text-xs text-slate-400 font-medium">PYQs Solved in View</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
            <Star className="w-6 h-6 fill-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-amber-400">{avgFocus} ★</div>
            <div className="text-xs text-slate-400 font-medium">Average Focus Rating</div>
          </div>
        </div>

        {/* Filter Dropdowns */}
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
              <option value="Biology">Biology</option>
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

      {/* Logs List */}
      {filteredLogs.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center max-w-xl mx-auto my-8">
          <BookOpenCheck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="font-extrabold text-lg text-white mb-1">No study logs found</h3>
          <p className="text-sm text-slate-400 mb-6">
            You haven't recorded any study sessions matching this filter yet. Log your first session today!
          </p>
          <button
            onClick={() => handleOpenModal()}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all shadow-md inline-flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Log Study Session</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredLogs.map((log) => {
            const isMaths = log.subject === "Mathematics";
            const isPhysics = log.subject === "Physics";
            const hours = (log.durationMinutes / 60).toFixed(1);

            return (
              <div
                key={log.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 sm:p-5 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group"
              >
                {/* Left info */}
                <div className="flex items-start space-x-4 flex-1">
                  <div
                    className={`p-3 rounded-2xl border flex flex-col items-center justify-center min-w-[64px] text-center shrink-0 ${
                      isMaths
                        ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                        : isPhysics
                        ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400"
                        : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    }`}
                  >
                    <span className="text-lg font-black">{hours}</span>
                    <span className="text-[10px] font-bold uppercase">Hours</span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${
                          isMaths
                            ? "bg-amber-500/20 text-amber-300"
                            : isPhysics
                            ? "bg-indigo-500/20 text-indigo-300"
                            : "bg-emerald-500/20 text-emerald-300"
                        }`}
                      >
                        {log.subject}
                      </span>

                      <span className="text-xs font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
                        {log.classGrade}
                      </span>

                      <span className="text-xs font-bold text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
                        {log.topicStatus}
                      </span>

                      <span className="text-xs text-slate-500 flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        {log.date}
                      </span>
                    </div>

                    <h4 className="font-bold text-white text-base sm:text-lg tracking-tight">
                      {log.chapter}
                    </h4>

                    {log.notes && (
                      <p className="text-xs text-slate-400 leading-relaxed max-w-2xl bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                        💡 {log.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right metrics & buttons */}
                <div className="flex items-center justify-between md:justify-end w-full md:w-auto space-x-6 pt-3 md:pt-0 border-t md:border-t-0 border-slate-800">
                  <div className="text-left md:text-right">
                    <div className="text-sm font-bold text-white flex items-center md:justify-end space-x-1">
                      <span>{log.pyqSolvedCount} PYQs</span>
                      {log.pyqSolvedCount > 30 && <span title="High Speed!">⚡</span>}
                    </div>
                    <div className="flex items-center md:justify-end space-x-0.5 mt-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < log.focusRating ? "text-amber-400 fill-amber-400" : "text-slate-700"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 opacity-100 md:opacity-60 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleOpenModal(log)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                      title="Edit Log"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteLog(log.id)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/50 text-slate-400 hover:text-rose-400 transition-colors"
                      title="Delete Log"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Log Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
              <h3 className="font-bold text-white text-base flex items-center space-x-2">
                <BookOpenCheck className="w-5 h-5 text-emerald-400" />
                <span>{editingLog ? "Edit Study Log" : "Log Daily Study Session"}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveLog} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Study Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Subject
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Physics">Physics (50 marks)</option>
                    <option value="Chemistry">Chemistry (50 marks)</option>
                    <option value="Mathematics">Mathematics (100 marks!)</option>
                    <option value="Biology">Biology (100 marks)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Syllabus Weightage Grade
                  </label>
                  <select
                    value={classGrade}
                    onChange={(e) => setClassGrade(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Class 12">Class 12 (80% CET weightage)</option>
                    <option value="Class 11">Class 11 (20% CET weightage)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Study Mode / Stage
                  </label>
                  <select
                    value={topicStatus}
                    onChange={(e) => setTopicStatus(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Learning">Theory / Learning</option>
                    <option value="Practice">Formula & Practice</option>
                    <option value="PYQ Solved">PYQ Solved (Shift Papers)</option>
                    <option value="Revision">Quick Revision</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Chapter Name
                </label>
                <input
                  type="text"
                  required
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  placeholder="e.g. Rotational Dynamics / Integration"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min="15"
                    max="600"
                    step="15"
                    required
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    {((durationMinutes || 0) / 60).toFixed(1)} hours
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    PYQs Solved Count
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="200"
                    required
                    value={pyqSolvedCount}
                    onChange={(e) => setPyqSolvedCount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Focus Star Rating: {focusRating} / 5 Stars
                </label>
                <div className="flex items-center space-x-2 py-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setFocusRating(star)}
                      className="p-1 focus:outline-none transition-transform hover:scale-125"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= focusRating ? "text-amber-400 fill-amber-400" : "text-slate-700"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Study Remarks & Formulas Bank
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Solved 2024 CET shift questions. Need to revise radius of gyration variations..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              {!editingLog && (
                <label className="flex items-center space-x-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
                  <input
                    type="checkbox"
                    checked={createRevision}
                    onChange={(e) => setCreateRevision(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500 rounded"
                  />
                  <div>
                    <span className="text-xs font-bold text-white block">
                      Enroll in 1, 3, 7, 21, 30, 45 Day Spaced Repetition
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Automatically creates a Day 1 review prompt for tomorrow.
                    </span>
                  </div>
                </label>
              )}

              <div className="pt-4 flex justify-end space-x-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-sm font-medium hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-bold shadow-lg shadow-emerald-500/25 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50"
                >
                  {loading ? "Saving..." : editingLog ? "Update Log" : "Save Log & Update Hours"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
