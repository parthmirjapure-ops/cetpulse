"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Zap, Mail, Lock, Eye, EyeOff, Loader2, Sparkles, AlertCircle, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const {
    user,
    loading,
    firebaseConfigured,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    ensureAuthorizedDomain,
  } = useAuth();
  const router = useRouter();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const [googlePreparing, setGooglePreparing] = useState(false);
  const [domainStatus, setDomainStatus] = useState<string>("");

  useEffect(() => {
    if (!loading && user) {
      router.replace("/");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!firebaseConfigured) return;

    let active = true;

    const prepareGoogleDomain = async () => {
      setGooglePreparing(true);
      const result = await ensureAuthorizedDomain();
      if (!active) return;

      if (result.success) {
        setGoogleReady(true);
        setDomainStatus(
          result.host
            ? `Google sign-in ready on ${result.host}`
            : "Google sign-in ready"
        );
      } else {
        setGoogleReady(false);
        setDomainStatus(result.error || "Could not prepare Google sign-in");
      }
      setGooglePreparing(false);
    };

    prepareGoogleDomain();

    return () => {
      active = false;
    };
  }, [firebaseConfigured, ensureAuthorizedDomain]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-xl shadow-indigo-500/20 animate-pulse">
            <Zap className="w-8 h-8 text-white fill-white" />
          </div>
          <p className="text-slate-300 text-sm font-medium">Loading your session...</p>
        </div>
      </div>
    );
  }

  if (user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (isSignUp) {
        if (!name) throw new Error("Please enter your name");
        await signUpWithEmail(email, password, name);
      } else {
        await signInWithEmail(email, password);
      }
      router.replace("/");
    } catch (err: any) {
      const msg = err.message || "Authentication failed";
      if (msg.includes("auth/invalid-credential")) {
        setError("Invalid email or password. Please try again.");
      } else if (msg.includes("auth/email-already-in-use")) {
        setError("This email is already registered. Please sign in.");
      } else if (msg.includes("auth/weak-password")) {
        setError("Password should be at least 6 characters.");
      } else if (msg.includes("auth/user-not-found")) {
        setError("No account found with this email.");
      } else {
        setError(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setIsSubmitting(true);
    try {
      await signInWithGoogle();
      router.replace("/");
    } catch (err: any) {
      const msg = err?.message || "Google sign-in failed";
      if (msg.includes("auth/unauthorized-domain")) {
        setError(
          `Google sign-in was blocked because this preview domain isn't authorized yet. We attempted to auto-authorize ${typeof window !== "undefined" ? window.location.hostname : "this host"}. Please wait 5-10 seconds and try again.`
        );
      } else {
        setError(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!firebaseConfigured) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-md w-full text-center shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Firebase Not Configured</h2>
          <p className="text-sm text-slate-400 leading-relaxed mb-6">
            To enable authentication, you need to add Firebase web app configuration and service-account credentials.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-amber-500 shadow-xl shadow-indigo-500/25 mb-4">
            <Zap className="w-8 h-8 text-white fill-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            CET<span className="text-indigo-400">Pulse</span> 2027
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {isSignUp ? "Create your MHT-CET prep account" : "Sign in to continue your MHT-CET prep"}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Your Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Deshmukh"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                    required={isSignUp}
                  />
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                  required
                />
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-12 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                  required
                  minLength={6}
                />
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold px-3 py-2.5 rounded-xl flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-60 flex items-center justify-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Please wait...</span>
                </>
              ) : (
                <span>{isSignUp ? "Create Account & Start Prep" : "Sign In"}</span>
              )}
            </button>
          </form>

          <div className="flex items-center my-6">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="px-4 text-xs font-semibold text-slate-500">OR</span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          <div className="mb-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-xs text-emerald-300 flex items-start space-x-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {googlePreparing
                ? "Preparing Google sign-in for this preview domain..."
                : domainStatus || "Google sign-in domain check pending."}
            </span>
          </div>

          <button
            onClick={handleGoogleSignIn}
            disabled={isSubmitting || !googleReady || googlePreparing}
            className="w-full bg-white hover:bg-slate-100 text-slate-900 font-semibold py-3 rounded-xl transition-all shadow-md flex items-center justify-center space-x-3 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {googlePreparing ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            )}
            <span>{googlePreparing ? "Preparing Google Sign-In" : "Sign in with Google"}</span>
          </button>

          <div className="mt-4 text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError("");
              }}
              className="text-sm text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
            >
              {isSignUp ? "Already have an account? Sign in" : "New aspirant? Create an account"}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          By continuing, you agree to our Prep Terms. Your data stays securely linked to your account.
        </p>
      </div>
    </div>
  );
}
