"use client";

import React, { useState } from "react";
import {
  BrainCircuit, CheckCircle2, Clock, AlertCircle, Plus, Sparkles,
  Calendar, RotateCcw, Trophy, Trash2, Edit2, X, ChevronDown, ChevronUp,
  Flame, BookOpen, Star, Zap, RefreshCw,
} from "lucide-react";
import confetti from "canvas-confetti";
import FormulaArt from "@/components/FormulaArt";

interface SpacedRepetitionViewProps {
  currentUser: any;
  revisions: any[];
  onRefresh: () => void;
}

const INTERVALS = [1, 3, 7, 21, 30, 45];
const MEMORY_COLORS = ["bg-rose-500", "bg-orange-500", "bg-amber-500", "bg-yellow-400", "bg-lime-400", "bg-emerald-500"];

type ReviewMode = "list" | "flashcard";
type SelfRating = "easy" | "medium" | "hard" | "forgot";

export default function SpacedRepetitionView({ currentUser, revisions, onRefresh }: SpacedRepetitionViewProps) {
  const [filter, setFilter] = useState<"due_or_overdue" | "upcoming" | "completed" | "all">("due_or_overdue");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [reviewMode, setReviewMode] = useState<ReviewMode>("list");
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [ratingLoadingId, setRatingLoadingId] = useState<number | null>(null);

  // Add/Edit form
  const [newSubject, setNewSubject] = useState("Physics");
  const [newChapter, setNewChapter] = useState("");
  const [newTopic, setNewTopic] = useState("");
  const [newFormula, setNewFormula] = useState("");
  const [newKeyPoints, setNewKeyPoints] = useState("");
  const [newNotes, setNewNotes] = useState("");

  const today = new Date().toISOString().split("T")[0];

  const filteredItems = revisions.filter(item => {
    if (subjectFilter !== "All" && item.subject !== subjectFilter) return false;
    if (filter === "due_or_overdue") return item.status !== "completed" && item.nextRevisionDate <= today;
    if (filter === "upcoming") return item.status !== "completed" && item.nextRevisionDate > today;
    if (filter === "completed") return item.status === "completed";
    return true;
  });

  const dueCount = revisions.filter(i => i.status !== "completed" && i.nextRevisionDate <= today).length;
  const overdueCount = revisions.filter(i => i.status !== "completed" && i.nextRevisionDate < today).length;
  const upcomingCount = revisions.filter(i => i.status !== "completed" && i.nextRevisionDate > today).length;
  const completedCount = revisions.filter(i => i.status === "completed").length;

  const memoryStrength = (item: any) => {
    const done = item.completedIntervals ? item.completedIntervals.split(",").filter(Boolean).length : 0;
    return Math.round((done / INTERVALS.length) * 100);
  };

  const handleRateAndAdvance = async (id: number, rating: SelfRating) => {
    setRatingLoadingId(id);
    try {
      const action = rating === "forgot" ? "reset" : "advance";
      const res = await fetch(`/api/revisions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, selfRating: rating }),
      });
      const data = await res.json();
      if (data.success) {
        if (rating === "easy") {
          confetti({ particleCount: 70, spread: 55, origin: { y: 0.65 }, colors: ["#10b981", "#6366f1", "#f59e0b"] });
        }
        // In flashcard mode, advance to next card
        if (reviewMode === "flashcard") {
          setIsFlipped(false);
          setFlashcardIndex(i => Math.min(i + 1, filteredItems.length - 1));
        }
        onRefresh();
      }
    } catch (err) { console.error(err); }
    finally { setRatingLoadingId(null); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Remove this revision item from your queue?")) return;
    setLoadingId(id);
    try {
      await fetch(`/api/revisions/${id}`, { method: "DELETE" });
      onRefresh();
    } catch (err) { console.error(err); }
    finally { setLoadingId(null); }
  };

  const openAddModal = (item?: any) => {
    if (item) {
      setEditingItem(item);
      setNewSubject(item.subject);
      setNewChapter(item.chapter);
      setNewTopic(item.topicName);
      setNewFormula(item.formula || "");
      setNewKeyPoints(item.keyPoints || "");
      setNewNotes(item.notes || "");
    } else {
      setEditingItem(null);
      setNewSubject("Physics"); setNewChapter(""); setNewTopic(""); setNewFormula(""); setNewKeyPoints(""); setNewNotes("");
    }
    setIsAddModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChapter || !newTopic) return alert("Please enter chapter and topic");
    const payload = {
      userId: currentUser?.id || "user-dropper-1",
      subject: newSubject, chapter: newChapter, topicName: newTopic,
      formula: newFormula, keyPoints: newKeyPoints, notes: newNotes,
      initialStudyDate: today,
    };
    try {
      if (editingItem) {
        await fetch(`/api/revisions/${editingItem.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, action: "update" }),
        });
      } else {
        await fetch("/api/revisions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      setIsAddModalOpen(false);
      onRefresh();
    } catch (err) { console.error(err); }
  };

  const currentFlashcard = filteredItems[flashcardIndex];

  const ratingBtns: { label: string; icon: string; value: SelfRating; cls: string }[] = [
    { label: "Forgot", icon: "💀", value: "forgot", cls: "bg-rose-600 hover:bg-rose-500 shadow-rose-500/25" },
    { label: "Hard", icon: "😓", value: "hard", cls: "bg-amber-600 hover:bg-amber-500 shadow-amber-500/25" },
    { label: "Medium", icon: "😊", value: "medium", cls: "bg-blue-600 hover:bg-blue-500 shadow-blue-500/25" },
    { label: "Easy", icon: "⚡", value: "easy", cls: "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/25" },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-950/70 via-slate-900 to-slate-900 border border-rose-500/30 p-6 sm:p-8 shadow-xl">
        <div className="absolute -right-12 -top-12 w-56 h-56 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-rose-500/20 text-rose-300 border border-rose-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              <BrainCircuit className="w-3.5 h-3.5" />
              Spaced Repetition • 1 → 3 → 7 → 21 → 30 → 45 Days
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Smart Revision Engine</h2>
            <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
              Add any topic or formula with its key points. After each review, rate yourself — <strong className="text-rose-300">Forgot</strong> resets to Day 1, <strong className="text-emerald-300">Easy</strong> advances the interval. Complete all 6 checkpoints for permanent memory!
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* View toggle */}
            <div className="flex bg-slate-900 border border-slate-800 rounded-2xl p-1 gap-1">
              <button onClick={() => setReviewMode("list")} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${reviewMode === "list" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"}`}>
                List
              </button>
              <button onClick={() => { setReviewMode("flashcard"); setFlashcardIndex(0); setIsFlipped(false); }} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${reviewMode === "flashcard" ? "bg-rose-600 text-white shadow-md" : "text-slate-400 hover:text-white"}`}>
                🃏 Flashcard
              </button>
            </div>

            <button onClick={() => openAddModal()} className="bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold px-5 py-3 rounded-2xl shadow-lg shadow-rose-500/25 flex items-center gap-2 transition-all text-sm">
              <Plus className="w-4 h-4" /> Add Topic
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="relative z-10 mt-5 grid grid-cols-4 gap-3">
          {[
            { label: "Due / Overdue", val: dueCount, color: "text-rose-400", accent: overdueCount > 0 ? "animate-pulse" : "" },
            { label: "Upcoming", val: upcomingCount, color: "text-indigo-400", accent: "" },
            { label: "Mastered", val: completedCount, color: "text-emerald-400", accent: "" },
            { label: "Total Topics", val: revisions.length, color: "text-slate-300", accent: "" },
          ].map(s => (
            <div key={s.label} className="bg-slate-950/70 rounded-2xl p-3 border border-slate-800 text-center">
              <div className={`text-2xl font-black ${s.color} ${s.accent}`}>{s.val}</div>
              <div className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex flex-wrap gap-2">
          {([
            { id: "due_or_overdue", label: `Due & Overdue (${dueCount})`, cls: "bg-rose-500/20 text-rose-300 border-rose-500/50" },
            { id: "upcoming", label: `Upcoming (${upcomingCount})`, cls: "bg-indigo-500/20 text-indigo-300 border-indigo-500/50" },
            { id: "completed", label: `Mastered (${completedCount})`, cls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/50" },
            { id: "all", label: `All (${revisions.length})`, cls: "bg-slate-800 text-white border-slate-700" },
          ] as const).map(f => (
            <button key={f.id} onClick={() => setFilter(f.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${filter === f.id ? f.cls + " shadow-md" : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"}`}>
              {f.label}
            </button>
          ))}
        </div>
        <select value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)}
          className="bg-slate-900 border border-slate-800 text-slate-200 text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:border-rose-500">
          {["All", "Physics", "Chemistry", "Mathematics", "Biology"].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* FLASHCARD MODE */}
      {reviewMode === "flashcard" && (
        <div className="max-w-2xl mx-auto space-y-5">
          {filteredItems.length === 0 ? (
            <div className="text-center py-20 text-slate-400">
              <BrainCircuit className="w-12 h-12 mx-auto mb-3 text-slate-700" />
              <p className="text-sm">No topics match this filter. Add topics or switch filter.</p>
            </div>
          ) : (
            <>
              {/* Progress */}
              <div className="flex items-center justify-between text-xs text-slate-400 font-semibold px-1">
                <span>Card {flashcardIndex + 1} / {filteredItems.length}</span>
                <div className="flex gap-1">
                  {filteredItems.map((_, i) => (
                    <div key={i} className={`h-1.5 rounded-full transition-all ${i === flashcardIndex ? "w-6 bg-rose-400" : i < flashcardIndex ? "w-3 bg-emerald-500" : "w-3 bg-slate-800"}`} />
                  ))}
                </div>
                <button onClick={() => { setFlashcardIndex(0); setIsFlipped(false); }} className="text-slate-500 hover:text-slate-300 flex items-center gap-1">
                  <RotateCcw className="w-3.5 h-3.5" /> Restart
                </button>
              </div>

              {currentFlashcard && (
                <>
                  {/* Card */}
                  <div onClick={() => setIsFlipped(f => !f)} className={`min-h-[320px] sm:min-h-[380px] rounded-3xl border cursor-pointer transition-all duration-300 flex flex-col justify-between shadow-2xl p-6 sm:p-8 relative overflow-hidden ${isFlipped ? "bg-gradient-to-br from-indigo-950/95 via-slate-900 to-slate-900 border-indigo-500/60" : "bg-slate-900 border-slate-800 hover:border-slate-700"}`}>
                    <div className="absolute -right-8 -top-8 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

                    {/* Top badges */}
                    <div className="flex items-center justify-between mb-4 relative z-10">
                      <div className="flex items-center gap-2">
                        <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border uppercase tracking-wider ${currentFlashcard.subject === "Physics" ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30" : currentFlashcard.subject === "Chemistry" ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" : "bg-amber-500/20 text-amber-300 border-amber-500/30"}`}>
                          {currentFlashcard.subject}
                        </span>
                        <span className="text-[11px] text-slate-500">{currentFlashcard.chapter}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-medium">{isFlipped ? "Formula & Key Points" : "Tap to flip"}</span>
                    </div>

                    {/* Question side */}
                    {!isFlipped ? (
                      <div className="flex-1 flex items-center justify-center relative z-10">
                        <div className="text-center space-y-3">
                          <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-snug">{currentFlashcard.topicName}</h3>
                          <p className="text-xs text-slate-500">Recall the formula and key points before flipping</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col justify-center gap-4 relative z-10 animate-in fade-in zoom-in-95 duration-200">
                        {currentFlashcard.formula && <FormulaArt formula={currentFlashcard.formula} />}
                        {currentFlashcard.keyPoints && (
                          <div className="bg-slate-950/80 rounded-2xl border border-slate-800 p-4">
                            <p className="text-xs font-bold text-indigo-300 uppercase mb-2">Key Points</p>
                            {currentFlashcard.keyPoints.split("\n").filter(Boolean).map((pt: string, i: number) => (
                              <div key={i} className="flex items-start gap-2 text-sm text-slate-300 mb-1.5">
                                <span className="text-indigo-400 mt-0.5 shrink-0">•</span>
                                <span>{pt}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {currentFlashcard.notes && (
                          <div className="text-xs text-amber-300/80 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                            ⚡ {currentFlashcard.notes}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Interval stepper */}
                    <div className="grid grid-cols-6 gap-1.5 mt-4 relative z-10">
                      {INTERVALS.map(step => {
                        const done = (currentFlashcard.completedIntervals || "").split(",").map(Number).includes(step);
                        const isCur = step === currentFlashcard.currentIntervalDay && currentFlashcard.status !== "completed";
                        return (
                          <div key={step} className={`py-1.5 rounded-lg text-center text-[11px] font-extrabold border transition-all ${done ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" : isCur ? "bg-rose-600 text-white border-rose-400 shadow-md scale-105" : "bg-slate-950 text-slate-600 border-slate-800"}`}>
                            {step}d{done && <span className="block text-[8px] text-emerald-400">✓</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Rating buttons — only show when flipped */}
                  {isFlipped && (
                    <div className="grid grid-cols-4 gap-2 animate-in fade-in duration-200">
                      {ratingBtns.map(btn => (
                        <button key={btn.value}
                          onClick={() => handleRateAndAdvance(Number(currentFlashcard.id), btn.value)}
                          disabled={ratingLoadingId === Number(currentFlashcard.id)}
                          className={`py-3 rounded-2xl text-white font-bold text-xs sm:text-sm shadow-lg ${btn.cls} transition-all flex flex-col items-center gap-1 disabled:opacity-50`}>
                          <span className="text-lg">{btn.icon}</span>
                          {btn.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {!isFlipped && (
                    <p className="text-center text-xs text-slate-600">After recalling, tap the card to reveal the formula and rate yourself</p>
                  )}
                </>
              )}

              {flashcardIndex >= filteredItems.length - 1 && filteredItems.length > 0 && (
                <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-6 text-center">
                  <Trophy className="w-10 h-10 text-amber-400 mx-auto mb-2" />
                  <h4 className="font-extrabold text-white text-lg">All cards reviewed!</h4>
                  <p className="text-sm text-slate-400 mt-1">Great session. Come back tomorrow for the next scheduled intervals.</p>
                  <button onClick={() => { setFlashcardIndex(0); setIsFlipped(false); }} className="mt-4 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm">Restart Deck</button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* LIST MODE */}
      {reviewMode === "list" && (
        filteredItems.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center max-w-xl mx-auto">
            <Sparkles className="w-10 h-10 text-indigo-400 mx-auto mb-3" />
            <h3 className="font-extrabold text-lg text-white mb-2">
              {filter === "due_or_overdue" ? "All caught up! 🎉" : "No items here"}
            </h3>
            <p className="text-sm text-slate-400 mb-6">
              {filter === "due_or_overdue" ? "No pending revisions — add new topics to start tracking!" : "Try a different filter."}
            </p>
            <button onClick={() => openAddModal()} className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm inline-flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add First Topic
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map(item => {
              const isOverdue = item.status !== "completed" && item.nextRevisionDate < today;
              const isDue = item.status !== "completed" && item.nextRevisionDate === today;
              const isDone = item.status === "completed";
              const strength = memoryStrength(item);
              const subjColor = item.subject === "Physics" ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30" : item.subject === "Chemistry" ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" : "bg-amber-500/20 text-amber-300 border-amber-500/30";

              return (
                <div key={item.id} className={`bg-slate-900 border rounded-2xl p-5 transition-all flex flex-col justify-between gap-4 ${isOverdue ? "border-rose-500/60 bg-rose-950/10" : isDue ? "border-amber-500/50" : isDone ? "border-emerald-500/40 bg-emerald-950/10 opacity-85" : "border-slate-800 hover:border-slate-700"}`}>
                  {/* Top section */}
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex flex-wrap gap-1.5">
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border uppercase ${subjColor}`}>{item.subject}</span>
                        {isOverdue && <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-500 text-white animate-pulse">Overdue</span>}
                        {isDue && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">Due Today</span>}
                        {isDone && <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Mastered 🏆</span>}
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => openAddModal(item)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDelete(Number(item.id))} disabled={loadingId === Number(item.id)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/50 text-slate-400 hover:text-rose-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>

                    <h4 className="font-bold text-base sm:text-lg text-white tracking-tight mb-1">{item.topicName}</h4>
                    <p className="text-xs text-slate-500 mb-3 flex items-center gap-2">
                      <BookOpen className="w-3.5 h-3.5" /> {item.chapter}
                      {!isDone && <span className="ml-auto text-slate-600">Next: {item.nextRevisionDate}</span>}
                    </p>

                    {/* Formula preview */}
                    {item.formula && (
                      <div className="mb-3">
                        <FormulaArt formula={item.formula} compact />
                      </div>
                    )}

                    {/* Memory strength bar */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 mb-1">
                        <span>Memory Strength</span>
                        <span className="text-white">{strength}%</span>
                      </div>
                      <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                        <div className={`h-full rounded-full transition-all duration-700 ${MEMORY_COLORS[Math.floor(strength / 17)] || "bg-emerald-500"}`} style={{ width: `${strength}%` }} />
                      </div>
                    </div>

                    {/* Interval steps */}
                    <div className="grid grid-cols-6 gap-1">
                      {INTERVALS.map(step => {
                        const done = (item.completedIntervals || "").split(",").map(Number).includes(step);
                        const isCur = step === item.currentIntervalDay && !isDone;
                        return (
                          <div key={step} className={`py-1 rounded-lg text-center text-[10px] font-extrabold border ${done ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" : isCur ? "bg-rose-600 text-white border-rose-400 scale-105" : "bg-slate-950 text-slate-700 border-slate-800"}`}>
                            {step}d{done && <div className="text-[7px] text-emerald-400">✓</div>}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Action row */}
                  {!isDone ? (
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase mb-2">How well did you remember?</p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {ratingBtns.map(btn => (
                          <button key={btn.value}
                            onClick={() => handleRateAndAdvance(Number(item.id), btn.value)}
                            disabled={ratingLoadingId === Number(item.id)}
                            className={`py-2 rounded-xl text-white font-bold text-[11px] shadow-md ${btn.cls} transition-all flex flex-col items-center gap-0.5 disabled:opacity-50`}>
                            <span className="text-base">{btn.icon}</span>
                            {btn.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 text-center py-2 text-xs font-bold text-emerald-400 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                        🎉 Locked in long-term memory!
                      </div>
                      <button onClick={() => handleDelete(Number(item.id))} className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/50 text-slate-400 hover:text-rose-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      )}

      {/* Add/Edit Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-rose-400" />
                {editingItem ? "Edit Revision Topic" : "Add Topic to 1→3→7→21→30→45 Queue"}
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"><X className="w-4 h-4" /></button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Subject</label>
                  <select value={newSubject} onChange={e => setNewSubject(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-rose-500">
                    {["Physics", "Chemistry", "Mathematics", "Biology"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Chapter</label>
                  <input type="text" required value={newChapter} onChange={e => setNewChapter(e.target.value)} placeholder="e.g. Rotational Dynamics" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-rose-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Topic / Formula Name (Front of card)</label>
                <input type="text" required value={newTopic} onChange={e => setNewTopic(e.target.value)} placeholder="e.g. Banked Road Angle Formula" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-rose-500" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Formula (LaTeX or plain text — shown on card flip)</label>
                <input type="text" value={newFormula} onChange={e => setNewFormula(e.target.value)} placeholder="e.g. \tan\theta = \frac{v^2}{rg} or KE = (1/2)Iw^2" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm font-mono focus:outline-none focus:border-rose-500" />
                {newFormula && (
                  <div className="mt-2">
                    <p className="text-[10px] text-slate-500 mb-1 font-bold uppercase">Preview:</p>
                    <FormulaArt formula={newFormula} compact />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Key Points (one per line)</label>
                <textarea rows={3} value={newKeyPoints} onChange={e => setNewKeyPoints(e.target.value)} placeholder={"At mean position: KE = max, PE = 0\nTotal energy = (1/2)mw²A² = constant\nCheck if road is smooth or rough"} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-rose-500" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">CET Tip / Quick Notes (Optional)</label>
                <input type="text" value={newNotes} onChange={e => setNewNotes(e.target.value)} placeholder="e.g. High yield! At least 2 Qs in every shift" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-rose-500" />
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-400">
                <strong className="text-slate-300">Auto-scheduling:</strong> Day 1 review scheduled for tomorrow. Based on self-rating after each review, the engine advances (Easy/Medium/Hard) or resets (Forgot) the interval.
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-sm font-medium hover:bg-slate-800">Cancel</button>
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 text-white text-sm font-bold shadow-lg hover:from-rose-500 hover:to-pink-500">
                  {editingItem ? "Save Changes" : "Add to Queue"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
