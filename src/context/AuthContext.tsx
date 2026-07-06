"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { auth, hasConfig as hasFirebaseClientConfig } from "@/lib/firebase";
import {
  onIdTokenChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  User,
  signInWithPopup,
  GoogleAuthProvider,
} from "firebase/auth";

export interface AuthUser {
  uid: string;
  email: string;
  name: string;
  picture: string;
  fromSession?: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  firebaseConfigured: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, name?: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
  ensureAuthorizedDomain: () => Promise<{ success: boolean; host?: string; error?: string }>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  firebaseConfigured: false,
  signInWithEmail: async () => {},
  signUpWithEmail: async () => {},
  signInWithGoogle: async () => {},
  signOut: async () => {},
  refreshSession: async () => false,
  ensureAuthorizedDomain: async () => ({ success: false }),
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [firebaseConfigured, setFirebaseConfigured] = useState(false);

  const createSessionCookie = async (firebaseUser: User) => {
    try {
      const idToken = await firebaseUser.getIdToken(true);
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      return await res.json();
    } catch (e) {
      console.warn("Session cookie creation warning:", e);
      return null;
    }
  };

  const formatUser = (firebaseUser: User): AuthUser => ({
    uid: firebaseUser.uid,
    email: firebaseUser.email || "unknown@cetpulse.app",
    name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Aspirant",
    picture: firebaseUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`,
  });

  const refreshSession = async (): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      const data = await res.json();
      if (data.success && data.user) {
        setUser({ ...data.user, fromSession: true });
        setFirebaseConfigured(true);
        return true;
      }
    } catch {
      // no-op
    }
    return false;
  };

  const ensureAuthorizedDomain = async (): Promise<{ success: boolean; host?: string; error?: string }> => {
    if (typeof window === "undefined") return { success: false, error: "No browser context" };
    try {
      const res = await fetch("/api/auth/authorized-domain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ host: window.location.hostname }),
      });
      const data = await res.json();
      return data;
    } catch (error: any) {
      return { success: false, error: error.message || "Failed to authorize domain" };
    }
  };

  useEffect(() => {
    const envConfigured = hasFirebaseClientConfig;
    setFirebaseConfigured(envConfigured);

    if (!envConfigured || !auth) {
      setLoading(false);
      return;
    }

    let active = true;
    let initialized = false;

    const unsubscribe = onIdTokenChanged(auth, async (firebaseUser) => {
      if (!active) return;

      try {
        if (firebaseUser) {
          const formatted = formatUser(firebaseUser);
          setUser(formatted);
          await createSessionCookie(firebaseUser);
        } else {
          const hasServerSession = await refreshSession();
          if (!hasServerSession) {
            setUser(null);
          }
        }
      } catch (err) {
        console.error("Auth state sync error:", err);
        setUser(null);
      } finally {
        if (!initialized && active) {
          initialized = true;
          setLoading(false);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    if (!auth) throw new Error("Firebase not configured");
    const result = await signInWithEmailAndPassword(auth, email, password);
    const formatted = formatUser(result.user);
    setUser(formatted);
    await createSessionCookie(result.user);
  };

  const signUpWithEmail = async (email: string, password: string, name?: string) => {
    if (!auth) throw new Error("Firebase not configured");
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const formatted = formatUser(result.user);
    if (name) formatted.name = name;
    setUser(formatted);
    await createSessionCookie(result.user);

    try {
      await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: formatted.uid,
          name: name || formatted.name,
          email: formatted.email,
          studentType: "fresher",
          targetCollege: "COEP Tech Pune - CSE",
          targetPercentile: "99.50",
          dailyTargetHours: 8,
        }),
      });
    } catch (e) {
      console.warn("Could not create user profile:", e);
    }
  };

  const signInWithGoogle = async () => {
    if (!auth) throw new Error("Firebase not configured");

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    await ensureAuthorizedDomain();

    try {
      const result = await signInWithPopup(auth, provider);
      const formatted = formatUser(result.user);
      setUser(formatted);
      await createSessionCookie(result.user);

      try {
        await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: formatted.uid,
            name: formatted.name,
            email: formatted.email,
            studentType: "fresher",
            targetCollege: "COEP Tech Pune - CSE",
            targetPercentile: "99.50",
            dailyTargetHours: 8,
          }),
        });
      } catch (e) {
        console.warn("Could not create user profile:", e);
      }
    } catch (error: any) {
      const code = error?.code || error?.message || "";

      if (String(code).includes("auth/unauthorized-domain")) {
        const domainSync = await ensureAuthorizedDomain();
        if (!domainSync.success) {
          throw new Error(
            `Google sign-in blocked because this domain is not yet authorized in Firebase. Domain sync failed: ${domainSync.error || "unknown error"}`
          );
        }

        await new Promise((resolve) => setTimeout(resolve, 1500));
        const retryResult = await signInWithPopup(auth, provider);
        const formatted = formatUser(retryResult.user);
        setUser(formatted);
        await createSessionCookie(retryResult.user);

        try {
          await fetch("/api/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: formatted.uid,
              name: formatted.name,
              email: formatted.email,
              studentType: "fresher",
              targetCollege: "COEP Tech Pune - CSE",
              targetPercentile: "99.50",
              dailyTargetHours: 8,
            }),
          });
        } catch (e) {
          console.warn("Could not create user profile:", e);
        }
        return;
      }

      throw error;
    }
  };

  const signOut = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    if (auth) {
      await firebaseSignOut(auth);
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        firebaseConfigured,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signOut,
        refreshSession,
        ensureAuthorizedDomain,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
