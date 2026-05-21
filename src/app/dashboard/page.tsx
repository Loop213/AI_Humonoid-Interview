"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  FileText,
  Play,
  ArrowRight,
  TrendingUp,
  FileUp,
  GraduationCap,
  Calendar,
  ChevronRight,
  Sparkles,
  HelpCircle
} from "lucide-react";

interface Resume {
  id: string;
  filename: string;
  createdAt: string;
}

interface Interview {
  id: string;
  rolePreference: string;
  careerLevel: string;
  status: string;
  overallScore: number | null;
  createdAt: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<{
    resumes: Resume[];
    interviews: Interview[];
    stats: { resumesCount: number; interviewsCount: number; completedCount: number };
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await fetch("/api/dashboard/summary");
        if (res.ok) {
          const resData = await res.json();
          setData(resData);
        }
      } catch (err) {
        console.error("Error fetching dashboard summary:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500 dark:text-slate-400">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-3" />
        <span className="text-sm font-medium">Fetching metrics...</span>
      </div>
    );
  }

  const resumes = data?.resumes || [];
  const interviews = data?.interviews || [];
  const stats = data?.stats || { resumesCount: 0, interviewsCount: 0, completedCount: 0 };

  const hasResumes = resumes.length > 0;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="relative p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/20 to-slate-900 border border-slate-800 dark:border-slate-900 overflow-hidden shadow-md">
        <div className="absolute top-0 right-0 -translate-y-1/3 w-[300px] h-[300px] bg-indigo-500/5 blur-[80px] rounded-full pointer-events-none" />
        <div className="relative z-10">
          <h2 className="text-2xl font-black text-white">Hello, {user?.name || "Candidate"}!</h2>
          <p className="text-slate-350 text-sm mt-1.5 max-w-xl leading-relaxed">
            Welcome to your preparation workspace. Optimize your CV, analyze gaps, and practice mock questions tailored to your experience.
          </p>
          <div className="flex gap-4 mt-6">
            {!hasResumes ? (
              <Link
                href="/dashboard/upload"
                className="inline-flex items-center gap-2 px-5 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
              >
                Upload CV Resume <FileUp size={16} />
              </Link>
            ) : (
              <Link
                href="/dashboard/setup"
                className="inline-flex items-center gap-2 px-5 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
              >
                Practice Mock Interview <Play size={16} />
              </Link>
            )}

            {!user?.isPremium && (
              <Link
                href="/dashboard/billing"
                className="inline-flex items-center gap-2 px-5 h-10 rounded-xl bg-slate-950 border border-slate-800 hover:bg-slate-850 text-amber-400 hover:text-amber-300 font-semibold text-sm transition-all"
              >
                Get Premium Upgrade <Sparkles size={16} className="fill-amber-400/20 animate-pulse" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Quick Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Resumes Uploaded</span>
            <p className="text-3xl font-black text-slate-900 dark:text-white mt-1.5">{stats.resumesCount}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-650 dark:text-slate-400 flex items-center justify-center shrink-0">
            <FileText size={20} />
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Interviews Practiced</span>
            <p className="text-3xl font-black text-slate-900 dark:text-white mt-1.5">{stats.interviewsCount}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-650 dark:text-slate-400 flex items-center justify-center shrink-0">
            <Play size={20} />
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Reports Completed</span>
            <p className="text-3xl font-black text-slate-900 dark:text-white mt-1.5">{stats.completedCount}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-650 dark:text-slate-400 flex items-center justify-center shrink-0">
            <TrendingUp size={20} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* CV List */}
        <div className="lg:col-span-1 space-y-5">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-slate-900 dark:text-white">Your CV Resumes</h3>
            <Link href="/dashboard/upload" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Upload New
            </Link>
          </div>

          <div className="space-y-4">
            {resumes.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-slate-900/20 border border-slate-200 dark:border-slate-900/60 border-dashed text-center text-slate-500 dark:text-slate-400 text-xs shadow-sm">
                <FileText size={32} className="mx-auto text-slate-400 dark:text-slate-650 mb-2.5" />
                <span>No resumes uploaded yet. Upload a CV to trigger personalized questions.</span>
              </div>
            ) : (
              resumes.map((resume) => (
                <div
                  key={resume.id}
                  className="p-4 rounded-xl bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-900 hover:border-slate-350 dark:hover:border-slate-800 transition-colors flex items-center gap-3.5 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <FileText size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{resume.filename}</p>
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[10px] mt-0.5">
                      <Calendar size={11} />
                      <span>{new Date(resume.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Interviews List */}
        <div className="lg:col-span-2 space-y-5">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-slate-900 dark:text-white">Interview History</h3>
            <Link href="/dashboard/setup" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              New Practice
            </Link>
          </div>

          <div className="space-y-4">
            {interviews.length === 0 ? (
              <div className="p-12 rounded-2xl bg-white dark:bg-slate-900/20 border border-slate-200 dark:border-slate-900/60 border-dashed text-center text-slate-500 dark:text-slate-400 text-sm shadow-sm">
                <GraduationCap size={40} className="mx-auto text-slate-400 dark:text-slate-600 mb-3" />
                <p className="font-semibold text-slate-700 dark:text-slate-300">No mock practice recorded</p>
                <p className="text-xs text-slate-500 dark:text-slate-500 mt-1 max-w-xs mx-auto">
                  Configure a mock practice targeting your preferred role to receive a grading scorecard.
                </p>
              </div>
            ) : (
              interviews.map((interview) => (
                <div
                  key={interview.id}
                  className="p-5 rounded-xl bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-900 hover:border-slate-300 dark:hover:border-slate-800 transition-colors flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <GraduationCap size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {interview.rolePreference} ({interview.careerLevel})
                      </h4>
                      <div className="flex items-center gap-3 text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar size={11} /> {new Date(interview.createdAt).toLocaleDateString()}
                        </span>
                        <span>•</span>
                        <span>
                          Status:{" "}
                          <span
                            className={`font-semibold ${
                              interview.status === "COMPLETED" ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
                            }`}
                          >
                            {interview.status}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-auto shrink-0">
                    {interview.status === "COMPLETED" && (
                      <div className="text-right">
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          Score
                        </span>
                        <p className="text-lg font-black text-slate-900 dark:text-white leading-none mt-0.5">
                          {interview.overallScore !== null ? `${interview.overallScore}/10` : "N/A"}
                        </p>
                      </div>
                    )}

                    {interview.status === "COMPLETED" ? (
                      <Link
                        href={`/dashboard/report/${interview.id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-600/15 text-indigo-650 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-600/25 font-semibold text-xs transition-all border border-indigo-100 dark:border-indigo-500/20"
                      >
                        View Report <ChevronRight size={14} />
                      </Link>
                    ) : (
                      <Link
                        href={`/dashboard/interview/${interview.id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-650 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-500/25 font-semibold text-xs transition-all animate-pulse border border-amber-100 dark:border-amber-500/20"
                      >
                        Resume <ChevronRight size={14} />
                      </Link>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
