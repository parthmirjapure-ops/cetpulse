"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Zap,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Plus,
  Trash2,
  User,
  X,
} from "lucide-react";
import confetti from "canvas-confetti";
import FormulaArt from "@/components/FormulaArt";

interface Flashcard {
  id: number | string;
  subject: "Physics" | "Chemistry" | "Mathematics" | "Biology";
  chapter: string;
  question: string;
  formula: string;
  explanation: string;
  tip: string;
  isCustom?: boolean;
}

const HIGH_YIELD_FLASHCARDS: Flashcard[] = [
  {
    id: 1,
    subject: "Physics",
    chapter: "Rotational Dynamics",
    question: "Angle of Banking without friction (v_max formula)",
    formula: "v = \\sqrt{r \\cdot g \\cdot \\tan \\theta} \\implies \\tan \\theta = \\frac{v^2}{r \\cdot g}",
    explanation: "For maximum speed on a banked road with friction coefficient \\mu:\nv_{max} = \\sqrt{r g \\cdot \\frac{\\mu + \\tan \\theta}{1 - \\mu \\tan \\theta}}",
    tip: "High yield in CET! Check if surface is smooth (\\mu = 0) vs rough.",
  },
  {
    id: 2,
    subject: "Mathematics",
    chapter: "Integration & Calculus Shortcuts",
    question: "King's Property for Definite Integrals",
    formula: "\\int_{a}^{b} f(x) dx = \\int_{a}^{b} f(a + b - x) dx",
    explanation: "Used to simplify trig integrals like \\int_{0}^{\\pi/2} \\frac{\\sin^n x}{\\sin^n x + \\cos^n x} dx = \\frac{\\pi}{4}.",
    tip: "At least 2 questions (4 marks) in CET directly use King's property!",
  },
  {
    id: 3,
    subject: "Chemistry",
    chapter: "Electrochemistry",
    question: "Nernst Equation at 298 K",
    formula: "E_{cell} = E^0_{cell} - \\frac{0.0592}{n} \\log_{10} Q",
    explanation: "Q is reaction quotient: [Products]^p / [Reactants]^r. Solids & pure liquids are taken as 1.",
    tip: "Remember: n is total number of electrons transferred in balanced cell reaction.",
  },
  {
    id: 4,
    subject: "Mathematics",
    chapter: "Vectors & 3D Geometry",
    question: "Shortest Distance between Skew Lines in 3D",
    formula: "d = \\left| \\frac{(\\vec{b}_1 \\times \\vec{b}_2) \\cdot (\\vec{a}_2 - \\vec{a}_1)}{|\\vec{b}_1 \\times \\vec{b}_2|} \\right|",
    explanation: "Lines are \\vec{r} = \\vec{a}_1 + \\lambda \\vec{b}_1 and \\vec{r} = \\vec{a}_2 + \\mu \\vec{b}_2.",
    tip: "If lines intersect, shortest distance d = 0.",
  },
  {
    id: 5,
    subject: "Physics",
    chapter: "Oscillations & Wave Optics",
    question: "Total Energy of Particle performing SHM",
    formula: "E_{total} = \\frac{1}{2} m w^2 A^2",
    explanation: "At mean position: KE = max, PE = 0. At extreme: PE = max, KE = 0. Total energy remains constant.",
    tip: "Ratio of KE to PE at distance x: \\frac{KE}{PE} = \\frac{A^2 - x^2}{x^2}.",
  },
  {
    id: 6,
    subject: "Chemistry",
    chapter: "Chemical Thermodynamics",
    question: "Work Done in Reversible Isothermal Process",
    formula: "W_{max} = -2.303 \\cdot n \\cdot R \\cdot T \\cdot \\log_{10} \\left( \\frac{V_2}{V_1} \\right) = -2.303 n R T \\log_{10} \\left( \\frac{P_1}{P_2} \\right)",
    explanation: "In isothermal process \\Delta U = 0, so Q = -W.",
    tip: "Pay attention to sign conventions: Work done BY system is negative.",
  },
];

interface FormulaFlashcardsViewProps {
  currentUser: any;
}

export default function FormulaFlashcardsView({ currentUser }: FormulaFlashcardsViewProps) {
  const [customCards, setCustomCards] = useState<Flashcard[]>([]);
  const [loadingCustom, setLoadingCustom] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState<"All" | "Built-in" | "My Cards">("All");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Add card form state
  const [newSubject, setNewSubject] = useState("Physics");
  const [newChapter, setNewChapter] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [newFormula, setNewFormula] = useState("");
  const [newExplanation, setNewExplanation] = useState("");
  const [newTip, setNewTip] = useState("");

  const fetchCustomCards = async () => {
    if (!currentUser?.id) {
      setLoadingCustom(false);
      return;
    }
    setLoadingCustom(true);
    try {
      const res = await fetch(`/api/flashcards?userId=${currentUser.id}`);
      const data = await res.json();
      if (data.success) {
        setCustomCards(
          data.data.map((c: any) => ({
            id: c.id,
            subject: c.subject,
            chapter: c.chapter,
            question: c.question,
            formula: c.formula,
            explanation: c.explanation,
            tip: c.tip,
            isCustom: true,
          }))
        );
      }
    } catch (err) {
      console.error("Error fetching custom flashcards:", err);
    } finally {
      setLoadingCustom(false);
    }
  };

  useEffect(() => {
    fetchCustomCards();
  }, [currentUser?.id]);

  const allCards: Flashcard[] = [...HIGH_YIELD_FLASHCARDS, ...customCards];

  const filteredCards = allCards.filter((c) => {
    if (subjectFilter !== "All" && c.subject !== subjectFilter) return false;
    if (sourceFilter === "Built-in" && c.isCustom) return false;
    if (sourceFilter === "My Cards" && !c.isCustom) return false;
    return true;
  });

  const card = filteredCards[currentIndex] || filteredCards[0];

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [subjectFilter, sourceFilter, customCards.length]);

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (filteredCards.length ? (prev + 1) % filteredCards.length : 0));
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (filteredCards.length ? (prev - 1 + filteredCards.length) % filteredCards.length : 0));
  };

  const handleGotIt = () => {
    setKnownCount((prev) => prev + 1);
    try {
      confetti({ particleCount: 50, spread: 50, origin: { y: 0.7 } });
    } catch (e) {}
    handleNext();
  };

  const handleNeedsReview = () => {
    setReviewCount((prev) => prev + 1);
    handleNext();
  };

  const handleOpenAddModal = () => {
    setNewSubject("Physics");
    setNewChapter("");
    setNewQuestion("");
    setNewFormula("");
    setNewExplanation("");
    setNewTip("");
    setIsAddModalOpen(true);
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChapter || !newQuestion || !newFormula) {
      alert("Please fill chapter, question, and formula fields.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser?.id || "user-dropper-1",
          subject: newSubject,
          chapter: newChapter,
          question: newQuestion,
          formula: newFormula,
          explanation: newExplanation,
          tip: newTip,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setIsAddModalOpen(false);
        await fetchCustomCards();
      } else {
        alert("Failed to save flashcard: " + data.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCard = async (id: number | string) => {
    if (!confirm("Delete this custom flashcard?")) return;
    try {
      await fetch(`/api/flashcards/${id}`, { method: "DELETE" });
      setCustomCards((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-violet-950/80 via-slate-900 to-slate-900 border border-violet-500/30 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="space-y-2 max-w-2xl z-10">
          <div className="inline-flex items-center space-x-2 bg-violet-500/20 text-violet-300 border border-violet-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 text-violet-400" />
            <span>MHT-CET High-Yield Formula Flashcard Deck</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Rapid Speed Revision + Your Own Cards
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Flip through essential CET shortcut formulas, and add your own tricky formulas or mnemonic notes to build a personal revision deck!
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0 z-10">
          <div className="flex items-center space-x-4 bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
            <div className="text-center">
              <div className="text-xl font-extrabold text-emerald-400">{knownCount}</div>
              <div className="text-[10px] text-slate-400 uppercase font-bold">Got It</div>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div className="text-center">
              <div className="text-xl font-extrabold text-rose-400">{reviewCount}</div>
              <div className="text-[10px] text-slate-400 uppercase font-bold">Review</div>
            </div>
          </div>

          <button
            onClick={handleOpenAddModal}
            className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold px-5 py-3.5 rounded-2xl shadow-lg shadow-violet-500/25 flex items-center space-x-2 transition-all text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add My Card</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {["All", "Physics", "Chemistry", "Mathematics", "Biology"].map((subj) => (
            <button
              key={subj}
              onClick={() => setSubjectFilter(subj)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                subjectFilter === subj
                  ? "bg-violet-600 text-white border border-violet-400 shadow-md"
                  : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
              }`}
            >
              {subj}
            </button>
          ))}

          <span className="w-px h-5 bg-slate-800 mx-1" />

          {(["All", "Built-in", "My Cards"] as const).map((src) => (
            <button
              key={src}
              onClick={() => setSourceFilter(src)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 ${
                sourceFilter === src
                  ? "bg-indigo-600 text-white border border-indigo-400 shadow-md"
                  : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
              }`}
            >
              {src === "My Cards" && <User className="w-3 h-3" />}
              <span>{src} {src === "My Cards" ? `(${customCards.length})` : ""}</span>
            </button>
          ))}
        </div>

        <span className="text-xs font-bold text-slate-400">
          Card {filteredCards.length ? currentIndex + 1 : 0} of {filteredCards.length}
        </span>
      </div>

      {/* Interactive Flip Card */}
      {loadingCustom ? (
        <div className="py-20 text-center text-slate-400 text-sm font-semibold">Loading your flashcards...</div>
      ) : filteredCards.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center max-w-xl mx-auto my-8">
          <Zap className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="font-extrabold text-lg text-white mb-1">No flashcards match this filter</h3>
          <p className="text-sm text-slate-400 mb-6">Try a different subject filter, or add your own custom card!</p>
          <button
            onClick={handleOpenAddModal}
            className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm transition-all shadow-md inline-flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Your First Card</span>
          </button>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto">
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className={`min-h-[300px] sm:min-h-[340px] rounded-3xl p-6 sm:p-8 border cursor-pointer transition-all duration-300 transform flex flex-col justify-between shadow-2xl relative overflow-hidden ${
              isFlipped
                ? "bg-gradient-to-br from-indigo-950/90 via-slate-900 to-slate-900 border-indigo-500/60"
                : "bg-slate-900 border-slate-800 hover:border-slate-700"
            }`}
          >
            {/* Top Badge */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 uppercase tracking-wider">
                  {card.subject} • {card.chapter}
                </span>
                {card.isCustom && (
                  <span className="text-[10px] font-extrabold px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <User className="w-3 h-3" /> My Card
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {card.isCustom && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCard(card.id);
                    }}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/50 text-slate-400 hover:text-rose-400 transition-colors"
                    title="Delete this card"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <span className="text-[11px] text-slate-500 font-semibold hidden sm:inline">
                  {isFlipped ? "💡 Formula & Derivation" : "👆 Click to Flip"}
                </span>
              </div>
            </div>

            {/* Main Content */}
            <div className="my-auto text-center space-y-4">
              {!isFlipped ? (
                <div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-snug">
                    {card.question}
                  </h3>
                  <p className="text-xs text-slate-400 mt-3">
                    Recall the standard formula and sign conventions in your mind, then click to check!
                  </p>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
                  <FormulaArt formula={card.formula} />
                  {card.explanation && (
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium whitespace-pre-line">
                      {card.explanation}
                    </p>
                  )}
                  {card.tip && (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs text-left font-semibold">
                      ⚡ CET Exam Tip: {card.tip}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Controls inside Card */}
            <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
              <span>MHT-CET 2027 High Yield</span>
              <span>Tap anywhere to flip</span>
            </div>
          </div>

          {/* External Action Buttons */}
          <div className="flex items-center justify-between mt-6 gap-4">
            <button
              onClick={handlePrev}
              className="p-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
              title="Previous Card"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 flex-1 justify-center max-w-sm">
              <button
                onClick={handleNeedsReview}
                className="flex-1 py-3 px-4 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold text-xs sm:text-sm border border-rose-500/40 transition-all flex items-center justify-center space-x-1.5"
              >
                <AlertCircle className="w-4 h-4" />
                <span>Needs Review</span>
              </button>

              <button
                onClick={handleGotIt}
                className="flex-1 py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center space-x-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Got It!</span>
              </button>
            </div>

            <button
              onClick={handleNext}
              className="p-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
              title="Next Card"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Add Custom Flashcard Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
              <h3 className="font-bold text-white text-base flex items-center space-x-2">
                <Plus className="w-5 h-5 text-violet-400" />
                <span>Add Your Own Flashcard</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCard} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Subject
                  </label>
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500"
                  >
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Biology">Biology</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Chapter Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newChapter}
                    onChange={(e) => setNewChapter(e.target.value)}
                    placeholder="e.g. Electrochemistry"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Question / Card Title (front side)
                </label>
                <input
                  type="text"
                  required
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="e.g. Formula for kinetic energy of rotation"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Formula (back side)
                </label>
                <input
                  type="text"
                  required
                  value={newFormula}
                  onChange={(e) => setNewFormula(e.target.value)}
                  placeholder="e.g. KE = (1/2) I w^2"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm font-mono focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Explanation (Optional)
                </label>
                <textarea
                  rows={2}
                  value={newExplanation}
                  onChange={(e) => setNewExplanation(e.target.value)}
                  placeholder="Additional context or derivation notes..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  CET Exam Tip (Optional)
                </label>
                <input
                  type="text"
                  value={newTip}
                  onChange={(e) => setNewTip(e.target.value)}
                  placeholder="e.g. Common trap: forgetting to convert to radians"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-sm font-medium hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold shadow-lg shadow-violet-500/25 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save My Flashcard"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
