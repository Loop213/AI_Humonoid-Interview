"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Play, Sparkles, AlertCircle, FileText, Bot, ArrowRight } from "lucide-react";

function SetupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [rolePreference, setRolePreference] = useState("");
  const [careerLevel, setCareerLevel] = useState("Mid");
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await fetch("/api/dashboard/summary");
        if (res.ok) {
          const data = await res.json();
          setResumes(data.resumes || []);

          // Auto-select resume from URL or select the first one
          const queryResumeId = searchParams.get("resumeId");
          if (queryResumeId) {
            setSelectedResumeId(queryResumeId);
          } else if (data.resumes && data.resumes.length > 0) {
            setSelectedResumeId(data.resumes[0].id);
          }

          // Populate preferences if passed from URL
          const queryRole = searchParams.get("role");
          if (queryRole) setRolePreference(decodeURIComponent(queryRole));

          const queryLevel = searchParams.get("level");
          if (queryLevel) setCareerLevel(queryLevel);
        }
      } catch (err) {
        console.error("Failed to load setup resumes:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchResumes();
  }, [searchParams]);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedResumeId) {
      setError("Please select a resume or upload one first.");
      return;
    }
    if (!rolePreference.trim()) {
      setError("Please specify your target job role.");
      return;
    }

    setStarting(true);

    try {
      const res = await fetch("/api/interview/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId: selectedResumeId,
          rolePreference,
          careerLevel,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        // Redirect to interview practice screen
        router.push(`/dashboard/interview/${data.interviewId}`);
      } else {
        setError(data.error || "Failed to start interview.");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500 dark:text-slate-400">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-3" />
        <span className="text-sm font-medium">Configuring terminal parameters...</span>
      </div>
    );
  }

  const noResumes = resumes.length === 0;

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fadeIn">
      <div className="text-center">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Configure Your Mock Practice</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5 max-w-sm mx-auto">
          Tailor target domains, difficulty scales, and experience levels for the AI technical panel.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-550/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-300 text-sm font-semibold">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {noResumes ? (
        <div className="bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-900 rounded-2xl p-10 text-center space-y-5 shadow-sm">
          <FileText size={48} className="mx-auto text-slate-400 dark:text-slate-700" />
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-900 dark:text-white">No CV Resume Detected</h4>
            <p className="text-xs text-slate-550 dark:text-slate-500 max-w-xs mx-auto leading-relaxed">
              We generate questions customized specifically around your work history. Please upload a resume first.
            </p>
          </div>
          <button
            onClick={() => router.push("/dashboard/upload")}
            className="inline-flex items-center gap-2 px-5 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-md active:scale-95 cursor-pointer"
          >
            Upload CV Resume <ArrowRight size={15} />
          </button>
        </div>
      ) : (
        <form onSubmit={handleStart} className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-8 space-y-6 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 -translate-y-1/4 w-[200px] h-[200px] bg-indigo-500/5 blur-[60px] rounded-full pointer-events-none" />

          {/* Resume Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-650 dark:text-slate-400 mb-2.5">
              Select Practice Resume
            </label>
            <select
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="w-full h-11 px-4 bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-900 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-800 dark:text-slate-200 text-sm"
            >
              {resumes.map((resume) => (
                <option key={resume.id} value={resume.id}>
                  {resume.filename}
                </option>
              ))}
            </select>
          </div>

          {/* Role Preference */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-650 dark:text-slate-400 mb-2.5">
              Target Job Role Title
            </label>
            <input
              type="text"
              required
              value={rolePreference}
              onChange={(e) => setRolePreference(e.target.value)}
              placeholder="e.g. Senior Full Stack Engineer"
              className="w-full h-11 px-4 bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-900 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-800 dark:text-slate-200 text-sm transition-all"
            />
          </div>

          {/* Career Tier */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-650 dark:text-slate-400 mb-2.5">
              Career Level Difficulty
            </label>
            <div className="grid grid-cols-5 gap-2">
              {["Junior", "Mid", "Senior", "Lead", "Executive"].map((lvl) => {
                const isSelected = careerLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setCareerLevel(lvl)}
                    className={`h-9 rounded-lg text-xs font-bold transition-all border ${
                      isSelected
                        ? "bg-indigo-600 border-indigo-500 text-white shadow-md"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-650 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-350 dark:hover:border-slate-850 cursor-pointer"
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={starting}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold hover:opacity-95 shadow-lg shadow-indigo-500/20 active:scale-95 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {starting ? (
                <>
                  <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  Generating custom questions...
                </>
              ) : (
                <>
                  Launch Practice Console <Play size={16} />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function SetupPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center py-20 text-slate-500 dark:text-slate-400">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-3" />
        <span className="text-sm font-medium">Configuring terminal parameters...</span>
      </div>
    }>
      <SetupContent />
    </Suspense>
  );
}
