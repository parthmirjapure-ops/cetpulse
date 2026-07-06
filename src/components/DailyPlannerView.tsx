"use client";

import React, { useState, useEffect } from "react";
import {
  CalendarDays, Plus, CheckCircle2, Clock, Trash2, X,
  BookOpen, Flame, ChevronLeft, ChevronRight, Zap, Target, Edit2,
} from "lucide-react";

interface DailyPlannerViewProps {
  currentUser: any;
  onRefresh: () => void;
}

const SESSION_TYPES = ["Study", "Revision", "PYQ Practice", "Mock Test", "Break"];
const SUBJECTS = ["Physics", "Chemistry", "Mathematics", "Biology", "Multiple Subjects"];
const SESSION_COLORS: Record<string, string> = {
  Study: "indigo", Revision: "rose", "PYQ Practice": "amber", "Mock Test": "emerald", Break: "slate",
};
const COLOR_CLASSES: Record<string, string> = {
  indigo: "border-indigo-500/40 bg-indigo-500/10 text-indigo-300",
  rose: "border-rose-500/40 bg-rose-500/10 text-rose-300",
  amber: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  emerald: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  slate: "border-slate-700 bg-slate-800/50 text-slate-400",
};

export default function DailyPlannerView({ currentUser, onRefresh }: DailyPlannerViewProps) {
  const todayStr = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [fSubject, setFSubject] = useState("Physics");
  const [fChapter, setFChapter] = useState("");
  const [fType, setFType] = useState("Study");
  const [fStartTime, setFStartTime] = useState("09:00");
  const [fMinutes, setFMinutes] = useState(90);

  const fetchSessions = async () => {
    if (!currentUser?.id) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/planner?userId=${currentUser.id}&date=${selectedDate}`);
      const data = await res.json();
      if (data.success) setSessions(data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSessions(); }, [currentUser?.id, selectedDate]);

  const navigateDate = (delta: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + delta);
    setSelectedDate(d.toISOString().split("T")[0]);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      userId: currentUser?.id, date: selectedDate,
      subject: fSubject, chapter: fChapter || fSubject,
      plannedMinutes: fMinutes, startTime: fStartTime, sessionType: fType,
    };
    try {
      if (editingId) {
        await fetch("/api/planner", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editingId, subject: fSubject, chapter: fChapter, sessionType: fType, startTime: fStartTime, plannedMinutes: fMinutes }) });
      } else {
        await fetch("/api/planner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      }
      setIsModalOpen(false);
      setEditingId(null);
      fetchSessions();
    } catch (e) { console.error(e); }
  };

  const markDone = async (id: number, current: string) => {
    const status = current === "done" ? "planned" : "done";
    await fetch("/api/planner", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status, actualMinutes: status === "done" ? (sessions.find(s => s.id === id)?.plannedMinutes || 0) : 0 }) });
    fetchSessions();
  };

  const markSkip = async (id: number) => {
    await fetch("/api/planner", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status: "skipped" }) });
    fetchSessions();
  };

  const deleteSession = async (id: number) => {
    if (!confirm("Delete this planned session?")) return;
    await fetch(`/api/planner?id=${id}`, { method: "DELETE" });
    fetchSessions();
  };

  const openEdit = (s: any) => {
    setEditingId(s.id); setFSubject(s.subject); setFChapter(s.chapter); setFType(s.sessionType); setFStartTime(s.startTime); setFMinutes(s.plannedMinutes);
    setIsModalOpen(true);
  };

  const plannedMin = sessions.reduce((a, s) => a + (s.plannedMinutes || 0), 0);
  const doneMin = sessions.filter(s => s.status === "done").reduce((a, s) => a + (s.plannedMinutes || 0), 0);
  const doneCount = sessions.filter(s => s.status === "done").length;
  const isToday = selectedDate === todayStr;

  const sortedSessions = [...sessions].sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-950/70 via-slate-900 to-slate-900 border border-blue-500/30 p-6 sm:p-8 shadow-xl">
        <div className="absolute -right-12 -top-12 w-56 h-56 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 border border-blue-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
              <CalendarDays className="w-3.5 h-3.5" /> Daily Study Planner
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Plan → Execute → Track</h2>
            <p className="text-sm text-slate-300 mt-1 max-w-xl leading-relaxed">
              Schedule your sessions for the day with time slots, mark them done as you complete them, and see how close you are to your daily target.
            </p>
          </div>

          {/* Progress for today */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 min-w-[180px] text-center shrink-0">
            <div className="text-3xl font-black text-blue-400">{(doneMin / 60).toFixed(1)}<span className="text-sm font-normal text-slate-400">h</span></div>
            <div className="text-xs text-slate-400 mt-0.5">of {(plannedMin / 60).toFixed(1)}h planned done</div>
            <div className="mt-3 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all" style={{ width: `${plannedMin ? Math.min(100, (doneMin / plannedMin) * 100) : 0}%` }} />
            </div>
            <div className="text-[10px] text-slate-500 mt-1">{doneCount}/{sessions.length} sessions done</div>
          </div>
        </div>
      </div>

      {/* Date Navigator */}
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-2xl p-3">
        <button onClick={() => navigateDate(-1)} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"><ChevronLeft className="w-5 h-5" /></button>
        <div className="text-center">
          <div className="font-extrabold text-white text-base">{isToday ? "Today" : new Date(selectedDate).toLocaleDateString("en-IN", { weekday: "long" })}</div>
          <div className="text-xs text-slate-400">{new Date(selectedDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</div>
        </div>
        <div className="flex items-center gap-2">
          {!isToday && <button onClick={() => setSelectedDate(todayStr)} className="text-xs font-bold text-indigo-400 hover:text-indigo-300 px-2 py-1 rounded-lg border border-indigo-500/30 bg-indigo-500/10">Today</button>}
          <button onClick={() => navigateDate(1)} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"><ChevronRight className="w-5 h-5" /></button>
        </div>
      </div>

      {/* Sessions List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-16 text-center text-slate-500 text-sm">Loading planner...</div>
        ) : sortedSessions.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 border-dashed rounded-3xl p-12 text-center">
            <CalendarDays className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <h3 className="font-bold text-white text-base mb-1">No sessions planned for this day</h3>
            <p className="text-sm text-slate-500 mb-5">Add study sessions, revision slots, or mock test blocks</p>
            <button onClick={() => { setEditingId(null); setIsModalOpen(true); }} className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm inline-flex items-center gap-2">
              <Plus className="w-4 h-4" /> Plan First Session
            </button>
          </div>
        ) : (
          sortedSessions.map(session => {
            const color = SESSION_COLORS[session.sessionType] || "indigo";
            const clss = COLOR_CLASSES[color];
            const isDone = session.status === "done";
            const isSkipped = session.status === "skipped";
            return (
              <div key={session.id} className={`flex items-center gap-4 rounded-2xl border p-4 transition-all ${isDone ? "bg-emerald-950/10 border-emerald-500/30 opacity-80" : isSkipped ? "border-slate-800 opacity-50" : `border-slate-800 hover:border-slate-700`}`}>
                {/* Time */}
                <div className="text-center shrink-0 w-14">
                  <div className={`text-sm font-extrabold ${isDone ? "text-emerald-400" : "text-white"}`}>{session.startTime}</div>
                  <div className="text-[10px] text-slate-500">{session.plannedMinutes}min</div>
                </div>

                <div className={`w-1 h-12 rounded-full shrink-0 ${isDone ? "bg-emerald-500" : color === "indigo" ? "bg-indigo-500" : color === "rose" ? "bg-rose-500" : color === "amber" ? "bg-amber-500" : color === "emerald" ? "bg-emerald-500" : "bg-slate-600"}`} />

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${clss}`}>{session.sessionType}</span>
                    <span className="text-xs font-semibold text-slate-300 truncate">{session.subject}</span>
                  </div>
                  <div className="text-sm font-bold text-white truncate">{session.chapter}</div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {!isSkipped && (
                    <button onClick={() => markDone(session.id, session.status)} className={`p-2 rounded-xl transition-colors ${isDone ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-800 hover:bg-emerald-900/50 text-slate-400 hover:text-emerald-400"}`} title={isDone ? "Mark as planned" : "Mark as done"}>
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={() => openEdit(session)} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => deleteSession(session.id)} className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/50 text-slate-400 hover:text-rose-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            );
          })
        )}

        <button onClick={() => { setEditingId(null); setFSubject("Physics"); setFChapter(""); setFType("Study"); setFStartTime("09:00"); setFMinutes(90); setIsModalOpen(true); }} className="w-full rounded-2xl border border-dashed border-slate-800 hover:border-blue-500/50 text-slate-500 hover:text-blue-400 py-3 text-sm font-semibold transition-colors flex items-center justify-center gap-2">
          <Plus className="w-4 h-4" /> Add Session
        </button>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
              <h3 className="font-bold text-white text-sm flex items-center gap-2"><CalendarDays className="w-4 h-4 text-blue-400" />{editingId ? "Edit Session" : "Plan Study Session"}</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"><X className="w-4 h-4" /></button>
            </div>

            <form onSubmit={handleAdd} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Subject</label>
                  <select value={fSubject} onChange={e => setFSubject(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500">
                    {SUBJECTS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Type</label>
                  <select value={fType} onChange={e => setFType(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500">
                    {SESSION_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Chapter / Topic</label>
                <input type="text" value={fChapter} onChange={e => setFChapter(e.target.value)} placeholder="e.g. Integration, Electrochemistry..." className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Start Time</label>
                  <input type="time" value={fStartTime} onChange={e => setFStartTime(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Duration: {fMinutes}min</label>
                  <input type="range" min="15" max="240" step="15" value={fMinutes} onChange={e => setFMinutes(Number(e.target.value))} className="w-full accent-blue-500 mt-2" />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-800 pt-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-sm font-medium hover:bg-slate-800">Cancel</button>
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold shadow-lg hover:from-blue-500 hover:to-indigo-500">
                  {editingId ? "Save Changes" : "Add to Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
