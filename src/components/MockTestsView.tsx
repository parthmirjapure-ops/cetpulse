"use client";

import React, { useState } from "react";
import {
  Trophy,
  Plus,
  TrendingUp,
  Award,
  Clock,
  AlertTriangle,
  Trash2,
  Edit2,
  Calendar,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

interface MockTestsViewProps {
  currentUser: any;
  mockTests: any[];
  onRefresh: () => void;
}

export default function MockTestsView({
  currentUser,
  mockTests,
  onRefresh,
}: MockTestsViewProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTest, setEditingTest] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Form state
  const [testName, setTestName] = useState("");
  const [testType, setTestType] = useState("Full Length (PCM)");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [physicsScore, setPhysicsScore] = useState(40);
  const [chemistryScore, setChemistryScore] = useState(42);
  const [mathsScore, setMathsScore] = useState(80);
  const [percentile, setPercentile] = useState(99.40);
  const [rank, setRank] = useState(50);
  const [timeTakenMinutes, setTimeTakenMinutes] = useState(175);
  const [weakChapters, setWeakChapters] = useState("");
  const [mistakesLog, setMistakesLog] = useState("");

  const totalScore = Number(physicsScore) + Number(chemistryScore) + Number(mathsScore);

  const handleOpenModal = (testToEdit?: any) => {
    if (testToEdit) {
      setEditingTest(testToEdit);
      setTestName(testToEdit.testName);
      setTestType(testToEdit.testType);
      setDate(testToEdit.date);
      setPhysicsScore(testToEdit.physicsScore);
      setChemistryScore(testToEdit.chemistryScore);
      setMathsScore(testToEdit.mathsScore);
      setPercentile(testToEdit.percentile);
      setRank(testToEdit.rank);
      setTimeTakenMinutes(testToEdit.timeTakenMinutes);
      setWeakChapters(testToEdit.weakChapters || "");
      setMistakesLog(testToEdit.mistakesLog || "");
    } else {
      setEditingTest(null);
      setTestName(`Target PCM Mock Test #${mockTests.length + 1}`);
      setTestType("Full Length (PCM)");
      setDate(new Date().toISOString().split("T")[0]);
      setPhysicsScore(42);
      setChemistryScore(45);
      setMathsScore(84);
      setPercentile(99.65);
      setRank(45);
      setTimeTakenMinutes(170);
      setWeakChapters("");
      setMistakesLog("");
    }
    setIsModalOpen(true);
  };

  const handleSaveTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testName) return alert("Please enter test name");
    setLoading(true);

    try {
      if (editingTest) {
        await fetch(`/api/mock-tests/${editingTest.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            testName,
            testType,
            date,
            physicsScore,
            chemistryScore,
            mathsScore,
            percentile,
            rank,
            timeTakenMinutes,
            weakChapters,
            mistakesLog,
          }),
        });
      } else {
        await fetch("/api/mock-tests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: currentUser?.id || "user-dropper-1",
            testName,
            testType,
            date,
            physicsScore,
            chemistryScore,
            mathsScore,
            percentile,
            rank,
            timeTakenMinutes,
            weakChapters,
            mistakesLog,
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

  const handleDeleteTest = async (id: number) => {
    if (!confirm("Delete this mock test score?")) return;
    try {
      await fetch(`/api/mock-tests/${id}`, { method: "DELETE" });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  // Compute summary metrics
  const bestTest = mockTests.length > 0 ? [...mockTests].sort((a, b) => b.totalScore - a.totalScore)[0] : null;
  const avgScore = mockTests.length > 0 ? Math.round(mockTests.reduce((a, b) => a + b.totalScore, 0) / mockTests.length) : 0;
  const highestPercentile = mockTests.length > 0 ? Math.max(...mockTests.map((t) => t.percentile)).toFixed(2) : "0.00";

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-950/60 via-slate-900 to-slate-900 border border-amber-500/30 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="space-y-2 max-w-2xl z-10">
          <div className="inline-flex items-center space-x-2 bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>MHT-CET PCM 200 Marks Format • No Negative Marking!</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Analyze Your Percentile & Rank Trajectory
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            In MHT-CET, Physics (50 marks) and Chemistry (50 marks) carry 1 mark per question, while Mathematics carries <strong>2 marks per question (100 marks total)</strong>! Since there is no negative marking, attempt 100% of questions and focus on accuracy in Mathematics!
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-amber-500/25 flex items-center space-x-2 shrink-0 z-10 transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Add Mock Test Score</span>
        </button>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-white">{bestTest ? bestTest.totalScore : "0"} / 200</div>
            <div className="text-xs text-slate-400 font-medium">Highest Mock Score</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-indigo-400">{highestPercentile} %ile</div>
            <div className="text-xs text-slate-400 font-medium">Best Percentile</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-emerald-400">{avgScore} / 200</div>
            <div className="text-xs text-slate-400 font-medium">Average Score</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-violet-400">{mockTests.length}</div>
            <div className="text-xs text-slate-400 font-medium">Total Mocks Logged</div>
          </div>
        </div>
      </div>

      {/* Tests List */}
      {mockTests.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center max-w-xl mx-auto my-8">
          <Trophy className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="font-extrabold text-lg text-white mb-1">No mock tests recorded yet</h3>
          <p className="text-sm text-slate-400 mb-6">
            Log your first full-length or sectional test to unlock weak chapter analytics and percentile trajectories!
          </p>
          <button
            onClick={() => handleOpenModal()}
            className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition-all shadow-md inline-flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Mock Test Score</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {mockTests.map((test) => {
            const isFullLength = test.testType.includes("Full Length");
            const pPct = (test.physicsScore / 50) * 100;
            const cPct = (test.chemistryScore / 50) * 100;
            const mPct = (test.mathsScore / 100) * 100;

            const weakList = test.weakChapters ? test.weakChapters.split(",").map((c: string) => c.trim()) : [];

            return (
              <div
                key={test.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl p-6 transition-all relative overflow-hidden group"
              >
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-800/80">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                          isFullLength
                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                            : "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                        }`}
                      >
                        {test.testType}
                      </span>
                      <span className="text-xs font-bold text-slate-400 bg-slate-800 px-2.5 py-0.5 rounded-full">
                        Rank: #{test.rank || "N/A"}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        {test.date}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {test.timeTakenMinutes} mins
                      </span>
                    </div>

                    <h3 className="font-extrabold text-xl text-white tracking-tight">{test.testName}</h3>
                  </div>

                  {/* Total Score & Percentile */}
                  <div className="flex items-center space-x-6 shrink-0 w-full md:w-auto justify-between md:justify-end">
                    <div className="text-right">
                      <div className="text-3xl font-black text-amber-400 font-mono">
                        {test.totalScore} <span className="text-sm font-normal text-slate-400">/ 200</span>
                      </div>
                      <div className="text-xs font-bold text-emerald-400 flex items-center justify-end">
                        <Sparkles className="w-3.5 h-3.5 mr-1" />
                        {test.percentile}%ile
                      </div>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => handleOpenModal(test)}
                        className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        title="Edit Test"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteTest(test.id)}
                        className="p-2.5 rounded-xl bg-slate-800 hover:bg-rose-900/50 text-slate-400 hover:text-rose-400 transition-colors"
                        title="Delete Test"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Section Breakdown Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
                  {/* Physics */}
                  <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
                    <div className="flex items-center justify-between text-xs font-bold mb-2">
                      <span className="text-indigo-400">Physics (50 marks)</span>
                      <span className="text-white font-mono">{test.physicsScore} / 50</span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                      <div style={{ width: `${pPct}%` }} className="bg-indigo-500 h-full rounded-full" />
                    </div>
                  </div>

                  {/* Chemistry */}
                  <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
                    <div className="flex items-center justify-between text-xs font-bold mb-2">
                      <span className="text-emerald-400">Chemistry (50 marks)</span>
                      <span className="text-white font-mono">{test.chemistryScore} / 50</span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                      <div style={{ width: `${cPct}%` }} className="bg-emerald-500 h-full rounded-full" />
                    </div>
                  </div>

                  {/* Mathematics */}
                  <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
                    <div className="flex items-center justify-between text-xs font-bold mb-2">
                      <span className="text-amber-400">Mathematics (100 marks!)</span>
                      <span className="text-white font-mono">{test.mathsScore} / 100</span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                      <div style={{ width: `${mPct}%` }} className="bg-amber-500 h-full rounded-full" />
                    </div>
                  </div>
                </div>

                {/* Weak Chapters & Mistakes Log */}
                {(test.weakChapters || test.mistakesLog) && (
                  <div className="mt-6 pt-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {test.weakChapters && (
                      <div className="bg-rose-950/20 border border-rose-500/20 p-3.5 rounded-2xl">
                        <span className="font-bold text-rose-300 uppercase tracking-wider block mb-2 flex items-center">
                          <AlertTriangle className="w-3.5 h-3.5 mr-1 text-rose-400" /> Weak Chapters to Target:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {weakList.map((chap: string, i: number) => (
                            <span key={i} className="bg-rose-500/10 text-rose-300 px-2 py-1 rounded-lg font-medium border border-rose-500/20">
                              {chap}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {test.mistakesLog && (
                      <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-2xl">
                        <span className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                          📝 Mistakes & Speed Analysis:
                        </span>
                        <p className="text-slate-400 italic leading-relaxed">
                          "{test.mistakesLog}"
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
              <h3 className="font-bold text-white text-base flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                <span>{editingTest ? "Edit Mock Test Score" : "Record MHT-CET PCM Mock Test"}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveTest} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Test Name
                  </label>
                  <input
                    type="text"
                    required
                    value={testName}
                    onChange={(e) => setTestName(e.target.value)}
                    placeholder="e.g. Target PCM Full Length #4"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Test Category
                  </label>
                  <select
                    value={testType}
                    onChange={(e) => setTestType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Full Length (PCM)">Full Length (PCM 200m)</option>
                    <option value="Full Length (PCB)">Full Length (PCB 200m)</option>
                    <option value="Sectional Physics">Sectional Physics (50m)</option>
                    <option value="Sectional Chemistry">Sectional Chemistry (50m)</option>
                    <option value="Sectional Maths">Sectional Maths (100m)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div>
                  <label className="block text-[11px] font-bold text-indigo-400 uppercase mb-1">
                    Physics (/50)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    required
                    value={physicsScore}
                    onChange={(e) => setPhysicsScore(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-base font-bold text-center focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-emerald-400 uppercase mb-1">
                    Chemistry (/50)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    required
                    value={chemistryScore}
                    onChange={(e) => setChemistryScore(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-base font-bold text-center focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-amber-400 uppercase mb-1">
                    Maths (/100)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={mathsScore}
                    onChange={(e) => setMathsScore(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-base font-bold text-center focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between px-4 py-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-sm font-bold text-amber-300">
                <span>Calculated Total Score (No Neg Marking):</span>
                <span className="text-xl font-black font-mono">{totalScore} / 200</span>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Percentile %ile
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    required
                    value={percentile}
                    onChange={(e) => setPercentile(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Estimated Rank
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={rank}
                    onChange={(e) => setRank(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Time (Mins)
                  </label>
                  <input
                    type="number"
                    min="30"
                    max="240"
                    required
                    value={timeTakenMinutes}
                    onChange={(e) => setTimeTakenMinutes(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Weak Chapters (Comma Separated)
                </label>
                <input
                  type="text"
                  value={weakChapters}
                  onChange={(e) => setWeakChapters(e.target.value)}
                  placeholder="e.g. Ionic Equilibria, Line & Plane in 3D"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Mistakes & Time Management Analysis
                </label>
                <textarea
                  rows={2}
                  value={mistakesLog}
                  onChange={(e) => setMistakesLog(e.target.value)}
                  placeholder="e.g. Got stuck on lengthy probability calculation. Need to memorize shortcut formulas..."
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
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white text-sm font-bold shadow-lg shadow-amber-500/25 hover:from-amber-500 hover:to-orange-500 disabled:opacity-50"
                >
                  {loading ? "Saving..." : editingTest ? "Update Test" : "Save Mock Score"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
