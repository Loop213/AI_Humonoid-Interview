"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  Upload,
  Cpu,
  Sparkles,
  Award,
  AlertTriangle,
  CheckCircle,
  Copy,
  Download,
  Save,
  Trash2,
  ArrowRight,
  TrendingUp,
  Search,
  BookOpen,
  User,
  History,
  Edit3,
  RefreshCw,
  X,
  FileCheck
} from "lucide-react";

interface WeakBulletPoint {
  original: string;
  suggestion: string;
  reason: string;
}

interface SectionComplete {
  section: string;
  complete: boolean;
}

interface AnalysisData {
  id: string;
  originalResumeText: string;
  targetJobTitle: string | null;
  targetJobDescription: string | null;
  industry: string | null;
  experienceLevel: string | null;
  
  overallScore: number;
  keywordScore: number;
  skillsScore: number;
  experienceScore: number;
  formattingScore: number;
  readabilityScore: number;
  grammarScore: number;

  missingKeywords: string; // JSON parsed
  weakBulletPoints: string; // JSON parsed
  repeatedWords: string; // JSON parsed
  measurableSuggestions: string; // JSON parsed
  suggestedSkills: string; // JSON parsed
  feedbackSummary: string;
  sectionCompleteness: string; // JSON parsed
  contactInfoChecked: boolean;
  
  enhancedResumeText: string | null;
  createdAt: string;
}

export default function ResumeAnalyzerPage() {
  const [activeTab, setActiveTab] = useState<"input" | "results" | "enhanced" | "history">("input");
  const [loading, setLoading] = useState(false);
  const [submittingAction, setSubmittingAction] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form Inputs
  const [resumeText, setResumeText] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [industry, setIndustry] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Mid");
  
  // File Upload state
  const [uploadingFile, setUploadingFile] = useState(false);

  // Loaded Analysis Profile Record
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisData | null>(null);
  
  // Editable Enhanced text box state
  const [editableEnhancedText, setEditableEnhancedText] = useState("");
  const [isEditingEnhanced, setIsEditingEnhanced] = useState(false);

  // History list
  const [historyList, setHistoryList] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Fetch History
  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch("/api/resume/analyses");
      if (res.ok) {
        const data = await res.json();
        setHistoryList(data.history || []);
      }
    } catch (err) {
      console.error("History fetch error:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    setErrorMessage(null);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/resume/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        if (data.parsedData && data.parsedData.skills) {
          let constructedText = `Skills: ${data.parsedData.skills.join(", ")}\n\n`;
          if (data.parsedData.experience) {
            constructedText += "WORK EXPERIENCE\n";
            data.parsedData.experience.forEach((exp: any) => {
              constructedText += `* ${exp.title} | ${exp.company} (${exp.period})\n  - ${exp.description}\n`;
            });
          }
          setResumeText(constructedText);
          setSuccessMessage("Resume file parsed successfully! You can now adjust parameters.");
        } else {
          setErrorMessage("Failed to parse resume text elements.");
        }
      } else {
        const errData = await res.json();
        setErrorMessage(errData.error || "File parsing failed.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Network error occurred during file upload.");
    } finally {
      setUploadingFile(false);
    }
  };

  const handleAnalyzeResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeText.trim()) {
      setErrorMessage("Please paste your resume text or upload a resume file.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    setCurrentAnalysis(null);

    try {
      const res = await fetch("/api/resume/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText,
          jobTitle,
          jobDescription,
          industry,
          experienceLevel,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentAnalysis(data.analysis);
        setActiveTab("results");
        setSuccessMessage("ATS Analysis generated successfully!");
        fetchHistory();
      } else {
        const errData = await res.json();
        setErrorMessage(errData.error || "ATS analysis failed.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleEnhanceResume = async () => {
    if (!currentAnalysis) return;

    setSubmittingAction(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await fetch("/api/resume/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysisId: currentAnalysis.id }),
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentAnalysis(data.analysis);
        setEditableEnhancedText(data.analysis.enhancedResumeText || "");
        setActiveTab("enhanced");
        setSuccessMessage("AI resume optimization complete!");
        fetchHistory();
      } else {
        const errData = await res.json();
        setErrorMessage(errData.error || "Resume enhancement failed.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Failed to enhance resume due to connection error.");
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleSaveEnhancedChanges = async () => {
    if (!currentAnalysis) return;

    setSubmittingAction(true);
    try {
      const res = await fetch(`/api/resume/analyses/${currentAnalysis.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enhancedText: editableEnhancedText }),
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentAnalysis(data.analysis);
        setIsEditingEnhanced(false);
        setSuccessMessage("Changes saved successfully to database!");
      } else {
        alert("Failed to save changes");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to save changes");
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(editableEnhancedText);
    setSuccessMessage("Enhanced resume copied to clipboard!");
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleDownloadTextFile = async () => {
    if (!currentAnalysis || !editableEnhancedText) return;

    try {
      const res = await fetch("/api/resume/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: editableEnhancedText,
          filename: `${jobTitle ? jobTitle.replace(/\s+/g, "_") : "Enhanced"}_Resume.md`,
          format: "markdown",
        }),
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${jobTitle ? jobTitle.replace(/\s+/g, "_") : "Enhanced"}_Resume.md`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
      } else {
        alert("Failed to compile download package.");
      }
    } catch (err) {
      console.error(err);
      alert("Download failed.");
    }
  };

  const handleLoadAnalysis = async (id: string) => {
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res = await fetch(`/api/resume/analyses/${id}`);
      if (res.ok) {
        const data = await res.json();
        setCurrentAnalysis(data.analysis);
        setResumeText(data.analysis.originalResumeText);
        setJobTitle(data.analysis.targetJobTitle || "");
        setJobDescription(data.analysis.targetJobDescription || "");
        setIndustry(data.analysis.industry || "");
        setExperienceLevel(data.analysis.experienceLevel || "Mid");
        
        if (data.analysis.enhancedResumeText) {
          setEditableEnhancedText(data.analysis.enhancedResumeText);
          setActiveTab("enhanced");
        } else {
          setActiveTab("results");
        }
      } else {
        setErrorMessage("Failed to load historical profile.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Connection error.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAnalysis = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this ATS analysis from your history?")) return;

    try {
      const res = await fetch(`/api/resume/analyses/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchHistory();
        if (currentAnalysis?.id === id) {
          setCurrentAnalysis(null);
          setActiveTab("input");
        }
        setSuccessMessage("History record removed.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const parseJSONField = (field: string | null | undefined, defaultValue: any) => {
    if (!field) return defaultValue;
    try {
      return JSON.parse(field);
    } catch {
      return defaultValue;
    }
  };

  const missingKeywords = parseJSONField(currentAnalysis?.missingKeywords, []);
  const weakBulletPoints = parseJSONField(currentAnalysis?.weakBulletPoints, []) as WeakBulletPoint[];
  const repeatedWords = parseJSONField(currentAnalysis?.repeatedWords, []);
  const measurableSuggestions = parseJSONField(currentAnalysis?.measurableSuggestions, []);
  const suggestedSkills = parseJSONField(currentAnalysis?.suggestedSkills, []);
  const sectionCompleteness = parseJSONField(currentAnalysis?.sectionCompleteness, []) as SectionComplete[];

  return (
    <div className="space-y-8 animate-fadeIn text-xs text-slate-800 dark:text-slate-300">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-200 dark:border-slate-900 pb-5 gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            ATS Resume Optimizer <Cpu size={24} className="text-indigo-650 dark:text-indigo-400" />
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
            Analyze your resume against targeted job postings, secure premium ATS scoring, and rewrite resume bullet points with AI.
          </p>
        </div>

        {/* Tab switch navigation */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0">
          <button
            onClick={() => setActiveTab("input")}
            className={`px-3.5 h-8 rounded-lg font-bold transition-all text-xs cursor-pointer ${
              activeTab === "input" ? "bg-indigo-600 text-white shadow-md" : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            New Optimizer
          </button>
          
          {currentAnalysis && (
            <>
              <button
                onClick={() => setActiveTab("results")}
                className={`px-3.5 h-8 rounded-lg font-bold transition-all text-xs cursor-pointer ${
                  activeTab === "results" ? "bg-indigo-600 text-white shadow-md" : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                ATS Scores
              </button>
              <button
                onClick={() => {
                  if (currentAnalysis.enhancedResumeText) {
                    setEditableEnhancedText(currentAnalysis.enhancedResumeText);
                    setActiveTab("enhanced");
                  } else {
                    handleEnhanceResume();
                  }
                }}
                className={`px-3.5 h-8 rounded-lg font-bold transition-all text-xs flex items-center gap-1 cursor-pointer ${
                  activeTab === "enhanced" ? "bg-indigo-600 text-white shadow-md" : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <Sparkles size={12} /> Rewrite AI
              </button>
            </>
          )}

          <button
            onClick={() => {
              fetchHistory();
              setActiveTab("history");
            }}
            className={`px-3.5 h-8 rounded-lg font-bold transition-all text-xs flex items-center gap-1 cursor-pointer ${
              activeTab === "history" ? "bg-indigo-600 text-white shadow-md" : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <History size={12} /> History
          </button>
        </div>
      </div>

      {/* Success/Error Toast notification area */}
      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-bold flex items-center justify-between text-xs">
          <span className="flex items-center gap-2">
            <CheckCircle size={14} /> {successMessage}
          </span>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-600 dark:text-emerald-400 hover:opacity-85">
            <X size={14} />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 font-bold flex items-center justify-between text-xs">
          <span className="flex items-center gap-2">
            <AlertTriangle size={14} /> {errorMessage}
          </span>
          <button onClick={() => setErrorMessage(null)} className="text-rose-600 dark:text-rose-400 hover:opacity-85">
            <X size={14} />
          </button>
        </div>
      )}

      {/* LOADING STATE */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-32 bg-white dark:bg-slate-900/20 border border-slate-200 dark:border-slate-900 rounded-2xl space-y-4 shadow-sm animate-pulse">
          <div className="w-10 h-10 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
          <div className="text-center">
            <p className="text-sm font-black text-slate-900 dark:text-white">Generating ATS Auditor analysis...</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">Evaluating scores, checking layout formatting, and listing keyword overlaps...</p>
          </div>
        </div>
      )}

      {/* TAB 1: FORM INPUT AND UPLOAD */}
      {!loading && activeTab === "input" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main inputs */}
          <form onSubmit={handleAnalyzeResume} className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 space-y-4 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-950">
                <FileText size={16} className="text-indigo-600 dark:text-indigo-400" /> Resume Content
              </h3>

              {/* Upload Drop Zone */}
              <div className="relative border border-dashed border-slate-250 dark:border-slate-800 rounded-xl p-6 text-center hover:bg-indigo-50/10 dark:hover:bg-indigo-900/5 bg-slate-50/30 dark:bg-slate-900/10 transition-all">
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={uploadingFile}
                />
                <div className="flex flex-col items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-550 dark:text-slate-400">
                    <Upload size={16} />
                  </div>
                  {uploadingFile ? (
                    <span className="font-bold text-slate-650 dark:text-slate-400">Parsing document structure...</span>
                  ) : (
                    <>
                      <p className="font-bold text-slate-850 dark:text-slate-350 text-xs">Drag & Drop Resume or click to browse</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-500">Supports PDF, DOCX, TXT (Max 5MB)</p>
                    </>
                  )}
                </div>
              </div>

              {/* Paste textarea */}
              <div className="space-y-1">
                <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block">
                  Or Paste Resume Plain-Text
                </label>
                <textarea
                  placeholder="Paste CV text content here directly (Summary, Work Experience, Technical skills, Projects, Education)..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  className="w-full h-72 p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none font-mono text-xs"
                  required
                />
              </div>
            </div>

            {/* Target Job parameters */}
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 space-y-4 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-950">
                <Cpu size={16} className="text-indigo-650 dark:text-indigo-400" /> Targeted Job Profile
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block">
                    Target Job Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Frontend Engineer"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-955 border border-slate-250 dark:border-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block">
                    Target Industry
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Technology / SaaS"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-955 border border-slate-250 dark:border-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block">
                    Experience Level
                  </label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-955 border border-slate-250 dark:border-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 text-xs"
                  >
                    <option value="Entry">Entry-Level / Graduate</option>
                    <option value="Mid">Mid-Level Engineer</option>
                    <option value="Senior">Senior Professional</option>
                    <option value="Lead">Team Lead / Principal</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block">
                  Target Job Description (Optional)
                </label>
                <textarea
                  placeholder="Paste the target job description here to audit keyword alignment overlaps and extract missing technical concepts..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full h-40 p-3.5 rounded-xl bg-white dark:bg-slate-955 border border-slate-250 dark:border-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 resize-none text-xs"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 cursor-pointer text-xs"
            >
              Analyze Resume ATS Overlap <ArrowRight size={16} />
            </button>
          </form>

          {/* Right Hand guidelines */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 space-y-4 shadow-sm">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">ATS Optimizer Tips</h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-450 leading-relaxed">
                Applicant Tracking Systems (ATS) reject over 70% of professional resumes before they ever reach a recruiter. Follow our tips to stay visible:
              </p>

              <div className="space-y-3.5 pt-2">
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <TrendingUp size={12} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">Quantified Bullet Points</h4>
                    <p className="text-[9.5px] text-slate-500 dark:text-slate-450 mt-0.5 leading-relaxed">Include metrics (%, $, time saved) to prove quantifiable business impact.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-indigo-650 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <Search size={12} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">Keyword Density Match</h4>
                    <p className="text-[9.5px] text-slate-500 dark:text-slate-450 mt-0.5 leading-relaxed">Align your skills and professional summaries to target keyword requirements.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-indigo-650 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <BookOpen size={12} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">Structure & Grammar</h4>
                    <p className="text-[9.5px] text-slate-500 dark:text-slate-450 mt-0.5 leading-relaxed">Avoid complex double-column sidebars, graphics logos, or custom fonts that block ATS readers.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ATS SCORE RESULTS */}
      {!loading && activeTab === "results" && currentAnalysis && (
        <div className="space-y-8 animate-fadeIn">
          {/* Main Metrics Card Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Overall Score Circle */}
            <div className="md:col-span-1 p-5 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 flex flex-col items-center justify-center text-center shadow-sm">
              <span className="text-[9px] font-extrabold text-slate-550 dark:text-slate-500 uppercase tracking-widest block">
                Overall ATS Score
              </span>
              
              <div className="relative w-28 h-28 flex items-center justify-center my-4">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    className="text-slate-100 dark:text-slate-950 stroke-current"
                    strokeWidth="10"
                    fill="transparent"
                    r="38"
                    cx="50"
                    cy="50"
                  />
                  <circle
                    className="text-indigo-600 dark:text-indigo-500 stroke-current transition-all duration-1000"
                    strokeWidth="10"
                    strokeDasharray="239"
                    strokeDashoffset={239 - (239 * currentAnalysis.overallScore) / 100}
                    strokeLinecap="round"
                    fill="transparent"
                    r="38"
                    cx="50"
                    cy="50"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-black text-slate-900 dark:text-white">{currentAnalysis.overallScore}</span>
                  <span className="text-[8px] font-extrabold text-slate-555 dark:text-slate-500 uppercase tracking-wider">/ 100</span>
                </div>
              </div>

              <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                currentAnalysis.overallScore >= 80
                  ? "bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                  : currentAnalysis.overallScore >= 60
                  ? "bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 text-amber-600 dark:text-amber-500"
                  : "bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 text-rose-700 dark:text-rose-400"
              }`}>
                {currentAnalysis.overallScore >= 80 ? "ATS Ready" : currentAnalysis.overallScore >= 60 ? "Improvement Recommended" : "Critically Weak"}
              </span>
            </div>

            {/* Sub-scores grid */}
            <div className="md:col-span-3 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 space-y-4 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-950 pb-2">Resume Evaluation Scores</h3>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-5 pt-1">
                <div>
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-550 dark:text-slate-400">
                    <span>Keyword Alignment</span>
                    <span>{currentAnalysis.keywordScore}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-950 rounded-full mt-1.5 overflow-hidden">
                    <div className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full" style={{ width: `${currentAnalysis.keywordScore}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-555 dark:text-slate-400">
                    <span>Technical Skills</span>
                    <span>{currentAnalysis.skillsScore}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-950 rounded-full mt-1.5 overflow-hidden">
                    <div className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full" style={{ width: `${currentAnalysis.skillsScore}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-555 dark:text-slate-400">
                    <span>Experience Relevance</span>
                    <span>{currentAnalysis.experienceScore}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-950 rounded-full mt-1.5 overflow-hidden">
                    <div className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full" style={{ width: `${currentAnalysis.experienceScore}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-555 dark:text-slate-400">
                    <span>Formatting Review</span>
                    <span>{currentAnalysis.formattingScore}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-950 rounded-full mt-1.5 overflow-hidden">
                    <div className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full" style={{ width: `${currentAnalysis.formattingScore}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-555 dark:text-slate-400">
                    <span>Readability</span>
                    <span>{currentAnalysis.readabilityScore}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-950 rounded-full mt-1.5 overflow-hidden">
                    <div className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full" style={{ width: `${currentAnalysis.readabilityScore}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-555 dark:text-slate-400">
                    <span>Grammar Clarity</span>
                    <span>{currentAnalysis.grammarScore}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-950 rounded-full mt-1.5 overflow-hidden">
                    <div className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full" style={{ width: `${currentAnalysis.grammarScore}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Trigger row */}
          <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-600/10 border border-indigo-150 dark:border-indigo-500/25 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
            <div>
              <h4 className="font-extrabold text-indigo-950 dark:text-white text-sm flex items-center gap-1">
                Optimize with AI Enhancement <Sparkles size={14} className="text-indigo-600 dark:text-indigo-400 fill-indigo-450 dark:fill-indigo-400" />
              </h4>
              <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-0.5 font-medium">
                Automatically fix weak bullet points, add missing keywords, and rebuild technical summaries beautifully.
              </p>
            </div>
            <button
              onClick={handleEnhanceResume}
              disabled={submittingAction}
              className="px-5 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-2 transition-colors shrink-0 disabled:opacity-50 cursor-pointer text-xs"
            >
              {submittingAction ? (
                <>
                  <div className="w-3.5 h-3.5 rounded-full border border-white border-t-transparent animate-spin" />
                  Rewriting...
                </>
              ) : (
                <>
                  <Sparkles size={13} /> Optimize & Enhance Resume
                </>
              )}
            </button>
          </div>

          {/* Detail Audit Modules */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Missing keywords & Skills checklist */}
            <div className="lg:col-span-1 space-y-6">
              {/* Missing keywords */}
              <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 space-y-4 shadow-sm">
                <h4 className="font-bold text-slate-900 dark:text-white text-xs pb-2.5 border-b border-slate-100 dark:border-slate-950">Missing Job Description Keywords</h4>
                {missingKeywords.length === 0 ? (
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">Add a detailed job description to audit target keyword match rates.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {missingKeywords.map((kw: string) => (
                      <span key={kw} className="px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-500/10 border border-rose-150 dark:border-rose-500/20 text-[9.5px] font-bold text-rose-700 dark:text-rose-455">
                        + {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Suggested Skills */}
              <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 space-y-4 shadow-sm">
                <h4 className="font-bold text-slate-900 dark:text-white text-xs pb-2.5 border-b border-slate-100 dark:border-slate-950">Suggested Skills Upgrade</h4>
                <div className="flex flex-wrap gap-2">
                  {suggestedSkills.map((sk: string) => (
                    <span key={sk} className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-150 dark:border-indigo-500/20 text-[9.5px] font-bold text-indigo-700 dark:text-indigo-400">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Sections Checklist */}
              <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 space-y-4 shadow-sm">
                <h4 className="font-bold text-slate-900 dark:text-white text-xs pb-2.5 border-b border-slate-100 dark:border-slate-950">Section Completeness</h4>
                <div className="space-y-2">
                  {sectionCompleteness.map((sc: SectionComplete) => (
                    <div key={sc.section} className="flex justify-between items-center text-[10px] font-medium text-slate-700 dark:text-slate-300">
                      <span>{sc.section}</span>
                      <span className={`font-bold ${sc.complete ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                        {sc.complete ? "Passed" : "Missing"}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center text-[10px] font-medium pt-1.5 border-t border-slate-100 dark:border-slate-900 text-slate-700 dark:text-slate-300">
                    <span>Contact Information Info</span>
                    <span className={`font-bold ${currentAnalysis.contactInfoChecked ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                      {currentAnalysis.contactInfoChecked ? "Passed" : "Missing Email/Phone"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bullet Point Audits & Measurable achievements */}
            <div className="lg:col-span-2 space-y-6">
              {/* Weak bullet point rewrite auditing */}
              <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 space-y-4 shadow-sm">
                <h4 className="font-bold text-slate-900 dark:text-white text-xs pb-2.5 border-b border-slate-100 dark:border-slate-950">Bullet Points Audit Rewriter</h4>
                {weakBulletPoints.length === 0 ? (
                  <div className="py-8 text-center text-slate-500">Your bullet points are structurally robust!</div>
                ) : (
                  <div className="space-y-4">
                    {weakBulletPoints.map((bp, i) => (
                      <div key={i} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-900 space-y-2.5 shadow-sm">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[10px] leading-relaxed">
                          <div className="space-y-1">
                            <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">Original Weak Phrasing</span>
                            <p className="text-slate-650 dark:text-slate-400 italic">"{bp.original}"</p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[9px] font-extrabold text-indigo-650 dark:text-indigo-400 uppercase tracking-wider block flex items-center gap-1">
                              <Sparkles size={9} /> Suggested Premium ATS Phrase
                            </span>
                            <p className="text-slate-905 dark:text-white font-medium">"{bp.suggestion}"</p>
                          </div>
                        </div>
                        <div className="text-[9px] text-slate-500 dark:text-slate-500 border-t border-slate-100 dark:border-slate-900 pt-2 flex items-center gap-1.5">
                          <AlertTriangle size={10} className="text-amber-500 shrink-0" />
                          <span>Audit Feedback: {bp.reason}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Measurable metrics suggestions */}
              <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 space-y-4 shadow-sm">
                <h4 className="font-bold text-slate-900 dark:text-white text-xs pb-2.5 border-b border-slate-100 dark:border-slate-950">Measurable Quantifiable Recommendations</h4>
                <ul className="space-y-2.5 text-[10.5px] leading-relaxed">
                  {measurableSuggestions.map((sug: string, idx: number) => (
                    <li key={idx} className="flex gap-2 text-slate-600 dark:text-slate-400 font-medium">
                      <span className="text-indigo-600 dark:text-indigo-400 font-bold">{idx + 1}.</span>
                      <span>{sug}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Overall alignment suggestions summary */}
              <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 space-y-3 shadow-sm">
                <h4 className="font-bold text-slate-900 dark:text-white text-xs pb-2 border-b border-slate-100 dark:border-slate-950">ATS Summary Feedback</h4>
                <p className="text-[10.5px] leading-relaxed text-slate-600 dark:text-slate-400 font-medium">{currentAnalysis.feedbackSummary}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ENHANCED COMPARISON & EDIT PREVIEW */}
      {!loading && activeTab === "enhanced" && currentAnalysis && (
        <div className="space-y-6 animate-fadeIn">
          {/* Header toolbar */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl shadow-sm">
            <div>
              <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">Enhanced ATS-Friendly Resume View</h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Review, customize inline, and copy or download your premium ATS redesigned resume.</p>
            </div>
            
            <div className="flex items-center gap-2 shrink-0">
              {isEditingEnhanced ? (
                <button
                  onClick={handleSaveEnhancedChanges}
                  disabled={submittingAction}
                  className="px-3.5 h-8.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer text-[11px]"
                >
                  <Save size={12} /> Save changes
                </button>
              ) : (
                <button
                  onClick={() => setIsEditingEnhanced(true)}
                  className="px-3.5 h-8.5 rounded-lg bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-250 dark:border-slate-850 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 transition-colors cursor-pointer text-[11px]"
                >
                  <Edit3 size={12} /> Edit Resume
                </button>
              )}

              <button
                onClick={handleCopyToClipboard}
                className="px-3.5 h-8.5 rounded-lg bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-250 dark:border-slate-850 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 transition-colors cursor-pointer text-[11px]"
              >
                <Copy size={12} /> Copy
              </button>

              <button
                onClick={handleDownloadTextFile}
                className="px-3.5 h-8.5 rounded-lg bg-indigo-655 hover:bg-indigo-500 text-white font-bold flex items-center gap-1.5 transition-colors cursor-pointer text-[11px]"
              >
                <Download size={12} /> Download MD/TXT
              </button>
            </div>
          </div>

          {/* Comparison Panels */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Original Panel */}
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 space-y-3 shadow-sm">
              <h4 className="font-extrabold text-slate-550 dark:text-slate-400 text-xs uppercase tracking-wider flex items-center gap-1">
                Original Input Resume
              </h4>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-900/60 font-mono text-[10px] leading-relaxed h-[450px] overflow-y-auto whitespace-pre-wrap text-slate-500 dark:text-slate-400">
                {currentAnalysis.originalResumeText}
              </div>
            </div>

            {/* Enhanced Panel */}
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 space-y-3 shadow-sm">
              <h4 className="font-extrabold text-indigo-650 dark:text-indigo-400 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={13} className="text-indigo-600 dark:text-indigo-400 fill-indigo-100 dark:fill-indigo-400 animate-pulse" /> AI Optimized Enhanced Resume
              </h4>
              
              {isEditingEnhanced ? (
                <textarea
                  value={editableEnhancedText}
                  onChange={(e) => setEditableEnhancedText(e.target.value)}
                  className="w-full h-[450px] p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-indigo-500/45 text-slate-800 dark:text-slate-200 font-mono text-[10px] leading-relaxed focus:outline-none focus:ring-0 resize-none"
                />
              ) : (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-900 font-mono text-[10px] leading-relaxed h-[450px] overflow-y-auto whitespace-pre-wrap text-slate-900 dark:text-white shadow-inner">
                  {editableEnhancedText}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ENHANCEMENT HISTORY */}
      {!loading && activeTab === "history" && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl overflow-hidden min-h-[300px] shadow-sm">
            {loadingHistory ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-550 dark:text-slate-500">
                <div className="w-6 h-6 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-2" />
                <span>Reading ATS Optimizer History logs...</span>
              </div>
            ) : historyList.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center text-slate-500 dark:text-slate-400 space-y-2 p-6">
                <FileCheck size={26} className="text-slate-400 dark:text-slate-600" />
                <p className="font-bold text-slate-850 dark:text-slate-350">No optimizer history found</p>
                <p className="text-[10px] text-slate-500 max-w-[200px] leading-relaxed">Upload a resume and targeted role above to start generating premium ATS evaluation logs.</p>
              </div>
            ) : (
              <div className="overflow-x-auto text-left">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-950 bg-slate-50 dark:bg-slate-950/40 text-slate-700 dark:text-slate-400 font-bold uppercase tracking-wider h-10 text-[10px]">
                      <th className="px-4 text-left">Target Job</th>
                      <th className="px-4 text-left">Industry / Tier</th>
                      <th className="px-4 text-center">ATS Score</th>
                      <th className="px-4 text-left">Date Parsed</th>
                      <th className="px-4 text-center">Enhanced Status</th>
                      <th className="px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-900/60 text-slate-800 dark:text-slate-300">
                    {historyList.map((hist) => (
                      <tr
                        key={hist.id}
                        onClick={() => handleLoadAnalysis(hist.id)}
                        className="hover:bg-slate-50 dark:hover:bg-indigo-900/10 cursor-pointer h-12 transition-colors border-b border-slate-100 dark:border-slate-900"
                      >
                        <td className="px-4 py-2 font-bold text-slate-900 dark:text-white">
                          {hist.targetJobTitle || "Software Engineer (General)"}
                        </td>
                        <td className="px-4 py-2 text-slate-600 dark:text-slate-400">
                          {hist.industry || "General"} • {hist.experienceLevel || "Mid"}
                        </td>
                        <td className="px-4 py-2 text-center">
                          <span className={`inline-flex px-1.5 py-0.2 rounded text-[9px] font-black ${
                            hist.overallScore >= 80 ? "text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10" : "text-amber-700 bg-amber-50 dark:text-amber-500 dark:bg-amber-500/10"
                          }`}>
                            {hist.overallScore} / 100
                          </span>
                        </td>
                        <td className="px-4 py-2 text-slate-500 dark:text-slate-500">
                          {new Date(hist.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-2 text-center">
                          {hist.enhancedResumeText ? (
                            <span className="inline-flex px-1.5 py-0.2 rounded bg-indigo-50 dark:bg-indigo-500/10 text-indigo-750 dark:text-indigo-400 text-[8px] font-bold tracking-wider uppercase">
                              AI Optimized
                            </span>
                          ) : (
                            <span className="inline-flex px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-950 text-slate-550 dark:text-slate-500 text-[8px] font-bold tracking-wider uppercase">
                              Scores Only
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2 text-right">
                          <button
                            onClick={(e) => handleDeleteAnalysis(hist.id, e)}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-500 transition-colors cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
