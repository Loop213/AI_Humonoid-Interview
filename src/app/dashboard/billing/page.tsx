"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { CreditCard, CheckCircle2, Sparkles, AlertCircle, ShieldAlert, Star } from "lucide-react";

function BillingContent() {
  const { user, refreshUser } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      const success = searchParams.get("success");
      const mockSuccess = searchParams.get("mock_success");

      if (success || mockSuccess) {
        setLoading(true);
        setError(null);
        try {
          const res = await fetch("/api/premium/bypass-upgrade", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ makePremium: true }),
          });

          const data = await res.json();

          if (res.ok) {
            setSuccessMsg("Upgrade successful! Welcome to Resume Upgrade Pro.");
            await refreshUser();
            router.replace("/dashboard/billing");
          } else {
            setError(data.error || "Failed to finalize subscription upgrade.");
          }
        } catch (err: any) {
          setError(err.message || "An error occurred.");
        } finally {
          setLoading(false);
        }
      }
    };
    handleCallback();
  }, [searchParams, refreshUser, router]);

  const handleUpgrade = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
      });

      const data = await res.json();

      if (res.ok && data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error || "Failed to initialize Stripe checkout.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleDowngrade = async () => {
    if (!confirm("Are you sure you want to cancel your Resume Upgrade Pro subscription?")) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/premium/bypass-upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ makePremium: false }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccessMsg("Subscription canceled. Your account has been downgraded to Free tier.");
        await refreshUser();
      } else {
        setError(data.error || "Failed to downgrade account.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fadeIn text-xs text-slate-800 dark:text-slate-300">
      <div className="text-center">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Billing & Subscription Management</h2>
        <p className="text-slate-550 dark:text-slate-400 text-sm mt-1.5 max-w-sm mx-auto">
          Manage your subscription package, invoices, and premium access control.
        </p>
      </div>

      {successMsg && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-sm animate-slideDown font-semibold">
          <CheckCircle2 size={18} className="shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-300 text-sm font-semibold">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Billing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Side: Subscription status */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-6 relative overflow-hidden shadow-sm">
            <div className="absolute top-0 right-0 -translate-y-1/4 w-[180px] h-[180px] bg-indigo-500/5 blur-[50px] rounded-full pointer-events-none" />

            <div className="flex justify-between items-start gap-6">
              <div>
                <span className="text-[10px] font-extrabold text-slate-500 dark:text-slate-450 uppercase tracking-widest block">
                  Current Status
                </span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                  {user?.isPremium ? "Resume Upgrade Pro" : "Free Practice Tier"}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 max-w-xs leading-relaxed font-medium">
                  {user?.isPremium
                    ? "Thank you for practicing with Pro! You have unlocked all AI optimizer functions and unlimited mock trials."
                    : "Upgrade to unlock ATS keyword recommendations, professional summary rewrites, and infinite mock interviews."}
                </p>
              </div>

              <div className="shrink-0">
                {user?.isPremium ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-xs font-black text-amber-700 dark:text-amber-500 tracking-wider uppercase">
                    <Star size={12} className="fill-amber-600 dark:fill-amber-500" /> Active Pro
                  </span>
                ) : (
                  <span className="inline-flex px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-250 dark:border-slate-700 text-xs font-black text-slate-600 dark:text-slate-455 tracking-wider uppercase">
                    Free Tier
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="border-t border-slate-100 dark:border-slate-900 pt-6 mt-6 flex justify-end gap-4">
              {user?.isPremium ? (
                <button
                  onClick={handleDowngrade}
                  disabled={loading}
                  className="px-4 h-9 rounded-lg bg-white hover:bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-900 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-950/15 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Cancel Subscription
                </button>
              ) : (
                <button
                  onClick={handleUpgrade}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 h-10 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold text-xs shadow-lg shadow-indigo-500/20 active:scale-95 transition-all cursor-pointer"
                >
                  {loading ? (
                    <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  ) : (
                    <>
                      Upgrade to Pro ($19.99/mo) <Sparkles size={13} />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Pro features highlights */}
        <div className="md:col-span-1">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/20 border border-slate-200 dark:border-slate-900 space-y-4 shadow-sm">
            <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
              <Sparkles size={14} className="text-indigo-600 dark:text-indigo-400" /> Upgrade Benefits
            </h4>

            <ul className="space-y-3.5 text-xs text-slate-650 dark:text-slate-300 font-medium">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={15} className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span>Unlimited personalized mock practices</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={15} className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span>AI CV upgrade advice</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={15} className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span>Instant professional summary rewriting</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={15} className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span>ATS keyword recommendations</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={15} className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span>Custom PDF download of improved resumes</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BillingPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center py-20 text-slate-500 dark:text-slate-400">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-3" />
        <span className="text-sm font-medium">Initializing billing parameters...</span>
      </div>
    }>
      <BillingContent />
    </Suspense>
  );
}
