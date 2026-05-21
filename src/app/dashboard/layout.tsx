"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  Bot,
  LayoutDashboard,
  Upload,
  Play,
  CreditCard,
  Sparkles,
  Shield,
  LogOut,
  User,
  History,
  FileText
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout, refreshUser } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/user/profile-photo", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        await refreshUser();
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to upload photo");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
  };

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-955 text-slate-600 dark:text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          <span className="text-sm font-medium">Loading session...</span>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const menuItems = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "My Profile", href: "/dashboard/profile", icon: User },
    { name: "Upload CV", href: "/dashboard/upload", icon: Upload },
    { name: "Start Practice", href: "/dashboard/setup", icon: Play },
    { name: "AI Humanoid", href: "/dashboard/humanoid-interview", icon: Bot },
    { name: "ATS Analyzer", href: "/dashboard/resume-analyzer", icon: FileText },
    { name: "Billing", href: "/dashboard/billing", icon: CreditCard },
    { name: "Resume Pro", href: "/dashboard/resume-upgrade", icon: Sparkles },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      {/* Left Sidebar */}
      <aside className="w-64 border-r border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 flex flex-col justify-between shrink-0 hidden md:flex">
        <div>
          {/* Logo */}
          <div className="h-16 px-6 border-b border-slate-200 dark:border-slate-900 flex items-center">
            <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg text-slate-900 dark:text-white group">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-cyan-400 text-white shadow-md">
                <Bot size={18} />
              </div>
              <span>Interview<span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">Copilot</span></span>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 h-10 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-indigo-50 dark:bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border-l-2 border-indigo-500"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900/50"
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </Link>
              );
            })}

            {/* Admin only route */}
            {user.isAdmin && (
              <Link
                href="/dashboard/admin"
                className={`flex items-center gap-3 px-4 h-10 rounded-lg text-sm font-medium transition-all ${
                  pathname === "/dashboard/admin"
                    ? "bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border-l-2 border-rose-500"
                    : "text-slate-600 dark:text-slate-400 hover:text-rose-650 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                }`}
              >
                <Shield size={18} />
                <span>Admin Panel</span>
              </Link>
            )}
          </nav>
        </div>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-900">
          <div className="flex items-center gap-3 px-2 py-3 mb-2">
            <label className="relative cursor-pointer group shrink-0 block w-9 h-9">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
              />
              {user.profilePhoto ? (
                <img
                  src={user.profilePhoto}
                  alt="Profile"
                  className="w-9 h-9 rounded-full object-cover border border-slate-700 group-hover:opacity-75 transition-opacity"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 uppercase font-bold text-sm group-hover:bg-slate-200 dark:group-hover:bg-slate-700 transition-colors">
                  {user.name ? user.name[0] : user.email[0]}
                </div>
              )}
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[9.5px] font-extrabold text-white tracking-wider uppercase">Edit</span>
              </div>
            </label>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{user.name || "User"}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                {user.isPremium ? (
                  <span className="inline-flex px-1.5 py-0.2 rounded bg-amber-500/10 border border-amber-500/20 text-[9px] font-extrabold text-amber-500 tracking-wider uppercase">
                    PRO
                  </span>
                ) : (
                  <span className="inline-flex px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[9px] font-extrabold text-slate-600 dark:text-slate-400 tracking-wider uppercase">
                    FREE
                  </span>
                )}
                {user.isAdmin && (
                  <span className="inline-flex px-1.5 py-0.2 rounded bg-rose-500/10 border border-rose-500/20 text-[9px] font-extrabold text-rose-400 tracking-wider uppercase">
                    ADMIN
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 h-10 rounded-lg text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/10 transition-colors"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 flex items-center justify-between px-6 sticky top-0 z-30 transition-colors duration-200">
          <div className="flex items-center gap-4">
            {/* Mobile Logo / Menu Toggle */}
            <div className="flex items-center gap-2 font-bold text-base text-slate-900 dark:text-white md:hidden">
              <div className="flex items-center justify-center w-7 h-7 rounded bg-gradient-to-tr from-indigo-500 to-cyan-400 text-white">
                <Bot size={15} />
              </div>
              <span>Copilot</span>
            </div>
            <h1 className="text-sm font-bold text-slate-600 dark:text-slate-400 hidden md:block">
              {pathname === "/dashboard" && "Dashboard Overview"}
              {pathname === "/dashboard/profile" && "My Professional Profile"}
              {pathname === "/dashboard/upload" && "Upload CV Resume"}
              {pathname === "/dashboard/setup" && "Mock Practice Setup"}
              {pathname === "/dashboard/humanoid-interview" && "AI Humanoid Interview"}
              {pathname === "/dashboard/billing" && "Billing & Pro Status"}
              {pathname === "/dashboard/resume-upgrade" && "Resume Upgrade Pro"}
              {pathname === "/dashboard/resume-analyzer" && "ATS Resume Optimizer"}
              {pathname === "/dashboard/admin" && "Admin Control Center"}
              {pathname.startsWith("/dashboard/interview/") && "Mock Practice Terminal"}
              {pathname.startsWith("/dashboard/report/") && "Practice Evaluation Report"}
            </h1>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-4 text-xs font-semibold">
            {/* Mobile Navigation Links */}
            <div className="flex items-center gap-3 md:hidden">
              <Link href="/dashboard" className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">Home</Link>
              <Link href="/dashboard/upload" className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">Upload</Link>
              <Link href="/dashboard/setup" className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">Practice</Link>
              <button onClick={logout} className="text-rose-500">Exit</button>
            </div>

            <ThemeToggle />

            <div className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
              <User size={13} className="text-slate-450 dark:text-slate-400" />
              <span className="font-medium">{user.email}</span>
            </div>
          </div>
        </header>

        {/* Dynamic Inner Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
