"use client";

import React, { useState, useEffect } from "react";
import { FileText, Plus, Pin, Trash2, Edit2, X, Search, BookOpen, Save } from "lucide-react";
import FormulaArt from "@/components/FormulaArt";

interface ChapterNotesViewProps {
  currentUser: any;
}

const COLORS = ["indigo", "rose", "amber", "emerald", "violet", "cyan"];
const COLOR_BORDER: Record<string, string> = {
  indigo: "border-indigo-500/50 shadow-indigo-500/10",
  rose: "border-rose-500/50 shadow-rose-500/10",
  amber: "border-amber-500/50 shadow-amber-500/10",
  emerald: "border-emerald-500/50 shadow-emerald-500/10",
  violet: "border-violet-500/50 shadow-violet-500/10",
  cyan: "border-cyan-500/50 shadow-cyan-500/10",
};
const COLOR_BADGE: Record<string, string> = {
  indigo: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
  rose: "bg-rose-500/20 text-rose-300 border-rose-500/30",
  amber: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  emerald: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  violet: "bg-violet-500/20 text-violet-300 border-violet-500/30",
  cyan: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
};

export default function ChapterNotesView({ currentUser }: ChapterNotesViewProps) {
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<any>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const [fSubject, setFSubject] = useState("Physics");
  const [fChapter, setFChapter] = useState("");
  const [fClassGrade, setFClassGrade] = useState("Class 12");
  const [fContent, setFContent] = useState("");
  const [fColor, setFColor] = useState("indigo");

  const fetchNotes = async () => {
    if (!currentUser?.id) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/notes?userId=${currentUser.id}`);
      const data = await res.json();
      if (data.success) setNotes(data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchNotes(); }, [currentUser?.id]);

  const openCreate = () => {
    setEditingNote(null);
    setFSubject("Physics"); setFChapter(""); setFClassGrade("Class 12"); setFContent(""); setFColor("indigo");
    setIsModalOpen(true);
  };

  const openEdit = (note: any) => {
    setEditingNote(note);
    setFSubject(note.subject); setFChapter(note.chapter); setFClassGrade(note.classGrade);
    setFContent(note.content); setFColor(note.color || "indigo");
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fContent.trim()) return alert("Please add note content");
    const payload = { userId: currentUser?.id, subject: fSubject, chapter: fChapter || fSubject, classGrade: fClassGrade, content: fContent, color: fColor };
    try {
      if (editingNote) {
        await fetch("/api/notes", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editingNote.id, ...payload }) });
      } else {
        await fetch("/api/notes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      }
      setIsModalOpen(false);
      fetchNotes();
    } catch (e) { console.error(e); }
  };

  const togglePin = async (note: any) => {
    await fetch("/api/notes", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: note.id, pinned: note.pinned ? 0 : 1 }) });
    fetchNotes();
  };

  const deleteNote = async (id: number) => {
    if (!confirm("Delete this note?")) return;
    await fetch(`/api/notes?id=${id}`, { method: "DELETE" });
    fetchNotes();
  };

  const filtered = notes.filter(n => {
    if (subjectFilter !== "All" && n.subject !== subjectFilter) return false;
    if (search && !n.chapter.toLowerCase().includes(search.toLowerCase()) && !n.content.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }).sort((a, b) => (b.pinned || 0) - (a.pinned || 0));

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-cyan-950/70 via-slate-900 to-slate-900 border border-cyan-500/30 p-6 sm:p-8 shadow-xl">
        <div className="absolute -right-12 -top-12 w-56 h-56 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
              <FileText className="w-3.5 h-3.5" /> Formula & Chapter Notes Bank
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Quick Notes & Formula Bank</h2>
            <p className="text-sm text-slate-300 mt-1 max-w-xl leading-relaxed">
              Save important formulas, derivation shortcuts, mnemonics, and chapter summaries. Pin the most important ones to the top.
            </p>
          </div>
          <button onClick={openCreate} className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold px-5 py-3 rounded-2xl shadow-lg flex items-center gap-2 transition-all shrink-0 text-sm">
            <Plus className="w-4 h-4" /> New Note
          </button>
        </div>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input type="text" placeholder="Search notes..." value={search} onChange={e => setSearch(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-white text-sm focus:outline-none focus:border-cyan-500" />
        </div>
        <select value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)} className="bg-slate-900 border border-slate-800 text-slate-200 text-sm font-semibold rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-500">
          {["All", "Physics", "Chemistry", "Mathematics", "Biology"].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Notes Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-500 text-sm">Loading notes...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-slate-900/60 border border-dashed border-slate-800 rounded-3xl p-12 text-center">
          <FileText className="w-10 h-10 text-slate-700 mx-auto mb-3" />
          <h3 className="font-bold text-white text-base mb-1">No notes yet</h3>
          <p className="text-sm text-slate-500 mb-5">Save important formulas, shortcuts, and summaries</p>
          <button onClick={openCreate} className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Create First Note
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(note => {
            const color = note.color || "indigo";
            const isExpanded = expandedId === note.id;
            const lines = note.content.split("\n");
            const preview = lines.slice(0, 3).join("\n");
            return (
              <div key={note.id} className={`bg-slate-900 border rounded-2xl p-4 shadow-lg transition-all hover:shadow-xl ${COLOR_BORDER[color] || COLOR_BORDER.indigo} ${note.pinned ? "ring-1 ring-offset-1 ring-offset-slate-900 ring-current" : ""}`}>
                {/* Top */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex flex-wrap gap-1.5">
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border uppercase ${COLOR_BADGE[color] || COLOR_BADGE.indigo}`}>{note.subject}</span>
                    <span className="text-[10px] text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">{note.classGrade}</span>
                    {note.pinned === 1 && <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded-full border border-amber-500/30">📌 Pinned</span>}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => togglePin(note)} className={`p-1.5 rounded-lg transition-colors ${note.pinned ? "text-amber-400 bg-amber-500/10" : "text-slate-500 hover:text-amber-400 bg-slate-800"}`} title="Pin/Unpin"><Pin className="w-3.5 h-3.5" /></button>
                    <button onClick={() => openEdit(note)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => deleteNote(note.id)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/50 text-slate-400 hover:text-rose-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>

                <h4 className="font-bold text-white text-sm mb-2 truncate">{note.chapter}</h4>

                <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {isExpanded ? note.content : preview}
                  {!isExpanded && lines.length > 3 && <span className="text-slate-600">...</span>}
                </div>

                {lines.length > 3 && (
                  <button onClick={() => setExpandedId(isExpanded ? null : note.id)} className="text-[10px] font-bold text-slate-500 hover:text-slate-300 mt-2 transition-colors">
                    {isExpanded ? "Show less ▲" : `Show ${lines.length - 3} more lines ▼`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
              <h3 className="font-bold text-white text-sm flex items-center gap-2"><FileText className="w-4 h-4 text-cyan-400" />{editingNote ? "Edit Note" : "New Formula / Chapter Note"}</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"><X className="w-4 h-4" /></button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 max-h-[78vh] overflow-y-auto">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Subject</label>
                  <select value={fSubject} onChange={e => setFSubject(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500">
                    {["Physics", "Chemistry", "Mathematics", "Biology"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Grade</label>
                  <select value={fClassGrade} onChange={e => setFClassGrade(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500">
                    <option>Class 12</option>
                    <option>Class 11</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Color</label>
                  <div className="flex gap-1.5 pt-1">
                    {COLORS.map(c => (
                      <button type="button" key={c} onClick={() => setFColor(c)} className={`w-6 h-6 rounded-full border-2 transition-all ${c === "indigo" ? "bg-indigo-500" : c === "rose" ? "bg-rose-500" : c === "amber" ? "bg-amber-500" : c === "emerald" ? "bg-emerald-500" : c === "violet" ? "bg-violet-500" : "bg-cyan-500"} ${fColor === c ? "border-white scale-125" : "border-transparent"}`} />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Chapter / Title</label>
                <input type="text" value={fChapter} onChange={e => setFChapter(e.target.value)} placeholder="e.g. Integration Shortcuts, Nernst Equation..." className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-cyan-500" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Notes / Formulas / Mnemonics</label>
                <textarea required rows={8} value={fContent} onChange={e => setFContent(e.target.value)} placeholder={"Write formulas, key points, mnemonics...\n\nExample:\nKing's Property: ∫f(x)dx = ∫f(a+b-x)dx\nUse when trig integrals with sin^n/(sin^n+cos^n)\n\nMnemonic: King takes both a and b!"} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm font-mono focus:outline-none focus:border-cyan-500 leading-relaxed resize-y" />
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-800 pt-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-sm font-medium hover:bg-slate-800">Cancel</button>
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-bold shadow-lg hover:from-cyan-500 hover:to-blue-500 flex items-center gap-2">
                  <Save className="w-4 h-4" /> {editingNote ? "Save Changes" : "Save Note"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
