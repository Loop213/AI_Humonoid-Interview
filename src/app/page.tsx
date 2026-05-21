"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { ArrowRight, Bot, Briefcase, FileText, CheckCircle2, ShieldCheck, Star, Users, Zap, Terminal } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 selection:bg-indigo-500 selection:text-white overflow-x-hidden transition-colors duration-200">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md transition-colors duration-200">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-xl text-slate-900 dark:text-white group">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-400 text-white shadow-lg group-hover:scale-105 transition-transform">
              <Bot size={20} />
            </div>
            <span>Interview<span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">Copilot</span></span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-slate-900 dark:hover:text-white transition-colors">How It Works</a>
            <a href="#pricing" className="hover:text-slate-900 dark:hover:text-white transition-colors">Pricing</a>
          </nav>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-4 h-9 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 active:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20"
              >
                Dashboard <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium hover:text-slate-900 dark:hover:text-white transition-colors text-slate-600 dark:text-slate-300">
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center px-4 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white text-sm font-semibold dark:hover:bg-slate-700 active:bg-slate-950 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 md:pt-32 md:pb-36 flex flex-col items-center justify-center text-center px-6">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/5 dark:bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 -translate-x-1/2 w-[300px] h-[300px] bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none" />

        <div className="container mx-auto max-w-4xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-500/30 text-xs font-semibold text-indigo-650 dark:text-indigo-300 mb-8">
            <Zap size={13} className="text-indigo-500 dark:text-indigo-400 fill-indigo-500 dark:fill-indigo-400" /> Introducing Resume Upgrade Pro & ATS Optimizer
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white mb-8 leading-tight">
            Nail Your Next Interview with <br />
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 dark:from-indigo-400 dark:via-purple-400 dark:to-cyan-400 bg-clip-text text-transparent">
              Real-Time AI Coaching
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload your resume, take hyper-personalized mock interviews generated specifically for your background, and receive granular AI feedback on every answer.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href={user ? "/dashboard" : "/signup"}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold hover:opacity-95 shadow-xl shadow-indigo-500/20 hover:scale-[1.02] active:scale-95 transition-all text-base"
            >
              Start Free Mock Interview <ArrowRight size={18} />
            </Link>
            <Link
              href="#pricing"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 h-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white font-semibold active:scale-95 transition-all text-base shadow-sm"
            >
              View Pricing
            </Link>
          </div>

          {/* Social Proof */}
          <div className="mt-16 pt-12 border-t border-slate-200 dark:border-slate-900 flex flex-col md:flex-row gap-8 justify-between items-center text-slate-400 dark:text-slate-500 text-sm transition-colors">
            <div className="flex items-center gap-2.5">
              <Star size={16} className="text-amber-500 fill-amber-500" />
              <Star size={16} className="text-amber-500 fill-amber-500" />
              <Star size={16} className="text-amber-500 fill-amber-500" />
              <Star size={16} className="text-amber-500 fill-amber-500" />
              <Star size={16} className="text-amber-500 fill-amber-500" />
              <span className="text-slate-700 dark:text-slate-450 font-semibold ml-1">4.9/5 Rating</span>
              <span className="text-slate-400 dark:text-slate-650">by active job seekers</span>
            </div>
            <div className="flex items-center gap-6">
              <span className="font-semibold text-slate-600 dark:text-slate-400">FAANG Approved</span>
              <span className="font-semibold text-slate-600 dark:text-slate-400">10,000+ Interviews Conducted</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 border-t border-slate-200 dark:border-slate-900 relative transition-colors duration-200">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              Powerful tools designed to elevate your prep, tailor your answers, and maximize your market value.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 hover:border-indigo-500/30 transition-all shadow-md hover:shadow-lg dark:shadow-none">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-150 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-6">
                <FileText size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">AI Resume Parsing</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Upload your CV in PDF or DOCX format. Our advanced parser automatically extracts your skills, projects, and career highlights.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 hover:border-purple-500/30 transition-all shadow-md hover:shadow-lg dark:shadow-none">
              <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-500/10 border border-purple-150 dark:border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-6">
                <Bot size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Personalized Interviewing</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Takes questions divisioned across HR, technical, behavioral, and resume gap categories tailored explicitly to your target role.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 hover:border-cyan-500/30 transition-all shadow-md hover:shadow-lg dark:shadow-none">
              <div className="w-12 h-12 rounded-xl bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-150 dark:border-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mb-6">
                <Zap size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Granular Feedback</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Receive instant grades (out of 10), strengths, weakness breakdowns, missing keywords list, and complete sample improved answers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 bg-slate-100/50 dark:bg-slate-900/20 border-t border-slate-200 dark:border-slate-900 transition-colors duration-200">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
              Proven 4-Step Pipeline
            </h2>
            <p className="text-slate-650 dark:text-slate-400">Simple, streamlined, and highly interactive.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 text-slate-800 dark:text-white font-bold flex items-center justify-center border border-slate-200 dark:border-slate-700 mb-4 shadow-md">1</div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-2">Upload Resume</h4>
              <p className="text-slate-600 dark:text-slate-400 text-xs">PDF/DOCX resume analysis detects skills and history.</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 text-slate-800 dark:text-white font-bold flex items-center justify-center border border-slate-200 dark:border-slate-700 mb-4 shadow-md">2</div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-2">Configure Target</h4>
              <p className="text-slate-600 dark:text-slate-400 text-xs">Select your preferred role and professional career tier.</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 text-slate-800 dark:text-white font-bold flex items-center justify-center border border-slate-200 dark:border-slate-700 mb-4 shadow-md">3</div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-2">Mock Interview</h4>
              <p className="text-slate-600 dark:text-slate-400 text-xs">Answer tailored questions via text or dictation console.</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 text-slate-800 dark:text-white font-bold flex items-center justify-center border border-slate-200 dark:border-slate-700 mb-4 shadow-md">4</div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-2">Detailed Report</h4>
              <p className="text-slate-600 dark:text-slate-400 text-xs">Analyze scores, skill gaps, learning topics, and hire readiness.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 border-t border-slate-200 dark:border-slate-900 relative transition-colors duration-200">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
              Simple, Transparent Plans
            </h2>
            <p className="text-slate-600 dark:text-slate-400">Start practicing for free, upgrade when you want to dominate the market.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Free Plan */}
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 flex flex-col justify-between hover:border-slate-350 dark:hover:border-slate-700 transition-all shadow-md dark:shadow-none">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Basic Practice</h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs mb-6">Test the waters and get a baseline score.</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-black text-slate-900 dark:text-white">$0</span>
                  <span className="text-slate-500 text-sm">/ forever</span>
                </div>
                <ul className="space-y-3.5 mb-8 text-sm text-slate-700 dark:text-slate-300">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                    <span>Upload 1 Resume (PDF/DOCX)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                    <span>1 Completed Mock Interview (6 Qs)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                    <span>Instant grading and answer reviews</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-slate-400 dark:text-slate-650">
                    <Star size={16} className="shrink-0" />
                    <span>No Resume Upgrade Pro Suggestions</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-slate-400 dark:text-slate-650">
                    <Star size={16} className="shrink-0" />
                    <span>No PDF Download of improved resume</span>
                  </li>
                </ul>
              </div>
              <Link
                href={user ? "/dashboard" : "/signup"}
                className="w-full inline-flex items-center justify-center h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
              >
                Practice Free
              </Link>
            </div>

            {/* Premium Plan */}
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900/60 border-2 border-indigo-500 flex flex-col justify-between relative shadow-xl shadow-indigo-500/5">
              <div className="absolute top-0 right-6 -translate-y-1/2 px-3 py-1 rounded-full bg-indigo-500 text-[10px] font-bold text-white uppercase tracking-widest">
                Recommended
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                  Resume Upgrade Pro <Star size={16} className="fill-indigo-500 text-indigo-600 dark:text-indigo-400 animate-spin" />
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs mb-6">Fully optimize your CV and get unlimited mock practices.</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-black text-slate-900 dark:text-white">$19.99</span>
                  <span className="text-slate-500 text-sm">/ month</span>
                </div>
                <ul className="space-y-3.5 mb-8 text-sm text-slate-700 dark:text-slate-300">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span className="font-semibold text-slate-900 dark:text-white">Unlimited Mock Interviews</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span>AI-powered resume upgrade suggestions</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span>Instant professional summary rewrite</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span>Bullet points & ATS keyword optimizer</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span>Generate role-specific resume drafts</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span className="font-semibold text-indigo-600 dark:text-indigo-300">Download optimized CV as PDF</span>
                  </li>
                </ul>
              </div>
              <Link
                href={user ? "/dashboard/billing" : "/signup"}
                className="w-full inline-flex items-center justify-center h-10 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold hover:opacity-95 shadow-lg shadow-indigo-500/20 active:scale-95 transition-all"
              >
                Go Pro Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-12 border-t border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 text-slate-500 text-sm transition-colors duration-200">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-300 text-base">
            <Bot size={16} className="text-indigo-500" />
            <span>InterviewCopilot © 2026</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-900 dark:hover:text-slate-350 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-900 dark:hover:text-slate-350 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-slate-900 dark:hover:text-slate-350 transition-colors">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
