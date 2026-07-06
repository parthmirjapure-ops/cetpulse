"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Award,
  Sparkles,
  Lock,
  Unlock,
  Plus,
  Trash2,
  Clock,
  Smartphone,
} from "lucide-react";
import confetti from "canvas-confetti";

interface DetoxFocusViewProps {
  currentUser: any;
  distractions: any[];
  onRefresh: () => void;
}

export default function DetoxFocusView({
  currentUser,
  distractions,
  onRefresh,
}: DetoxFocusViewProps) {
  const [timerDuration, setTimerDuration] = useState(60 * 60); // default 60 mins in seconds
  const [timeLeft, setTimeLeft] = useState(60 * 60);
  const [isActive, setIsActive] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Modal form state
  const [lockedMinutes, setLockedMinutes] = useState(120);
  const [appDistractedBy, setAppDistractedBy] = useState("None (Successful Detox)");
  const [status, setStatus] = useState<"completed" | "failed">("completed");
  const [reflection, setReflection] = useState("");

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      handleTimerComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const handleTimerComplete = async () => {
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#8b5cf6", "#10b981", "#f59e0b"],
      });
    } catch (e) {}

    const mins = Math.round(timerDuration / 60);
    try {
      await fetch("/api/distractions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser?.id || "user-dropper-1",
          date: new Date().toISOString().split("T")[0],
          lockedDurationMinutes: mins,
          appDistractedBy: "None (Successful Detox)",
          status: "completed",
          reflection: `Completed ${mins} minutes Deep Focus Timer session without touching the phone!`,
        }),
      });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleSaveLog = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/distractions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser?.id || "user-dropper-1",
          date: new Date().toISOString().split("T")[0],
          lockedDurationMinutes: Number(lockedMinutes),
          appDistractedBy,
          status,
          reflection,
        }),
      });
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLog = async (id: number) => {
    if (!confirm("Delete this detox log?")) return;
    try {
      await fetch(`/api/distractions/${id}`, { method: "DELETE" });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  // Compute metrics
  const totalLockedHours = distractions
    .filter((d) => d.status === "completed")
    .reduce((a, b) => a + b.lockedDurationMinutes / 60, 0);

  const successfulSessions = distractions.filter((d) => d.status === "completed").length;
  const failedSessions = distractions.filter((d) => d.status === "failed").length;

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-violet-950/60 via-slate-900 to-slate-900 border border-violet-500/30 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="space-y-2 max-w-2xl z-10">
          <div className="inline-flex items-center space-x-2 bg-violet-500/20 text-violet-300 border border-violet-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <ShieldAlert className="w-3.5 h-3.5 text-violet-400" />
            <span>Digital Detox & Phone Locker • Zero Distraction Zone</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Protect Your Attention From Instagram & Reels
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Every time you check WhatsApp or Shorts during study hours, it takes 23 minutes to regain deep focus. Lock your phone away, run the Pomodoro Timer, and earn <strong>Zero Distraction Badges</strong> to boost your Focus Score!
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-violet-500/25 flex items-center space-x-2 shrink-0 z-10 transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Log Phone Lock Session</span>
        </button>
      </div>

      {/* Focus Timer & Badges Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pomodoro Timer Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md flex flex-col justify-between items-center text-center">
          <div className="w-full flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center">
              <Clock className="w-4 h-4 mr-1.5 text-violet-400" /> Deep Focus Timer
            </span>
            <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              +2 Focus Score on finish
            </span>
          </div>

          {/* Time Display */}
          <div className="my-6">
            <div className="text-5xl sm:text-6xl font-black font-mono text-white tracking-tighter drop-shadow-md">
              {formatTime(timeLeft)}
            </div>
            <div className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">
              {isActive ? "🔥 Deep Study in Progress..." : "Select Duration & Start Focus Lock"}
            </div>
          </div>

          {/* Duration Selector */}
          {!isActive && (
            <div className="flex items-center justify-center space-x-2 mb-6">
              {[30, 60, 90, 120].map((mins) => (
                <button
                  key={mins}
                  onClick={() => {
                    setTimerDuration(mins * 60);
                    setTimeLeft(mins * 60);
                  }}
                  className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all ${
                    timerDuration === mins * 60
                      ? "bg-violet-600 text-white border-violet-400 shadow-md"
                      : "bg-slate-950 text-slate-400 border-slate-800 hover:text-white"
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
          )}

          {/* Controls */}
          <div className="flex items-center justify-center space-x-3 w-full">
            <button
              onClick={() => setIsActive(!isActive)}
              className={`flex-1 py-3 px-6 rounded-2xl font-bold text-sm text-white shadow-lg flex items-center justify-center space-x-2 transition-all ${
                isActive
                  ? "bg-amber-600 hover:bg-amber-500 shadow-amber-500/25"
                  : "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-violet-500/25"
              }`}
            >
              {isActive ? (
                <>
                  <Pause className="w-5 h-5 fill-white" />
                  <span>Pause Timer</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-white" />
                  <span>Start Focus Lock</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                setIsActive(false);
                setTimeLeft(timerDuration);
              }}
              className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Badges & Stats Hub */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base text-white mb-4 flex items-center justify-between">
              <span className="flex items-center">
                <Award className="w-5 h-5 mr-2 text-amber-400" />
                Zero Distraction Achievement Badges
              </span>
              <span className="text-xs font-semibold text-violet-400 bg-violet-500/10 px-2.5 py-1 rounded-full border border-violet-500/20">
                Total Locked: {totalLockedHours.toFixed(1)} hrs
              </span>
            </h3>

            {/* Badges Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-950/80 border border-amber-500/30 p-3.5 rounded-2xl text-center relative overflow-hidden group">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto mb-2 font-bold text-lg">
                  🛡️
                </div>
                <div className="font-bold text-xs text-white">Reels Slayer</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Resisted Reels during study</div>
              </div>

              <div className="bg-slate-950/80 border border-emerald-500/30 p-3.5 rounded-2xl text-center relative overflow-hidden group">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-2 font-bold text-lg">
                  🔥
                </div>
                <div className="font-bold text-xs text-white">Iron Will</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{successfulSessions} clean sessions</div>
              </div>

              <div className="bg-slate-950/80 border border-indigo-500/30 p-3.5 rounded-2xl text-center relative overflow-hidden group">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto mb-2 font-bold text-lg">
                  🎯
                </div>
                <div className="font-bold text-xs text-white">COEP Mindset</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Focus Score 90+</div>
              </div>

              <div className="bg-slate-950/80 border border-violet-500/30 p-3.5 rounded-2xl text-center relative overflow-hidden group">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center mx-auto mb-2 font-bold text-lg">
                  🔒
                </div>
                <div className="font-bold text-xs text-white">50h Locker</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{totalLockedHours >= 50 ? "Unlocked!" : `${50 - Math.round(totalLockedHours)}h remaining`}</div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-400 gap-2">
            <span>📊 <strong>Session Breakdown:</strong> {successfulSessions} Successful Detox vs {failedSessions} Distracted Sessions</span>
            <span className="text-violet-400 font-bold">Focus Rating: {currentUser?.focusScore}/100</span>
          </div>
        </div>
      </div>

      {/* Distraction Logs List */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md">
        <h3 className="font-bold text-base text-white mb-4 flex items-center justify-between">
          <span>Phone Locker & Distraction Logs</span>
          <span className="text-xs text-slate-400 font-normal">Track what triggers distraction</span>
        </h3>

        {distractions.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-sm">
            No phone lock sessions recorded yet. Start the Deep Focus Timer or log a session above!
          </div>
        ) : (
          <div className="space-y-3">
            {distractions.map((log) => {
              const isClean = log.status === "completed";

              return (
                <div
                  key={log.id}
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
                    isClean
                      ? "bg-slate-950/60 border-slate-800 hover:border-emerald-500/30"
                      : "bg-rose-950/10 border-rose-500/30 hover:border-rose-500/50"
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div
                      className={`p-2.5 rounded-xl border shrink-0 ${
                        isClean
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                          : "bg-rose-500/10 border-rose-500/30 text-rose-400"
                      }`}
                    >
                      {isClean ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                    </div>

                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-white text-sm">
                          {log.lockedDurationMinutes} mins Phone Lock
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            isClean
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                          }`}
                        >
                          {isClean ? "✓ Successful Detox" : `⚠️ Distracted by ${log.appDistractedBy}`}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        {log.date} • {log.reflection || "No reflection notes added."}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteLog(log.id)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/50 text-slate-400 hover:text-rose-400 transition-colors shrink-0"
                    title="Delete Log"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
              <h3 className="font-bold text-white text-base flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-violet-400" />
                <span>Log Phone Locker / Distraction Event</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveLog} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Duration Locked (Mins)
                  </label>
                  <input
                    type="number"
                    min="15"
                    max="600"
                    step="15"
                    required
                    value={lockedMinutes}
                    onChange={(e) => setLockedMinutes(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Session Outcome
                  </label>
                  <select
                    value={status}
                    onChange={(e: any) => setStatus(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  >
                    <option value="completed">Completed (Clean Detox)</option>
                    <option value="failed">Unlocked Early (Distracted)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  App Distracted By / Trigger
                </label>
                <select
                  value={appDistractedBy}
                  onChange={(e) => setAppDistractedBy(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
                >
                  <option value="None (Successful Detox)">None (Successful 100% Detox)</option>
                  <option value="Instagram Reels">Instagram Reels</option>
                  <option value="WhatsApp">WhatsApp Messages</option>
                  <option value="YouTube Shorts">YouTube Shorts</option>
                  <option value="Snapchat">Snapchat / Telegram</option>
                  <option value="Other App">Other App</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Reflection / Focus Notes
                </label>
                <textarea
                  rows={3}
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="e.g. Put phone in drawer during Vectors practice. Felt urge to check Reels after 50 mins but stayed strong!"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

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
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold shadow-lg shadow-violet-500/25 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50"
                >
                  {loading ? "Saving..." : "Save Lock Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
