"use client";

import React, { useState, useMemo } from "react";
import {
  User, LogOut, Save, Trash2, Award, Flame, Clock, Target,
  GraduationCap, Shield, Edit2, X, CalendarDays, Trophy, Zap, BrainCircuit,
} from "lucide-react";

interface ProfileViewProps {
  currentUser: any;
  authUser: any;
  studyLogs: any[];
  revisions: any[];
  mockTests: any[];
  distractions: any[];
  onSignOut: () => Promise<void>;
  onRefresh: () => void;
}

const COLLEGES = [
  "COEP Tech Pune - Computer Engineering",
  "VJTI Mumbai - Information Technology",
  "PICT Pune - Computer Engineering",
  "ICT Mumbai - Chemical Engineering",
  "SPCE Mumbai - Mechanical Engineering",
  "VIT Pune - CSE / IT",
  "Walchand Sangli - CSE",
  "DJ Sanghvi Mumbai - Computer Engineering",
  "Custom Goal (99.99%ile Target)",
];

export default function ProfileView({
  currentUser, authUser, studyLogs, revisions, mockTests, distractions, onSignOut, onRefresh,
}: ProfileViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const [fName, setFName] = useState(currentUser?.name || "");
  const [fType, setFType] = useState(currentUser?.studentType || "fresher");
  const [fCollege, setFCollege] = useState(currentUser?.targetCollege || COLLEGES[0]);
  const [fPercentile, setFPercentile] = useState(currentUser?.targetPercentile || "99.50");
  const [fHours, setFHours] = useState(currentUser?.dailyTargetHours || 8);
  const [fExamDate, setFExamDate] = useState(currentUser?.targetExamDateTime || "2027-05-10T09:00");

  const openEdit = () => {
    setFName(currentUser?.name || "");
    setFType(currentUser?.studentType || "fresher");
    setFCollege(currentUser?.targetCollege || COLLEGES[0]);
    setFPercentile(currentUser?.targetPercentile || "99.50");
    setFHours(currentUser?.dailyTargetHours || 8);
    setFExamDate(currentUser?.targetExamDateTime || "2027-05-10T09:00");
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser?.id) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fName, studentType: fType, targetCollege: fCollege,
          targetPercentile: fPercentile, dailyTargetHours: fHours, targetExamDateTime: fExamDate,
        }),
      });
      const data = await res.json();
      if (data.success) { setIsEditing(false); onRefresh(); }
      else alert("Save failed: " + data.error);
    } catch { alert("Save failed. Try again."); }
    finally { setSaving(false); }
  };

  const handleLogout = async () => {
    if (!confirm("Log out of CETPulse? Your data stays saved to your account.")) return;
    setSigningOut(true);
    try { await onSignOut(); window.location.href = "/login"; }
    catch { setSigningOut(false); }
  };

  const handleResetData = async () => {
    if (!currentUser?.id) return;
    if (!confirm("⚠️ Reset ALL data (logs, revisions, mocks, notes, planner) to zero? This cannot be undone!")) return;
    if (!confirm("Are you absolutely sure? Everything will be wiped.")) return;
    const res = await fetch(`/api/users/${currentUser.id}/reset`, { method: "POST" });
    const data = await res.json();
    if (data.success) { alert("All data reset."); window.location.reload(); }
    else alert("Reset failed: " + data.error);
  };

  // ---- Achievements (computed) ----
  const totalPyqs = studyLogs.reduce((a, l) => a + (l.pyqSolvedCount || 0), 0);
  const masteredCount = revisions.filter(r => r.status === "completed").length;
  const bestMock = mockTests.length ? Math.max(...mockTests.map(m => m.totalScore)) : 0;
  const detoxHours = currentUser?.distractionLockHoursTotal || 0;
  const totalHours = currentUser?.totalStudyHours || 0;

  const ACHIEVEMENTS = [
    { icon: "🌱", name: "First Step", desc: "Log your first study session", done: studyLogs.length >= 1 },
    { icon: "📚", name: "10 Hour Club", desc: "Log 10+ total study hours", done: totalHours >= 10 },
    { icon: "🔥", name: "Half Century", desc: "Log 50+ total study hours", done: totalHours >= 50 },
    { icon: "💯", name: "Century Scholar", desc: "Log 100+ total study hours", done: totalHours >= 100 },
    { icon: "⚡", name: "PYQ Warrior", desc: "Solve 100+ PYQs", done: totalPyqs >= 100 },
    { icon: "🎯", name: "PYQ Machine", desc: "Solve 500+ PYQs", done: totalPyqs >= 500 },
    { icon: "🧠", name: "Memory Master", desc: "Master 1 topic (all 6 intervals)", done: masteredCount >= 1 },
    { icon: "👑", name: "Revision King", desc: "Master 10 topics fully", done: masteredCount >= 10 },
    { icon: "🏆", name: "Mock Starter", desc: "Take your first mock test", done: mockTests.length >= 1 },
    { icon: "🚀", name: "150+ Scorer", desc: "Score 150+ in a PCM mock", done: bestMock >= 150 },
    { icon: "💎", name: "170+ Elite", desc: "Score 170+ in a PCM mock", done: bestMock >= 170 },
    { icon: "🛡️", name: "Detox Warrior", desc: "10+ hours of phone lock", done: detoxHours >= 10 },
  ];
  const unlockedCount = ACHIEVEMENTS.filter(a => a.done).length;

  // ---- Study heatmap: last 12 weeks ----
  const heatmap = useMemo(() => {
    const days: { date: string; minutes: number }[] = [];
    const map: Record<string, number> = {};
    studyLogs.forEach(l => { map[l.date] = (map[l.date] || 0) + (l.durationMinutes || 0); });
    for (let i = 83; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().split("T")[0];
      days.push({ date: key, minutes: map[key] || 0 });
    }
    return days;
  }, [studyLogs]);

  const heatColor = (min: number) =>
    min === 0 ? "bg-slate-800/60" :
    min < 60 ? "bg-emerald-900" :
    min < 120 ? "bg-emerald-700" :
    min < 240 ? "bg-emerald-500" : "bg-emerald-400";

  const activeDays = heatmap.filter(d => d.minutes > 0).length;

  if (!currentUser) return null;
  const isDropper = currentUser.studentType === "dropper";
  const memberSince = currentUser.createdAt
    ? new Date(currentUser.createdAt._seconds ? currentUser.createdAt._seconds * 1000 : currentUser.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
    : "2026";

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-4xl mx-auto">
      {/* Profile Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-900 border border-indigo-500/30 p-6 sm:p-8 shadow-xl">
        <div className="absolute -right-12 -top-12 w-56 h-56 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <img src={currentUser.avatar} alt={currentUser.name}
            className="w-20 h-20 rounded-3xl object-cover border-2 border-indigo-500/50 shadow-lg bg-slate-800" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-2xl font-extrabold text-white tracking-tight truncate">{currentUser.name}</h2>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold uppercase ${isDropper ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"}`}>
                {isDropper ? "Dropper" : "Fresher"}
              </span>
            </div>
            <p className="text-sm text-slate-400 mt-0.5 truncate">{currentUser.email}</p>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-indigo-400" />
              {currentUser.targetCollege} • Aim {currentUser.targetPercentile}%ile • Member since {memberSince}
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button onClick={openEdit} className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-bold flex items-center gap-2 transition-colors">
              <Edit2 className="w-4 h-4" /> Edit
            </button>
            <button onClick={handleLogout} disabled={signingOut}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold flex items-center gap-2 shadow-lg shadow-rose-500/25 transition-colors disabled:opacity-60">
              <LogOut className="w-4 h-4" /> {signingOut ? "Logging out..." : "Log Out"}
            </button>
          </div>
        </div>

        {/* Quick stats */}
        <div className="relative z-10 mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: Clock, label: "Study Hours", val: `${totalHours.toFixed(1)}h`, color: "text-indigo-400" },
            { icon: Flame, label: "Day Streak", val: currentUser.currentStreak, color: "text-amber-400" },
            { icon: BrainCircuit, label: "Topics Mastered", val: masteredCount, color: "text-rose-400" },
            { icon: Trophy, label: "Best Mock", val: bestMock ? `${bestMock}/200` : "—", color: "text-emerald-400" },
          ].map(s => (
            <div key={s.label} className="bg-slate-950/70 rounded-2xl p-3.5 border border-slate-800 text-center">
              <s.icon className={`w-5 h-5 mx-auto mb-1 ${s.color}`} />
              <div className="text-lg font-black text-white">{s.val}</div>
              <div className="text-[10px] text-slate-500 font-bold uppercase">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Study Heatmap */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-emerald-400" /> Last 12 Weeks Activity
          </h3>
          <span className="text-xs font-bold text-emerald-400">{activeDays} active days</span>
        </div>
        <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-2" style={{ gridTemplateRows: "repeat(7, minmax(0,1fr))" }}>
          {heatmap.map(d => (
            <div key={d.date} title={`${d.date}: ${(d.minutes / 60).toFixed(1)}h`}
              className={`w-3.5 h-3.5 rounded-[4px] ${heatColor(d.minutes)} transition-colors`} />
          ))}
        </div>
        <div className="flex items-center gap-2 mt-3 text-[10px] text-slate-500">
          <span>Less</span>
          {["bg-slate-800/60", "bg-emerald-900", "bg-emerald-700", "bg-emerald-500", "bg-emerald-400"].map(c => (
            <div key={c} className={`w-3 h-3 rounded-[3px] ${c}`} />
          ))}
          <span>More</span>
        </div>
      </div>

      {/* Achievements */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" /> Achievements
          </h3>
          <span className="text-xs font-bold text-amber-400">{unlockedCount} / {ACHIEVEMENTS.length} unlocked</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {ACHIEVEMENTS.map(a => (
            <div key={a.name} className={`rounded-2xl border p-3.5 text-center transition-all ${a.done ? "bg-amber-500/10 border-amber-500/40 shadow-md" : "bg-slate-950/60 border-slate-800 opacity-50 grayscale"}`}>
              <div className="text-2xl mb-1">{a.icon}</div>
              <div className={`text-xs font-black ${a.done ? "text-amber-300" : "text-slate-500"}`}>{a.name}</div>
              <div className="text-[10px] text-slate-500 mt-0.5 leading-tight">{a.desc}</div>
              {a.done && <div className="text-[9px] font-bold text-emerald-400 mt-1">✓ UNLOCKED</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-slate-900 border border-rose-500/20 rounded-3xl p-6 shadow-md">
        <h3 className="font-bold text-rose-300 text-base flex items-center gap-2 mb-3">
          <Shield className="w-5 h-5" /> Account Actions
        </h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <button onClick={handleLogout} className="rounded-2xl border border-slate-700 bg-slate-950 hover:bg-slate-800 p-4 text-left transition-colors">
            <div className="flex items-center gap-2 text-white font-bold text-sm mb-1"><LogOut className="w-4 h-4 text-slate-400" /> Log Out</div>
            <p className="text-xs text-slate-500">Sign out from this device. Data stays saved in your account.</p>
          </button>
          <button onClick={handleResetData} className="rounded-2xl border border-rose-500/30 bg-rose-950/20 hover:bg-rose-950/40 p-4 text-left transition-colors">
            <div className="flex items-center gap-2 text-rose-300 font-bold text-sm mb-1"><Trash2 className="w-4 h-4" /> Reset All Data</div>
            <p className="text-xs text-slate-500">Wipe all logs, revisions, mocks, notes & stats. Cannot be undone.</p>
          </button>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
              <h3 className="font-bold text-white text-sm flex items-center gap-2"><User className="w-4 h-4 text-indigo-400" /> Edit Profile & Strategy</h3>
              <button onClick={() => setIsEditing(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">Name</label>
                <input type="text" required value={fName} onChange={e => setFName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">Student Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setFType("fresher")}
                    className={`rounded-xl border p-3 text-left text-xs font-bold transition-all ${fType === "fresher" ? "border-emerald-500 bg-emerald-500/10 text-white" : "border-slate-800 bg-slate-950 text-slate-400"}`}>
                    Fresher (Class 12)
                    <p className="text-[10px] font-normal text-slate-500 mt-0.5">College + CET together</p>
                  </button>
                  <button type="button" onClick={() => setFType("dropper")}
                    className={`rounded-xl border p-3 text-left text-xs font-bold transition-all ${fType === "dropper" ? "border-amber-500 bg-amber-500/10 text-white" : "border-slate-800 bg-slate-950 text-slate-400"}`}>
                    Dropper
                    <p className="text-[10px] font-normal text-slate-500 mt-0.5">Full-time CET prep</p>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">Target College</label>
                  <select value={fCollege} onChange={e => setFCollege(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500">
                    {COLLEGES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">Target %ile</label>
                  <input type="text" value={fPercentile} onChange={e => setFPercentile(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">Daily Target: {fHours} hrs</label>
                <input type="range" min="4" max="16" step="1" value={fHours} onChange={e => setFHours(Number(e.target.value))} className="w-full accent-indigo-500" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">Exam Date & Time (Countdown)</label>
                <input type="datetime-local" value={fExamDate} onChange={e => setFExamDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500" />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-sm font-medium hover:bg-slate-800">Cancel</button>
                <button type="submit" disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold shadow-lg hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 flex items-center gap-2">
                  <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
