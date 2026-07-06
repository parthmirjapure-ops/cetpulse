"use client";

import React, { useState, useEffect } from "react";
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
import { Sparkles } from "lucide-react";

export default function HomePage() {
  const { user: authUser, loading: authLoading, signOut, firebaseConfigured } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [studyLogs, setStudyLogs] = useState<any[]>([]);
  const [revisions, setRevisions] = useState<any[]>([]);
  const [mockTests, setMockTests] = useState<any[]>([]);
  const [distractions, setDistractions] = useState<any[]>([]);

  useEffect(() => {
    if (!authLoading && !authUser && firebaseConfigured) {
      router.replace("/login");
    }
  }, [authUser, authLoading, router, firebaseConfigured]);

  const fetchOrCreateUserProfile = async (userId: string, authUserInfo: AuthUser) => {
    try {
      const res = await fetch(`/api/users/${userId}`);
      const data = await res.json();
      if (data.success && data.data) { setCurrentUser(data.data); return data.data; }

      const createRes = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: userId,
          name: authUserInfo.name || authUserInfo.email.split("@")[0],
          email: authUserInfo.email,
          studentType: "fresher",
          targetCollege: "COEP Tech Pune - CSE",
          targetPercentile: "99.50",
          dailyTargetHours: 8,
        }),
      });
      const createData = await createRes.json();
      if (createData.success && createData.data) { setCurrentUser(createData.data); return createData.data; }
    } catch (err) { console.error("Error with user profile:", err); }
    return null;
  };

  const fetchAllUsers = async () => {
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (data.success && data.data.length > 0) setAllUsers(data.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!authUser) {
      if (!firebaseConfigured) {
        fetch("/api/users").then(r => r.json()).then(data => {
          if (data.success && data.data.length > 0) {
            const u = data.data.find((u: any) => u.studentType === "dropper") || data.data[0];
            setCurrentUser(u); setAllUsers(data.data);
          }
        });
      }
      return;
    }
    setLoading(true);
    fetchAllUsers();
    fetchOrCreateUserProfile(authUser.uid, authUser).then(p => { if (p) setLoading(false); });
  }, [authUser, authLoading, firebaseConfigured]);

  useEffect(() => {
    if (currentUser?.id) fetchUserData(currentUser.id);
  }, [currentUser?.id]);

  const fetchUserData = async (userId: string) => {
    setIsRefreshing(true);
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
    } catch (err) { console.error(err); }
    finally { setIsRefreshing(false); setLoading(false); }
  };

  const handleRefreshAll = () => { fetchAllUsers(); if (currentUser?.id) fetchUserData(currentUser.id); };

  const today = new Date().toISOString().split("T")[0];
  const dueRevisionCount = revisions.filter(r => r.status !== "completed" && r.nextRevisionDate <= today).length;

  // BUG FIX: auto-compute study streak from actual logged days
  const computedStreak = (() => {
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

  if (authLoading || (!authUser && firebaseConfigured)) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-xl shadow-indigo-500/20 animate-bounce">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-bold text-white">Loading CETPulse 2027...</h3>
          <p className="text-xs text-slate-400 mt-1">Verifying your session</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col lg:flex-row pb-16 lg:pb-0">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} dueRevisionCount={dueRevisionCount} totalHours={effectiveUser?.totalStudyHours || 0} studentType={effectiveUser?.studentType || "dropper"} />

      <div className="flex-1 flex flex-col min-w-0 max-w-7xl mx-auto w-full">
        <Header currentUser={effectiveUser} onOpenProfile={() => setActiveTab("profile")} onRefreshData={handleRefreshAll} isRefreshing={isRefreshing} authUser={authUser} onSignOut={signOut} />

        <main className="flex-1 p-4 sm:p-6 md:p-8">
          {loading ? (
            <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-xl shadow-indigo-500/20 animate-bounce">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-bold text-white">Loading CETPulse 2027...</h3>
                <p className="text-xs text-slate-400 mt-1">Loading your study data...</p>
              </div>
            </div>
          ) : (
            <>
              {activeTab === "dashboard" && <DashboardOverview currentUser={effectiveUser} studyLogs={studyLogs} revisions={revisions} mockTests={mockTests} onNavigate={setActiveTab} />}
              {activeTab === "revisions" && <SpacedRepetitionView currentUser={effectiveUser} revisions={revisions} onRefresh={handleRefreshAll} />}
              {activeTab === "planner" && <DailyPlannerView currentUser={effectiveUser} onRefresh={handleRefreshAll} />}
              {activeTab === "notes" && <ChapterNotesView currentUser={effectiveUser} />}
              {activeTab === "flashcards" && <FormulaFlashcardsView currentUser={effectiveUser} />}
              {activeTab === "partner" && <PartnerSyncView currentUser={effectiveUser} onRefresh={handleRefreshAll} />}
              {activeTab === "study-logs" && <StudyLogsView currentUser={effectiveUser} studyLogs={studyLogs} onRefresh={handleRefreshAll} />}
              {activeTab === "mock-tests" && <MockTestsView currentUser={effectiveUser} mockTests={mockTests} onRefresh={handleRefreshAll} />}
              {activeTab === "predictor" && <CollegePredictorView currentUser={effectiveUser} mockTests={mockTests} />}
              {activeTab === "syllabus" && <SyllabusTrackerView currentUser={effectiveUser} />}
              {activeTab === "detox" && <DetoxFocusView currentUser={effectiveUser} distractions={distractions} onRefresh={handleRefreshAll} />}
              {activeTab === "report" && <WeeklyReportView currentUser={effectiveUser} studyLogs={studyLogs} revisions={revisions} mockTests={mockTests} />}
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
      <MobileFeatureDrawer activeTab={activeTab} setActiveTab={setActiveTab} dueRevisionCount={dueRevisionCount} />
      <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} dueRevisionCount={dueRevisionCount} />
    </div>
  );
}
