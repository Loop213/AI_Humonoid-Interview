"use client";

import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import {
  Mic,
  MicOff,
  Send,
  ArrowRight,
  CheckCircle,
  HelpCircle,
  AlertCircle,
  Bot,
  User,
  Sparkles,
  Award,
  ChevronRight,
  X
} from "lucide-react";

interface Question {
  id: string;
  category: string;
  questionText: string;
  order: number;
}

export default function InterviewTerminalPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const interviewId = unwrappedParams.id;
  const router = useRouter();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Voice recognition states
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  // Feedback display states
  const [currentFeedback, setCurrentFeedback] = useState<any | null>(null);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const res = await fetch(`/api/interview/report?id=${interviewId}`);
        if (!res.ok) {
          throw new Error("Failed to load interview details.");
        }
        const data = await res.json();
        
        // Extract questions
        const fetchedQuestions = data.interview.questions.map((q: any) => ({
          id: q.id,
          category: q.category,
          questionText: q.questionText,
          order: q.order,
        }));

        setQuestions(fetchedQuestions);

        // Recover state: find first unanswered question
        const unansweredIdx = data.interview.questions.findIndex((q: any) => !q.answer);
        if (unansweredIdx !== -1) {
          setCurrentIdx(unansweredIdx);
        } else {
          // If all answered, redirect to report
          router.push(`/dashboard/report/${interviewId}`);
        }
      } catch (err: any) {
        setError(err.message || "An error occurred.");
      } finally {
        setLoading(false);
      }
    };
    fetchInterview();
  }, [interviewId, router]);

  // Setup Web Speech API for voice dictation
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = "en-US";

        rec.onresult = (event: any) => {
          let interimTranscript = "";
          let finalTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }

          if (finalTranscript) {
            setAnswerText((prev) => prev + (prev ? " " : "") + finalTranscript);
          }
        };

        rec.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
          setIsListening(false);
        };

        rec.onend = () => {
          setIsListening(false);
        };

        setRecognition(rec);
      }
    }
  }, []);

  const toggleListening = () => {
    if (!recognition) {
      alert("Voice input is not supported in this browser. Please try Chrome or Safari.");
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      setIsListening(true);
      recognition.start();
    }
  };

  const handleAnswerSubmit = async () => {
    if (!answerText.trim()) return;

    // Stop listening if mic is on
    if (isListening && recognition) {
      recognition.stop();
      setIsListening(false);
    }

    setSubmitting(true);
    setError(null);

    const activeQuestion = questions[currentIdx];

    try {
      const res = await fetch("/api/interview/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: activeQuestion.id,
          answerText,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setCurrentFeedback(data.feedback);
      } else {
        setError(data.error || "Failed to submit answer.");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    setCurrentFeedback(null);
    setAnswerText("");
    setCurrentIdx((prev) => prev + 1);
  };

  const handleFinalizeInterview = async () => {
    setFinalizing(true);
    setError(null);

    try {
      const res = await fetch("/api/interview/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interviewId }),
      });

      if (res.ok) {
        router.push(`/dashboard/report/${interviewId}`);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to compile report.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setFinalizing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500 dark:text-slate-400">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-3" />
        <span className="text-sm font-medium">Initializing virtual interview room...</span>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500 dark:text-slate-400 space-y-3 font-semibold">
        <AlertCircle size={32} className="text-rose-600 dark:text-rose-500 animate-bounce" />
        <span className="text-sm">Failed to retrieve questions. Please setup a new practice.</span>
      </div>
    );
  }

  const activeQuestion = questions[currentIdx];
  const progressPercent = Math.round(((currentIdx + (currentFeedback ? 1 : 0)) / questions.length) * 100);
  const isLastQuestion = currentIdx === questions.length - 1;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn text-xs text-slate-800 dark:text-slate-300">
      {/* Progress Card */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 flex items-center justify-between gap-6 shadow-sm">
        <div className="flex-1">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
            <span>Interview Progress</span>
            <span>
              {currentIdx + (currentFeedback ? 1 : 0)} of {questions.length} Questions
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-950 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
        <div className="shrink-0 text-right">
          <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest block">
            Category
          </span>
          <span className="text-xs font-bold text-slate-900 dark:text-white uppercase">{activeQuestion?.category}</span>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-55 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-350 text-sm font-semibold">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Practice Deck */}
      {!currentFeedback ? (
        /* Question Answering Interface */
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-8 space-y-6 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 -translate-y-1/4 w-[200px] h-[200px] bg-indigo-500/5 blur-[60px] rounded-full pointer-events-none" />

          {/* AI Panel Prompt */}
          <div className="flex items-start gap-4 text-left">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-indigo-650 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Bot size={20} />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-wider">AI Recruiter Panel</p>
              <h3 className="text-base font-semibold text-slate-950 dark:text-white leading-relaxed">
                {activeQuestion?.questionText}
              </h3>
            </div>
          </div>

          {/* Input Console */}
          <div className="border-t border-slate-100 dark:border-slate-900 pt-6 space-y-4 text-left">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Formulate Your Response
            </label>
            <div className="relative">
              <textarea
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Type your structured answer here. Elaborate using the STAR method if applicable..."
                disabled={submitting}
                className="w-full min-h-[160px] p-4 bg-white dark:bg-slate-955 border border-slate-250 dark:border-slate-900 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-800 dark:text-slate-200 text-sm transition-all resize-none pb-12"
              />

              {/* Speech Toggle Button */}
              <button
                type="button"
                onClick={toggleListening}
                className={`absolute bottom-3.5 left-3.5 w-8 h-8 rounded-lg flex items-center justify-center border transition-all cursor-pointer ${
                  isListening
                    ? "bg-rose-500/20 border-rose-500 text-rose-600 dark:text-rose-450 animate-pulse"
                    : "bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-805 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                }`}
                title={isListening ? "Stop voice dictation" : "Dictate response"}
              >
                {isListening ? <MicOff size={15} /> : <Mic size={15} />}
              </button>

              {/* Character/Words indicator */}
              <span className="absolute bottom-4 right-4 text-[10px] text-slate-500 dark:text-slate-600 font-semibold">
                {answerText ? answerText.trim().split(/\s+/).length : 0} Words
              </span>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleAnswerSubmit}
                disabled={submitting || !answerText.trim()}
                className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-500/20 active:scale-95 transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:scale-100 disabled:pointer-events-none cursor-pointer"
              >
                {submitting ? (
                  <>
                    <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    AI analyzing answer metrics...
                  </>
                ) : (
                  <>
                    Submit Answer <Send size={15} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Instant Feedback Panel */
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-8 space-y-6 animate-slideUp relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 -translate-y-1/4 w-[250px] h-[250px] bg-emerald-500/5 blur-[80px] rounded-full pointer-events-none" />

          {/* Feedback Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-100 dark:border-slate-900 text-left">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 text-emerald-650 dark:text-emerald-450 flex items-center justify-center shrink-0">
                <Award size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-650 dark:text-emerald-400 uppercase tracking-wider">Answer Metrics Score</p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Evaluation Generated</h3>
              </div>
            </div>

            <div className="text-left sm:text-right shrink-0">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                Answer Grade
              </span>
              <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                {currentFeedback.score?.toFixed(1) || "8.0"}/10
              </span>
            </div>
          </div>

          {/* Feedback Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 text-left">
            {/* Strengths */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-emerald-655 dark:text-emerald-400 uppercase tracking-wider block">
                Core Strengths
              </span>
              <ul className="space-y-1.5">
                {currentFeedback.strengths?.map((str: string, i: number) => (
                  <li key={i} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2 font-medium">
                    <span className="text-emerald-500 mt-0.5">•</span>
                    <span>{str}</span>
                  </li>
                )) || <li className="text-xs text-slate-500">None detected.</li>}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-rose-650 dark:text-rose-450 uppercase tracking-wider block">
                Constructive Critiques
              </span>
              <ul className="space-y-1.5">
                {currentFeedback.weaknesses?.map((wk: string, i: number) => (
                  <li key={i} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2 font-medium">
                    <span className="text-rose-500 mt-0.5">•</span>
                    <span>{wk}</span>
                  </li>
                )) || <li className="text-xs text-slate-500">None detected.</li>}
              </ul>
            </div>
          </div>

          {/* Communication Feedback & Confidence */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-900 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs shadow-inner text-left">
            <div>
              <span className="font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-1">
                Communication Clarity
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">{currentFeedback.communicationFeedback}</p>
            </div>
            <div>
              <span className="font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-1">
                Estimated Confidence Level
              </span>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={`px-2 py-0.5 rounded font-extrabold text-[10px] tracking-wider uppercase ${
                    currentFeedback.confidenceLevel?.toLowerCase() === "high"
                      ? "bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                      : "bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 text-amber-700 dark:text-amber-400"
                  }`}
                >
                  {currentFeedback.confidenceLevel || "MEDIUM"}
                </span>
              </div>
            </div>
          </div>

          {/* Missing Keywords */}
          {currentFeedback.missingKeywords && currentFeedback.missingKeywords.length > 0 && (
            <div className="space-y-2 text-left">
              <span className="text-xs font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-wider block">
                Recommended Industry Keywords
              </span>
              <div className="flex flex-wrap gap-1.5">
                {currentFeedback.missingKeywords.map((kw: string) => (
                  <span
                    key={kw}
                    className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-indigo-750 dark:text-indigo-400 text-[10px] font-semibold"
                  >
                    + {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Exemplary Answer */}
          <div className="space-y-2 text-left">
            <span className="text-xs font-bold text-purple-650 dark:text-purple-400 uppercase tracking-wider block flex items-center gap-1.5">
              AI Exemplary Reference Answer <Sparkles size={13} className="text-purple-600 dark:text-purple-400 animate-spin" />
            </span>
            <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/10 border border-purple-100 dark:border-purple-500/15 text-xs text-purple-950 dark:text-slate-350 leading-relaxed italic max-h-[160px] overflow-y-auto font-medium">
              "{currentFeedback.improvedAnswer}"
            </div>
          </div>

          {/* Action Trigger */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-900">
            {isLastQuestion ? (
              <button
                onClick={handleFinalizeInterview}
                disabled={finalizing}
                className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-500/10 active:scale-95 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                {finalizing ? (
                  <>
                    <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    Finalizing & Compiling Report...
                  </>
                ) : (
                  <>
                    Finish Interview & Compile Report <CheckCircle size={16} />
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-500/20 active:scale-95 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                Proceed to Next Question <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
