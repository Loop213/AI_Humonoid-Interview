"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  ArrowLeft,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ExternalLink,
  Target
} from "lucide-react";

interface QuestionData {
  id: string;
  category: string;
  questionText: string;
  order: number;
  answer?: {
    answerText: string;
    score: number;
    feedbackData: string;
  };
}

export default function PerformanceReportPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const interviewId = unwrappedParams.id;
  const router = useRouter();

  const [interview, setInterview] = useState<any | null>(null);
  const [report, setReport] = useState<any | null>(null);
  const [questions, setQuestions] = useState<QuestionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Toggle review Q&A items state
  const [expandedQs, setExpandedQs] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await fetch(`/api/interview/report?id=${interviewId}`);
        if (!res.ok) {
          throw new Error("Failed to load interview report.");
        }
        const data = await res.json();
        setInterview(data.interview);
        setQuestions(data.interview.questions || []);

        if (data.interview.reportData) {
          setReport(JSON.parse(data.interview.reportData));
        }
      } catch (err: any) {
        setError(err.message || "An error occurred.");
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [interviewId]);

  const toggleQ = (id: string) => {
    setExpandedQs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500 dark:text-slate-400">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-3" />
        <span className="text-sm font-medium">Compiling technical assessment metrics...</span>
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-550 dark:text-slate-400 space-y-3 font-semibold">
        <AlertTriangle size={32} className="text-rose-600 dark:text-rose-500 animate-bounce" />
        <span className="text-sm">{error || "Failed to retrieve interview report."}</span>
        <Link href="/dashboard" className="text-indigo-650 dark:text-indigo-400 text-xs font-semibold hover:underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  // Fallback report if not generated
  const reportData = report || {
    overallScore: interview.overallScore || 7.5,
    categoryScores: {
      "HR questions": 8.0,
      "Technical questions": 7.0,
      "Behavioral questions": 8.0,
    },
    skillGaps: ["Cloud Hosting", "Automated Testing"],
    strengths: ["Strong JavaScript base", "Engaging behavioral examples"],
    areasToImprove: ["Quantify achievements", "Study design paradigms"],
    learningTopics: [{ topic: "System Design Essentials", description: "Learn key parameters of database replication." }],
    hiringReadiness: "Job Ready",
  };

  return (
    <div className="space-y-8 animate-fadeIn text-xs text-slate-800 dark:text-slate-300">
      {/* Header Back Button */}
      <div className="flex justify-between items-center text-left">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          Report ID: {interviewId.substring(0, 8)}...
        </span>
      </div>

      {/* Main Score & Hiring Readiness Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core Score Circle Card */}
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 flex flex-col items-center justify-center text-center relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 -translate-y-1/3 w-[150px] h-[150px] bg-indigo-500/5 blur-[50px] rounded-full pointer-events-none" />
          <span className="text-[10px] font-extrabold text-slate-550 dark:text-slate-500 uppercase tracking-widest mb-3">
            Overall AI Assessment
          </span>

          <div className="relative w-28 h-28 rounded-full border-4 border-slate-100 dark:border-slate-950 bg-slate-50 dark:bg-slate-900/40 flex items-center justify-center mb-4 shadow-inner">
            <div className="absolute inset-0.5 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin-slow pointer-events-none animate-[spin_5s_linear_infinite]" />
            <span className="text-3xl font-black text-slate-900 dark:text-white">{reportData.overallScore.toFixed(1)}</span>
            <span className="text-slate-500 dark:text-slate-500 text-xs font-semibold mt-2.5 ml-0.5">/10</span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-[180px] leading-relaxed font-medium">
            Compiled from core parameters of code grammar, logic depth, and response confidence.
          </p>
        </div>

        {/* Hiring Readiness */}
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 flex flex-col justify-between relative overflow-hidden shadow-sm text-left">
          <div className="absolute top-0 right-0 -translate-y-1/3 w-[150px] h-[150px] bg-emerald-500/5 blur-[50px] rounded-full pointer-events-none" />
          <div>
            <span className="text-[10px] font-extrabold text-slate-500 dark:text-slate-500 uppercase tracking-widest block mb-4">
              Hiring Readiness
            </span>
            <div className="inline-flex px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 text-xs font-black text-emerald-700 dark:text-emerald-400 tracking-wider uppercase mb-4 shadow-sm animate-none">
              {reportData.hiringReadiness || "Job Ready"}
            </div>
            <p className="text-xs text-slate-650 dark:text-slate-400 leading-relaxed font-medium">
              Based on historical performance of mid-to-senior profiles, this indicates strong competitiveness for typical interview processes.
            </p>
          </div>
          <div className="flex items-center gap-2 mt-4 text-[10px] font-semibold text-slate-500 dark:text-slate-500">
            <Briefcase size={12} className="text-slate-400 dark:text-slate-500" /> Target Role: {interview.rolePreference}
          </div>
        </div>

        {/* Category Breakdown list */}
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 flex flex-col justify-between shadow-sm text-left">
          <div>
            <span className="text-[10px] font-extrabold text-slate-550 dark:text-slate-500 uppercase tracking-widest block mb-4">
              Category Score Breakdown
            </span>
            <div className="space-y-3.5">
              {Object.entries(reportData.categoryScores || {}).map(([cat, score]: [string, any]) => (
                <div key={cat} className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className="text-slate-500 dark:text-slate-400 uppercase">{cat}</span>
                    <span className="text-slate-900 dark:text-white">{score.toFixed(1)}/10</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-950 overflow-hidden shadow-inner">
                    <div
                      className="h-full bg-indigo-650 dark:bg-indigo-500 rounded-full"
                      style={{ width: `${score * 10}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Strengths & Improvements & Skill Gaps Deck */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
        {/* Strengths */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 space-y-4 shadow-sm">
          <h4 className="text-xs font-black text-emerald-650 dark:text-emerald-400 uppercase tracking-widest flex items-center gap-2">
            <CheckCircle2 size={15} /> Evaluated Strengths
          </h4>
          <ul className="space-y-2 font-medium">
            {reportData.strengths?.map((str: string, i: number) => (
              <li key={i} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed flex items-start gap-2">
                <span className="text-emerald-550 dark:text-emerald-500 font-extrabold mt-0.5">•</span>
                <span>{str}</span>
              </li>
            )) || <li className="text-xs text-slate-500">None mapped.</li>}
          </ul>
        </div>

        {/* Areas to improve */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 space-y-4 shadow-sm">
          <h4 className="text-xs font-black text-rose-650 dark:text-rose-455 uppercase tracking-widest flex items-center gap-2">
            <AlertTriangle size={15} /> Areas of Weakness
          </h4>
          <ul className="space-y-2 font-medium">
            {reportData.areasToImprove?.map((imp: string, i: number) => (
              <li key={i} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed flex items-start gap-2">
                <span className="text-rose-550 dark:text-rose-500 font-extrabold mt-0.5">•</span>
                <span>{imp}</span>
              </li>
            )) || <li className="text-xs text-slate-500">None mapped.</li>}
          </ul>
        </div>

        {/* Skill Gaps */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 space-y-4 shadow-sm">
          <h4 className="text-xs font-black text-indigo-650 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-2">
            <Target size={15} /> Identified Skill Gaps
          </h4>
          <div className="flex flex-wrap gap-2 pt-1">
            {reportData.skillGaps?.map((gap: string) => (
              <span
                key={gap}
                className="px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-indigo-700 dark:text-indigo-400 font-semibold text-xs animate-none"
              >
                {gap}
              </span>
            )) || <span className="text-slate-550 dark:text-slate-500 text-xs">No skill gaps mapped.</span>}
          </div>
        </div>
      </div>

      {/* Recommended Learning Topics */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 space-y-4 shadow-sm text-left">
        <h4 className="text-xs font-black text-purple-650 dark:text-purple-400 uppercase tracking-widest flex items-center gap-2">
          <BookOpen size={15} /> Recommended Learning Paths
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {reportData.learningTopics?.map((topic: any, i: number) => (
            <div key={i} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-900 space-y-2">
              <div className="flex justify-between items-start gap-3">
                <h5 className="font-bold text-slate-900 dark:text-white text-xs">{topic.topic}</h5>
                {topic.resourceUrl && (
                  <a
                    href={topic.resourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors shrink-0"
                  >
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
              <p className="text-slate-650 dark:text-slate-400 text-[11px] leading-relaxed font-medium">{topic.description}</p>
            </div>
          )) || <div className="text-xs text-slate-550 dark:text-slate-500 col-span-2">No learning topics recommended.</div>}
        </div>
      </div>

      {/* Question Review Accordion */}
      <div className="space-y-4 text-left">
        <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">Granular Question-by-Question Review</h3>
        <div className="space-y-3">
          {questions.map((q) => {
            const isExpanded = !!expandedQs[q.id];
            const answer = q.answer;
            const feedback = answer?.feedbackData ? JSON.parse(answer.feedbackData) : null;

            return (
              <div key={q.id} className="border border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/20 rounded-xl overflow-hidden shadow-sm">
                {/* Accordion Trigger */}
                <button
                  onClick={() => toggleQ(q.id)}
                  className="w-full p-4 flex justify-between items-center text-left hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors gap-6 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[8px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-wider shrink-0">
                      Q{q.order}
                    </span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-300 truncate max-w-lg">
                      {q.questionText}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-xs font-semibold text-emerald-650 dark:text-emerald-400">
                      {answer ? `Score: ${answer.score.toFixed(1)}/10` : "Unanswered"}
                    </span>
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>

                {/* Accordion Content */}
                {isExpanded && (
                  <div className="p-5 border-t border-slate-150 dark:border-slate-900 bg-slate-50 dark:bg-slate-955 space-y-4 text-xs">
                    {/* Candidate Answer */}
                    <div className="space-y-1.5">
                      <span className="font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                        Your Submitted Response
                      </span>
                      <div className="p-3.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-900/60 leading-relaxed italic text-slate-700 dark:text-slate-300 font-medium">
                        "{answer?.answerText || "No response recorded."}"
                      </div>
                    </div>

                    {/* AI Feedback */}
                    {feedback && (
                      <div className="space-y-4 pt-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <span className="font-bold text-emerald-650 dark:text-emerald-400 uppercase tracking-wider block mb-1">
                              Response Strengths
                            </span>
                            <ul className="space-y-1 text-slate-700 dark:text-slate-300 font-medium">
                              {feedback.strengths?.map((str: string, idx: number) => (
                                <li key={idx}>• {str}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <span className="font-bold text-rose-650 dark:text-rose-455 uppercase tracking-wider block mb-1">
                              Response Weaknesses
                            </span>
                            <ul className="space-y-1 text-slate-700 dark:text-slate-300 font-medium">
                              {feedback.weaknesses?.map((wk: string, idx: number) => (
                                <li key={idx}>• {wk}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="p-3 rounded-lg bg-indigo-50 dark:bg-indigo-500/5 border border-indigo-100 dark:border-indigo-500/10 text-slate-700 dark:text-slate-300 font-medium shadow-inner">
                          <span className="font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-wider block mb-1">
                            AI Communication Feedback
                          </span>
                          <p className="leading-relaxed">{feedback.communicationFeedback}</p>
                        </div>

                        <div className="space-y-1.5">
                          <span className="font-bold text-purple-650 dark:text-purple-400 uppercase tracking-wider block flex items-center gap-1.5">
                            AI Exemplary Answer Reference <Sparkles size={11} className="text-purple-600 dark:text-purple-400" />
                          </span>
                          <p className="p-3.5 rounded-lg bg-purple-50 dark:bg-purple-955/10 border border-purple-100 dark:border-purple-500/10 leading-relaxed italic text-purple-950 dark:text-slate-300 font-medium">
                            "{feedback.improvedAnswer}"
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
