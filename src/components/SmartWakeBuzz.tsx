"use client";

import React, { useEffect, useState } from "react";
import { Bell, BellRing, X } from "lucide-react";

interface SmartWakeBuzzProps {
  dueRevisionCount: number;
}

const INACTIVITY_MS = 25 * 60 * 1000;
const WAKE_MS = 10 * 60 * 1000;

export default function SmartWakeBuzz({ dueRevisionCount }: SmartWakeBuzzProps) {
  const [enabled, setEnabled] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("cetpulse-smart-buzz") === "enabled";
    setEnabled(saved);
    if (!saved && typeof Notification !== "undefined" && Notification.permission === "default") {
      const t = setTimeout(() => setShowPrompt(true), 2500);
      return () => clearTimeout(t);
    }
  }, []);

  const notify = (title: string, body: string) => {
    try {
      if (navigator.vibrate) navigator.vibrate([450, 120, 450, 120, 700]);
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        new Notification(title, {
          body,
          icon: "/images/pwa-192.png",
          badge: "/images/pwa-192.png",
          tag: "cetpulse-wake-buzz",
          requireInteraction: true,
        });
      }
    } catch {}
  };

  const enable = async () => {
    try {
      if (typeof Notification !== "undefined" && Notification.permission !== "granted") {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") return;
      }
      localStorage.setItem("cetpulse-smart-buzz", "enabled");
      localStorage.setItem("cetpulse-last-active", String(Date.now()));
      setEnabled(true);
      setShowPrompt(false);
      notify("CETPulse Smart Buzz enabled", "I’ll buzz you after long inactivity or when revisions are due.");
    } catch {}
  };

  useEffect(() => {
    if (!enabled) return;

    const updateActivity = () => localStorage.setItem("cetpulse-last-active", String(Date.now()));
    const events = ["mousemove", "keydown", "touchstart", "scroll", "click"];
    events.forEach((e) => window.addEventListener(e, updateActivity, { passive: true }));
    updateActivity();

    const interval = setInterval(() => {
      const last = Number(localStorage.getItem("cetpulse-last-active") || Date.now());
      const inactiveFor = Date.now() - last;
      const lastBuzz = Number(localStorage.getItem("cetpulse-last-buzz") || 0);
      if (document.visibilityState === "visible" && inactiveFor > INACTIVITY_MS && Date.now() - lastBuzz > INACTIVITY_MS) {
        localStorage.setItem("cetpulse-last-buzz", String(Date.now()));
        notify(
          "Wake up, future CET topper!",
          dueRevisionCount > 0
            ? `${dueRevisionCount} revision topic(s) are waiting. Open CETPulse and revise now.`
            : "Long inactivity detected. Start a 30-minute deep focus sprint now."
        );
      }
    }, 60_000);

    const onVisibility = () => {
      const hiddenAt = Number(localStorage.getItem("cetpulse-hidden-at") || 0);
      if (document.visibilityState === "hidden") {
        localStorage.setItem("cetpulse-hidden-at", String(Date.now()));
      } else if (hiddenAt && Date.now() - hiddenAt > WAKE_MS) {
        notify(
          "Phone awake — revise before distractions win",
          dueRevisionCount > 0
            ? `${dueRevisionCount} due revision(s). Do 1 topic before opening social apps.`
            : "Do one quick formula flashcard before leaving."
        );
        localStorage.setItem("cetpulse-hidden-at", "0");
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      events.forEach((e) => window.removeEventListener(e, updateActivity));
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled, dueRevisionCount]);

  if (!showPrompt || enabled) return null;

  return (
    <div className="fixed bottom-20 left-3 right-3 z-[60] mx-auto max-w-md rounded-2xl border border-indigo-500/30 bg-slate-950/95 p-4 shadow-2xl backdrop-blur-md lg:bottom-5 lg:left-auto lg:right-5">
      <button onClick={() => setShowPrompt(false)} className="absolute right-3 top-3 text-slate-500 hover:text-white">
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-3 pr-6">
        <div className="rounded-xl bg-indigo-500/15 p-2 text-indigo-300">
          <BellRing className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-black text-white">Enable Smart Wake Buzz?</h4>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            On supported phones, CETPulse can vibrate/notify after long inactivity or when you wake your phone and revisions are due.
          </p>
          <button
            onClick={enable}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
          >
            <Bell className="h-4 w-4" /> Enable Notifications + Buzz
          </button>
        </div>
      </div>
    </div>
  );
}
