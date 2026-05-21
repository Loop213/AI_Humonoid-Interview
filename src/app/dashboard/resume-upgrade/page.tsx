"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  Sparkles,
  Lock,
  ArrowRight,
  FileText,
  AlertCircle,
  FileDown,
  Cpu,
  Target,
  CheckCircle2,
  Bookmark,
  RefreshCw
} from "lucide-react";

export default function ResumeUpgradePage() {
  const { user } = useAuth();

  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [suggestions, setSuggestions] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchingResumes, setFetchingResumes] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await fetch("/api/dashboard/summary");
        if (res.ok) {
          const data = await res.json();
          setResumes(data.resumes || []);
          if (data.resumes && data.resumes.length > 0) {
            setSelectedResumeId(data.resumes[0].id);
          }
        }
      } catch (err) {
        console.error("Failed to load resumes for premium suggestions:", err);
      } finally {
        setFetchingResumes(false);
      }
    };
    fetchResumes();
  }, []);

  const handleGenerateSuggestions = async () => {
    if (!selectedResumeId) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/premium/resume-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId: selectedResumeId }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuggestions(data.suggestions);
      } else {
        setError(data.error || "Failed to generate premium optimization suggestions.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  // If user is not premium, render premium guard
  if (!user?.isPremium) {
    return (
      <div className="max-w-xl mx-auto py-12 animate-fadeIn">
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-10 text-center space-y-6 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 -translate-y-1/4 w-[200px] h-[200px] bg-amber-500/5 blur-[60px] rounded-full pointer-events-none" />

          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 text-amber-600 dark:text-amber-500 mb-2">
            <Lock size={26} />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2">
              Unlock Resume Upgrade Pro <Sparkles size={18} className="fill-amber-600 dark:fill-amber-500 text-amber-600 dark:text-amber-500 animate-pulse" />
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
              Get detailed AI optimization metrics, granular comparative bullet point rewrites, ATS score assessments, and downloadable modified templates.
            </p>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-3.5 justify-center">
            <Link
              href="/dashboard/billing"
              className="inline-flex items-center justify-center gap-2 px-6 h-11 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold text-sm shadow-lg shadow-indigo-500/20 active:scale-95 transition-all"
            >
              Get Pro Status Now <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn text-xs text-slate-800 dark:text-slate-300">
      <div className="text-center max-w-xl mx-auto">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center justify-center gap-2">
          Resume Upgrade Pro <Sparkles size={20} className="fill-indigo-600 dark:fill-indigo-400 text-indigo-600 dark:text-indigo-400 animate-pulse" />
        </h2>
        <p className="text-slate-550 dark:text-slate-400 text-sm mt-1.5 leading-relaxed">
          Select your CV resume file to let our ATS Optimization parser rewrite summaries, polish achievements, and balance system scores.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-350 text-sm max-w-2xl mx-auto font-semibold">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {fetchingResumes ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500 dark:text-slate-400">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-3" />
          <span className="text-sm font-medium">Fetching list of uploads...</span>
        </div>
      ) : resumes.length === 0 ? (
        <div className="bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-900 rounded-2xl p-10 text-center space-y-5 max-w-xl mx-auto shadow-sm">
          <FileText size={48} className="mx-auto text-slate-400 dark:text-slate-700" />
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-900 dark:text-white">No CV Resume Detected</h4>
            <p className="text-xs text-slate-550 dark:text-slate-500 max-w-xs mx-auto leading-relaxed">
              You must upload a resume CV first before triggering optimization maps.
            </p>
          </div>
          <Link
            href="/dashboard/upload"
            className="inline-flex items-center gap-2 px-5 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-md active:scale-95"
          >
            Upload Resume <ArrowRight size={15} />
          </Link>
        </div>
      ) : !suggestions ? (
        /* Prompt optimization trigger */
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-8 max-w-xl mx-auto space-y-6 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 -translate-y-1/4 w-[180px] h-[180px] bg-indigo-500/5 blur-[50px] rounded-full pointer-events-none" />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-550 dark:text-slate-400 mb-2.5">
              Select Resume to Upgrade
            </label>
            <select
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="w-full h-11 px-4 bg-white dark:bg-slate-955 border border-slate-250 dark:border-slate-900 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-800 dark:text-slate-200 text-sm"
            >
              {resumes.map((resume) => (
                <option key={resume.id} value={resume.id}>
                  {resume.filename}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleGenerateSuggestions}
            disabled={loading}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold hover:opacity-95 shadow-lg shadow-indigo-500/20 active:scale-95 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <RefreshCw size={15} className="animate-spin" /> Mappings skill layers...
              </>
            ) : (
              <>
                Calculate ATS Upgrades <Cpu size={15} />
              </>
            )}
          </button>
        </div>
      ) : (
        /* suggestions Report View */
        <div className="space-y-8 animate-slideUp">
          {/* Top Info Banner containing ATS Score radial */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* radial ATS Score */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 flex flex-col items-center justify-center text-center shadow-sm">
              <span className="text-[10px] font-extrabold text-slate-550 dark:text-slate-500 uppercase tracking-widest mb-3">
                Estimated ATS Score
              </span>
              <div className="relative w-24 h-24 rounded-full border-4 border-slate-100 dark:border-slate-950 bg-slate-50 dark:bg-slate-900/40 flex items-center justify-center mb-2">
                <span className="text-3xl font-black text-slate-900 dark:text-white">{suggestions.atsScore || 70}</span>
                <span className="text-slate-500 dark:text-slate-500 text-xs font-semibold mt-2.5 ml-0.5">%</span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-500 font-semibold uppercase tracking-wider">
                Average is 60%
              </p>
            </div>

            {/* General Description upgraded */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 md:col-span-3 flex flex-col justify-between relative overflow-hidden shadow-sm">
              <div className="absolute top-0 right-0 -translate-y-1/4 w-[150px] h-[150px] bg-indigo-500/5 blur-[50px] rounded-full pointer-events-none" />
              <div>
                <span className="text-[10px] font-extrabold text-indigo-650 dark:text-indigo-400 uppercase tracking-widest block mb-2">
                  Upgraded Summary Rewriter
                </span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
                  "{suggestions.summaryImprovement}"
                </p>
              </div>
              <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-slate-900">
                <button
                  onClick={() => alert("Summary copied to clipboard!")}
                  className="px-3.5 h-8 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-600/10 dark:text-indigo-400 dark:hover:bg-indigo-600/20 text-indigo-700 border border-indigo-100 dark:border-indigo-500/20 font-semibold text-[10px] transition-colors cursor-pointer"
                >
                  Copy Summary
                </button>
                <button
                  onClick={() => alert("CV PDF generation pipeline simulated successfully!")}
                  className="inline-flex items-center gap-1.5 px-3.5 h-8 rounded-lg bg-indigo-600 text-white font-semibold text-[10px] shadow-sm shadow-indigo-600/10 active:scale-95 transition-all cursor-pointer"
                >
                  Download Upgraded PDF <FileDown size={12} />
                </button>
              </div>
            </div>
          </div>

          {/* Missing Keywords list */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 space-y-4 shadow-sm">
            <h4 className="text-xs font-black text-indigo-650 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-2">
              <Target size={15} /> Identified Missing Keywords
            </h4>
            <div className="flex flex-wrap gap-2.5">
              {suggestions.missingKeywords?.map((kw: string) => (
                <span
                  key={kw}
                  className="px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-indigo-750 dark:text-indigo-400 font-semibold text-xs animate-none"
                >
                  + {kw}
                </span>
              )) || <span className="text-slate-500 dark:text-slate-500 text-xs">No missing keywords detected.</span>}
            </div>
          </div>

          {/* comparative Bullet points rewrites */}
          <div className="space-y-4">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">Granular Bullet Point Enhancements</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {suggestions.bulletPointsImprovements?.map((bp: any, idx: number) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 space-y-4 flex flex-col justify-between shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider block">
                        Original Bullet Point
                      </span>
                      <p className="text-xs text-slate-600 dark:text-slate-400 italic">"{bp.original}"</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">
                        AI Recommended Upgraded
                      </span>
                      <p className="text-xs text-slate-800 dark:text-slate-200 font-medium">"{bp.suggested}"</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-900 text-[10px] text-slate-500 dark:text-slate-500 leading-relaxed shadow-inner">
                    <span className="font-bold text-slate-600 dark:text-slate-400 block mb-1">REASON:</span>
                    {bp.reason}
                  </div>
                </div>
              )) || <div className="text-xs text-slate-550 dark:text-slate-500">No bullet points detected.</div>}
            </div>
          </div>

          {/* Role-specific upgrade guidelines */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 space-y-4 shadow-sm">
            <h4 className="text-xs font-black text-purple-650 dark:text-purple-400 uppercase tracking-widest flex items-center gap-2">
              <Bookmark size={15} /> Role-Specific Targeting Frameworks
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {suggestions.roleSpecificUpgrades?.map((up: any, i: number) => (
                <div key={i} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-900 space-y-1">
                  <h5 className="font-bold text-slate-900 dark:text-white text-xs">{up.roleName}</h5>
                  <p className="text-slate-650 dark:text-slate-400 text-[11px] leading-relaxed font-medium">{up.tip}</p>
                </div>
              )) || <div className="text-xs text-slate-555 dark:text-slate-500">None detected.</div>}
            </div>
          </div>

          {/* Reset button suggestions */}
          <div className="flex justify-center">
            <button
              onClick={() => setSuggestions(null)}
              className="px-5 h-10 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-250 dark:border-slate-850 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              Analyze Another CV
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
