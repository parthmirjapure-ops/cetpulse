"use client";

import React, { useState, useEffect } from "react";
import { Users, Link2, Unlink, Copy, Check, Flame, Clock, Target, Trophy, Sparkles, ShieldAlert } from "lucide-react";
import confetti from "canvas-confetti";

interface PartnerSyncViewProps {
  currentUser: any;
  onRefresh: () => void;
}

export default function PartnerSyncView({ currentUser, onRefresh }: PartnerSyncViewProps) {
  const [partnerData, setPartnerData] = useState<any>(null);
  const [partnerInput, setPartnerInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [linking, setLinking] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchPartner = async () => {
      if (!currentUser?.partnerId) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/partner?userId=${currentUser.id}&partnerId=${currentUser.partnerId}`);
        const data = await res.json();
        if (data.success) {
          setPartnerData(data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPartner();
  }, [currentUser]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentUser.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerInput.trim()) return;
    setLinking(true);
    try {
      const res = await fetch("/api/partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, partnerCode: partnerInput.trim(), action: "link" }),
      });
      const data = await res.json();
      if (data.success) {
        setPartnerData(data.data);
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: ["#ec4899", "#8b5cf6", "#f43f5e"] });
        onRefresh();
      } else {
        alert(data.error);
      }
    } catch (err) {
      alert("Failed to link partner.");
    } finally {
      setLinking(false);
    }
  };

  const handleUnlink = async () => {
    if (!confirm("Are you sure you want to disconnect from your partner?")) return;
    setLinking(true);
    try {
      const res = await fetch("/api/partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, action: "unlink" }),
      });
      if ((await res.json()).success) {
        setPartnerData(null);
        setPartnerInput("");
        onRefresh();
      }
    } catch (err) {}
    finally { setLinking(false); }
  };

  const sendFocusZap = () => {
    alert(`Focus Zap sent to ${partnerData.name}! Their phone will buzz if Smart Wake is enabled.`);
  };

  if (loading) return <div className="text-center py-20 text-slate-500">Syncing connection...</div>;

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      <div className="bg-gradient-to-r from-pink-950/80 via-slate-900 to-indigo-950/80 border border-pink-500/30 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute -left-10 -top-10 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center space-x-2 bg-pink-500/20 text-pink-300 border border-pink-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <Users className="w-3.5 h-3.5" /> Duo Mode • Couple Sync
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Mutual Accountability Neural Link
          </h2>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            Link your accounts to track each other's MHT-CET progress live. See study hours, streaks, and send remote Focus Zaps to keep each other disciplined.
          </p>
        </div>
      </div>

      {!partnerData ? (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-md text-center">
            <h3 className="font-bold text-lg text-white mb-2">1. Your Sync Code</h3>
            <p className="text-xs text-slate-400 mb-6">Share this unique code with your partner.</p>
            <div className="bg-slate-950 border border-slate-700 rounded-xl p-4 flex items-center justify-between mb-4">
              <span className="font-mono text-pink-400 font-bold tracking-wider">{currentUser.id}</span>
              <button onClick={handleCopyCode} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors">
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-md text-center">
            <h3 className="font-bold text-lg text-white mb-2">2. Connect Partner</h3>
            <p className="text-xs text-slate-400 mb-6">Enter your partner's Sync Code below.</p>
            <form onSubmit={handleLink} className="space-y-4">
              <input
                type="text"
                required
                value={partnerInput}
                onChange={(e) => setPartnerInput(e.target.value)}
                placeholder="Paste code here..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-center text-white text-sm font-mono focus:outline-none focus:border-pink-500"
              />
              <button disabled={linking} type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-600 to-indigo-600 text-white font-bold shadow-lg shadow-pink-500/25 hover:from-pink-500 hover:to-indigo-500 disabled:opacity-50 flex items-center justify-center gap-2">
                <Link2 className="w-4 h-4" /> {linking ? "Connecting..." : "Initialize Link"}
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-pink-500/30 rounded-3xl p-6 shadow-md flex flex-col md:flex-row items-center gap-6 md:gap-12 relative overflow-hidden">
            {/* You */}
            <div className="flex-1 w-full text-center">
              <img src={currentUser.avatar} className="w-20 h-20 rounded-full mx-auto border-4 border-indigo-500 shadow-lg mb-3 bg-slate-800" />
              <h3 className="font-black text-xl text-white">{currentUser.name}</h3>
              <p className="text-xs font-bold text-indigo-400 uppercase mt-1">You</p>
              
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3">
                  <Clock className="w-4 h-4 text-indigo-400 mx-auto mb-1" />
                  <div className="font-black text-white text-lg">{currentUser.totalStudyHours.toFixed(1)}h</div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Total Study</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3">
                  <Flame className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                  <div className="font-black text-white text-lg">{currentUser.currentStreak}</div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Day Streak</div>
                </div>
              </div>
            </div>

            {/* Connection Link */}
            <div className="shrink-0 flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-pink-500/20 flex items-center justify-center border-2 border-pink-500/50 animate-pulse">
                <Link2 className="w-5 h-5 text-pink-400" />
              </div>
              <button onClick={handleUnlink} className="mt-4 text-[10px] font-bold text-slate-500 hover:text-rose-400 flex items-center gap-1 transition-colors">
                <Unlink className="w-3 h-3" /> Disconnect
              </button>
            </div>

            {/* Partner */}
            <div className="flex-1 w-full text-center">
              <img src={partnerData.avatar} className="w-20 h-20 rounded-full mx-auto border-4 border-pink-500 shadow-lg mb-3 bg-slate-800" />
              <h3 className="font-black text-xl text-white">{partnerData.name}</h3>
              <p className="text-xs font-bold text-pink-400 uppercase mt-1">Partner</p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3">
                  <Clock className="w-4 h-4 text-pink-400 mx-auto mb-1" />
                  <div className="font-black text-white text-lg">{partnerData.totalStudyHours.toFixed(1)}h</div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Total Study</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3">
                  <Flame className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                  <div className="font-black text-white text-lg">{partnerData.currentStreak}</div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Day Streak</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <button onClick={sendFocusZap} className="p-5 rounded-3xl border border-amber-500/30 bg-amber-950/20 hover:bg-amber-950/40 transition-all flex items-center justify-center gap-3 text-amber-300 font-bold group">
              <Sparkles className="w-5 h-5 group-hover:scale-125 transition-transform" /> Send Focus Zap
            </button>
            <button onClick={() => alert("Future feature: This will trigger the native mobile blocker on their phone.")} className="p-5 rounded-3xl border border-rose-500/30 bg-rose-950/20 hover:bg-rose-950/40 transition-all flex items-center justify-center gap-3 text-rose-300 font-bold group">
              <ShieldAlert className="w-5 h-5 group-hover:scale-125 transition-transform" /> Force Detox Lock
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
