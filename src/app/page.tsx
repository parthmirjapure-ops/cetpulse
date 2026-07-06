"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuth, AuthUser } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import MobileNav from "@/components/MobileNav";
import MobileFeatureDrawer from "@/components/MobileFeatureDrawer";
import ProfileView from "@/components/ProfileView";
import DashboardOverview from "@/components/DashboardOverview";
import SpacedRepetitionView from "@/components/SpacedRepetitionView";
import StudyLogsView from "@/components/StudyLogsView";
import MockTestsView from "@/components/MockTestsView";
import SyllabusTrackerView from "@/components/SyllabusTrackerView";
import DetoxFocusView from "@/components/DetoxFocusView";
import CollegePredictorView from "@/components/CollegePredictorView";
import FormulaFlashcardsView from "@/components/FormulaFlashcardsView";
import WeeklyReportView from "@/components/WeeklyReportView";
import DailyPlannerView from "@/components/DailyPlannerView";
import ChapterNotesView from "@/components/ChapterNotesView";
import PartnerSyncView from "@/components/PartnerSyncView";
import SmartWakeBuzz from "@/components/SmartWakeBuzz";
import { Sparkles, Zap, RefreshCw } from "lucide-react";

export default function HomePage() {
  const { user: authUser, loading: authLoading, signOut, firebaseConfigured } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [studyLogs, setStudyLogs] = useState<any[]>([]);
  const [revisions, setRevisions] = useState<any[]>([]);
  const [mockTests, setMockTests] = useState<any[]>([]);
  const [distractions, setDistractions] = useState<any[]>([]);

  const hasInitialised = useRef(false);

  // Safety: if loading takes > 8 seconds, show error instead of infinite spinner
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (loading) {
        setLoading(false);
        setLoadError(true);
      }
    }, 8000);
    return () => clearTimeout(timeout);
  }, [loading]);

  // Redirect to login if Firebase is configured but user is not logged in
  useEffect(() => {
    if (!authLoading && !authUser && firebaseConfigured) {
      router.replace("/login");
    }
  }, [authUser, authLoading, router, firebaseConfigured]);

  // Main data boot
  useEffect(() => {
    if (authLoading) return;
    if (hasInitialised.current) return;
    hasInitialised.current = true;

    const boot = async () => {
      setLoadError(false);
      setLoading(true);

      try {
        // === Case 1: Firebase is configured and user is logged in ===
        if (authUser && firebaseConfigured) {
          await loadAuthenticatedUser(authUser);
          return;
        }

        // === Case 2: Firebase not configured — load first DB user as demo ===
        if (!firebaseConfigured) {
          const res = await fetch("/api/users");
          const data = await res.json();
          if (data.success && data.data.length > 0) {
            const u = data.data.find((u: any) => u.studentType === "dropper") || data.data[0];
            setCurrentUser(u);
            await loadUserData(u.id);
          } else {
            // No users at all — still release the loading state
            setLoading(false);
          }
          return;
        }

        // === Case 3: Firebase configured but user not ready yet — wait briefly ===
        setLoading(false);
      } catch (err) {
        console.error("Boot error:", err);
        setLoading(false);
        setLoadError(true);
      }
    };

    boot();
  }, [authLoading, authUser, firebaseConfigured]);

  const loadAuthenticatedUser = async (authUserInfo: AuthUser) => {
    try {
      // Try GET existing profile
      const res = await fetch(`/api/users/${authUserInfo.uid}`);
      const data = await res.json();

      if (data.success && data.data) {
        setCurrentUser(data.data);
        await loadUserData(data.data.id);
        return;
      }

      // Create new profile
      const createRes = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: authUserInfo.uid,
          name: authUserInfo.name || authUserInfo.email.split("@")[0],
          email: authUserInfo.email,
          studentType: "fresher",
          targetCollege: "COEP Tech Pune - CSE",
          targetPercentile: "99.50",
          dailyTargetHours: 8,
        }),
      });
      const createData = await createRes.json();
      if (createData.success && createData.data) {
        setCurrentUser(createData.data);
        await loadUserData(createData.data.id);
      } else {
        setLoading(false);
      }
    } catch (err) {
      console.error("Profile load error:", err);
      setLoading(false);
      setLoadError(true);
    }
  };

  const loadUserData = async (userId: string) => {
    try {
      const [logsRes, revsRes, mocksRes, detoxRes] = await Promise.all([
        fetch(`/api/study-logs?userId=${userId}`),
        fetch(`/api/revisions?userId=${userId}`),
        fetch(`/api/mock-tests?userId=${userId}`),
        fetch(`/api/distractions?userId=${userId}`),
      ]);

      const [logsData, revsData, mocksData, detoxData] = await Promise.all([
        logsRes.json(), revsRes.json(), mocksRes.json(), detoxRes.json(),
      ]);

      if (logsData.success) setStudyLogs(logsData.data);
      if (revsData.success) setRevisions(revsData.data);
      if (mocksData.success) setMockTests(mocksData.data);
      if (detoxData.success) setDistractions(detoxData.data);
    } catch (err) {
      console.error("Data fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshAll = async () => {
    if (!currentUser?.id) return;
    setIsRefreshing(true);
    try {
      // Refresh the profile too
      const res = await fetch(`/api/users/${currentUser.id}`);
      const data = await res.json();
      if (data.success && data.data) setCurrentUser(data.data);

      await loadUserData(currentUser.id);
    } catch (err) {
      console.error(err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleRetry = () => {
    hasInitialised.current = false;
    setLoadError(false);
    setLoading(true);
    router.refresh();
  };

  // Compute streak from real logged days
  const computedStreak = (() => {
    if (!studyLogs.length) return 0;
    const dates = new Set(studyLogs.map((l: any) => l.date));
    let streak = 0;
    const d = new Date();
    if (!dates.has(d.toISOString().split("T")[0])) d.setDate(d.getDate() - 1);
    while (dates.has(d.toISOString().split("T")[0])) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  })();

  const effectiveUser = currentUser ? { ...currentUser, currentStreak: computedStreak } : null;
  const today = new Date().toISOString().split("T")[0];
  const dueRevisionCount = revisions.filter(r => r.status !== "completed" && r.nextRevisionDate <= today).length;

  // === AUTH LOADING SCREEN (while Firebase checks session) ===
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex flex-col items-center justify-center space-y-5">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-xl shadow-indigo-500/20 animate-pulse">
          <Zap className="w-8 h-8 text-white fill-white" />
        </div>
        <div className="text-center space-y-1">
          <h3 className="text-lg font-bold text-white">CETPulse 2027</h3>
          <p className="text-xs text-slate-400">Verifying your session...</p>
        </div>
      </div>
    );
  }

  // === ERROR / TIMEOUT SCREEN ===
  if (loadError) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex flex-col items-center justify-center space-y-5 p-6">
        <div className="w-16 h-16 rounded-3xl bg-rose-500/20 flex items-center justify-center border border-rose-500/30">
          <Sparkles className="w-8 h-8 text-rose-400" />
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-lg font-bold text-white">Could not connect</h3>
          <p className="text-sm text-slate-400 max-w-sm">
            Could not load your profile. Check your internet connection or try signing out and back in.
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleRetry} className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm flex items-center gap-2 transition-colors">
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
          {firebaseConfigured && (
            <button onClick={() => router.replace("/login")} className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm transition-colors">
              Back to Login
            </button>
          )}
        </div>
      </div>
    );
  }

  // === REDIRECT STATE — Firebase configured but no user yet ===
  if (!authUser && firebaseConfigured) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex flex-col items-center justify-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-xl animate-pulse">
          <Zap className="w-7 h-7 text-white fill-white" />
        </div>
        <p className="text-sm text-slate-400">Redirecting to login...</p>
      </div>
    );
  }

  // === MAIN APP ===
  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col lg:flex-row pb-16 lg:pb-0">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        dueRevisionCount={dueRevisionCount}
        totalHours={effectiveUser?.totalStudyHours || 0}
        studentType={effectiveUser?.studentType || "dropper"}
      />

      <div className="flex-1 flex flex-col min-w-0 max-w-7xl mx-auto w-full">
        <Header
          currentUser={effectiveUser}
          onOpenProfile={() => setActiveTab("profile")}
          onRefreshData={handleRefreshAll}
          isRefreshing={isRefreshing}
          authUser={authUser}
          onSignOut={signOut}
        />

        <main className="flex-1 p-4 sm:p-6 md:p-8">
          {/* Inner loading — profile & data fetching */}
          {loading ? (
            <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-5">
              <div className="relative">
                <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-xl shadow-indigo-500/20">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <div className="absolute -inset-1 rounded-3xl border-2 border-indigo-500/40 animate-ping" />
              </div>
              <div className="text-center space-y-1">
                <h3 className="text-base font-bold text-white">Loading your dashboard...</h3>
                <p className="text-xs text-slate-500">Fetching logs, revisions & mock scores</p>
              </div>
            </div>
          ) : (
            <>
              {activeTab === "dashboard" && (
                <DashboardOverview
                  currentUser={effectiveUser}
                  studyLogs={studyLogs}
                  revisions={revisions}
                  mockTests={mockTests}
                  onNavigate={setActiveTab}
                />
              )}
              {activeTab === "revisions" && (
                <SpacedRepetitionView currentUser={effectiveUser} revisions={revisions} onRefresh={handleRefreshAll} />
              )}
              {activeTab === "planner" && (
                <DailyPlannerView currentUser={effectiveUser} onRefresh={handleRefreshAll} />
              )}
              {activeTab === "notes" && <ChapterNotesView currentUser={effectiveUser} />}
              {activeTab === "flashcards" && <FormulaFlashcardsView currentUser={effectiveUser} />}
              {activeTab === "partner" && (
                <PartnerSyncView currentUser={effectiveUser} onRefresh={handleRefreshAll} />
              )}
              {activeTab === "study-logs" && (
                <StudyLogsView currentUser={effectiveUser} studyLogs={studyLogs} onRefresh={handleRefreshAll} />
              )}
              {activeTab === "mock-tests" && (
                <MockTestsView currentUser={effectiveUser} mockTests={mockTests} onRefresh={handleRefreshAll} />
              )}
              {activeTab === "predictor" && (
                <CollegePredictorView currentUser={effectiveUser} mockTests={mockTests} />
              )}
              {activeTab === "syllabus" && <SyllabusTrackerView currentUser={effectiveUser} />}
              {activeTab === "detox" && (
                <DetoxFocusView currentUser={effectiveUser} distractions={distractions} onRefresh={handleRefreshAll} />
              )}
              {activeTab === "report" && (
                <WeeklyReportView
                  currentUser={effectiveUser}
                  studyLogs={studyLogs}
                  revisions={revisions}
                  mockTests={mockTests}
                />
              )}
              {activeTab === "profile" && (
                <ProfileView
                  currentUser={effectiveUser}
                  authUser={authUser}
                  studyLogs={studyLogs}
                  revisions={revisions}
                  mockTests={mockTests}
                  distractions={distractions}
                  onSignOut={signOut}
                  onRefresh={handleRefreshAll}
                />
              )}
            </>
          )}
        </main>
      </div>

      <SmartWakeBuzz dueRevisionCount={dueRevisionCount} />
      <MobileFeatureDrawer
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        dueRevisionCount={dueRevisionCount}
      />
      <MobileNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        dueRevisionCount={dueRevisionCount}
      />
    </div>
  );
}
