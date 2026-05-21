"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { FileUp, FileText, CheckCircle2, AlertCircle, Bot, Cpu, Sparkles } from "lucide-react";

export default function ResumeUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progressState, setProgressState] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [parsedResult, setParsedResult] = useState<any | null>(null);

  const router = useRouter();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragging(true);
    } else if (e.type === "dragleave") {
      setDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    setError(null);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      validateAndSetFile(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const files = e.target.files;
    if (files && files[0]) {
      validateAndSetFile(files[0]);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    const ext = selectedFile.name.split(".").pop()?.toLowerCase();
    if (ext !== "pdf" && ext !== "docx") {
      setError("Unsupported file format. Please upload a PDF or DOCX file.");
      setFile(null);
      return;
    }
    if (selectedFile.size > 8 * 1024 * 1024) {
      setError("File size exceeds 8MB limit.");
      setFile(null);
      return;
    }
    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      setProgressState("Reading CV file buffer...");
      await new Promise((resolve) => setTimeout(resolve, 800));

      setProgressState("Extracting resume text content...");
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setProgressState("AI Recruiter evaluating skill graphs...");

      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/resume/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setParsedResult(data);
      } else {
        setError(data.error || "Failed to process resume.");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong during upload.");
    } finally {
      setUploading(false);
      setProgressState("");
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fadeIn">
      <div className="text-center">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Upload Your CV Resume</h2>
        <p className="text-slate-550 dark:text-slate-400 text-sm mt-1.5 max-w-md mx-auto">
          Our advanced parsing engine extracts your full technical skillset, project achievements, and experience level automatically.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-550/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-300 text-sm font-semibold">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Success View */}
      {parsedResult ? (
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-8 space-y-6 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 -translate-y-1/4 w-[250px] h-[250px] bg-emerald-500/5 blur-[70px] rounded-full pointer-events-none" />

          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-550/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 mb-2">
              <CheckCircle2 size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Resume Analyzed Successfully!</h3>
            <p className="text-xs text-slate-500 dark:text-slate-450 font-medium">CV File: {file?.name}</p>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-900 pt-6 space-y-5">
            <div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-450 uppercase tracking-wider">Identified Career Level</span>
              <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">{parsedResult.parsedData?.careerLevel || "Mid Tier"}</p>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-450 uppercase tracking-wider block mb-2">Extracted Core Skills</span>
              <div className="flex flex-wrap gap-2">
                {parsedResult.parsedData?.skills?.map((skill: string) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-semibold text-xs"
                  >
                    {skill}
                  </span>
                )) || <span className="text-slate-550 dark:text-slate-500 text-xs">No core skills parsed.</span>}
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-450 uppercase tracking-wider block mb-2">Target Roles Map</span>
              <div className="flex flex-wrap gap-2">
                {parsedResult.parsedData?.rolePreferences?.map((role: string) => (
                  <span
                    key={role}
                    className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-700 dark:text-slate-350 font-semibold text-xs animate-none"
                  >
                    {role}
                  </span>
                )) || <span className="text-slate-550 dark:text-slate-500 text-xs">No role preferences parsed.</span>}
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={() =>
                router.push(
                  `/dashboard/setup?resumeId=${parsedResult.resumeId}&role=${encodeURIComponent(
                    parsedResult.parsedData?.rolePreferences?.[0] || ""
                  )}&level=${parsedResult.parsedData?.careerLevel || ""}`
                )
              }
              className="w-full h-11 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold hover:opacity-95 shadow-lg shadow-indigo-500/20 active:scale-95 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              Continue to Interview Setup <Sparkles size={16} />
            </button>
          </div>
        </div>
      ) : uploading ? (
        /* Uploading State */
        <div className="bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-900 rounded-2xl p-12 flex flex-col items-center justify-center space-y-6 text-center shadow-sm">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin flex items-center justify-center" />
            <Cpu size={22} className="absolute inset-0 m-auto text-indigo-550 dark:text-indigo-400 animate-pulse" />
          </div>
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-900 dark:text-white">{progressState}</h4>
            <p className="text-xs text-slate-550 dark:text-slate-550 max-w-xs leading-relaxed">
              Our AI is extracting formatting details, compiling text layers, and mapping career skill vectors.
            </p>
          </div>
        </div>
      ) : (
        /* Upload Drag-and-Drop Area */
        <div className="space-y-6">
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
              dragging
                ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/5 shadow-2xl"
                : file
                ? "border-slate-350 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/10 hover:border-slate-450 dark:hover:border-slate-700"
                : "border-slate-250 dark:border-slate-900 bg-white dark:bg-slate-900/5 hover:border-slate-350 dark:hover:border-slate-800 shadow-sm"
            }`}
            onClick={() => document.getElementById("file-input")?.click()}
          >
            <input
              id="file-input"
              type="file"
              className="hidden"
              accept=".pdf,.docx"
              onChange={handleFileChange}
            />

            <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center mb-5">
              <FileUp size={28} />
            </div>

            {file ? (
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-800 dark:text-white">{file.name}</p>
                <p className="text-xs text-slate-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <p className="text-sm font-bold text-slate-800 dark:text-white">Drag and drop your CV file here</p>
                <p className="text-xs text-slate-550 dark:text-slate-500">or click to browse from folder (PDF or DOCX up to 8MB)</p>
              </div>
            )}
          </div>

          {file && (
            <button
              onClick={handleUpload}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold hover:opacity-95 shadow-lg shadow-indigo-500/20 active:scale-95 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              Analyze Resume with AI <Bot size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
