"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  ShieldAlert,
  Users,
  Star,
  FileText,
  Play,
  TrendingUp,
  AlertCircle,
  ShieldCheck,
  Calendar,
  Search,
  Filter,
  User as UserIcon,
  Lock,
  Unlock,
  Trash2,
  RefreshCw,
  Info,
  Clock,
  ExternalLink,
  ChevronRight,
  X
} from "lucide-react";

interface UserSummary {
  id: string;
  email: string;
  name: string | null;
  profilePhoto: string | null;
  isAdmin: boolean;
  isPremium: boolean;
  subscriptionPlan: string;
  subscriptionStatus: string;
  subscriptionStartDate: string | null;
  subscriptionEndDate: string | null;
  isBlocked: boolean;
  blockReason: string | null;
  deletedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  _count: {
    resumes: number;
    interviews: number;
  };
}

interface ActivityEvent {
  id: string;
  action: string;
  details: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

interface AuditLogEvent {
  id: string;
  action: string;
  adminId: string;
  details: string | null;
  createdAt: string;
}

interface UserDetail {
  id: string;
  email: string;
  name: string | null;
  profilePhoto: string | null;
  isAdmin: boolean;
  isPremium: boolean;
  subscriptionPlan: string;
  subscriptionStatus: string;
  subscriptionStartDate: string | null;
  subscriptionEndDate: string | null;
  isBlocked: boolean;
  blockReason: string | null;
  deletedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  resumes: Array<{ id: string; filename: string; createdAt: string }>;
  interviews: Array<{
    id: string;
    rolePreference: string;
    careerLevel: string;
    status: string;
    overallScore: number | null;
    createdAt: string;
  }>;
  activities: ActivityEvent[];
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  
  // Platform overall stats
  const [stats, setStats] = useState({
    totalUsers: 0,
    premiumUsers: 0,
    totalResumes: 0,
    totalInterviews: 0,
    completedInterviews: 0,
  });

  // User List State
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [errorList, setErrorList] = useState<string | null>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState("ALL");
  const [filterPlan, setFilterPlan] = useState("ALL");
  const [showDeleted, setShowDeleted] = useState(false);

  // Single Selected User Detail State
  const [selectedUser, setSelectedUser] = useState<UserDetail | null>(null);
  const [selectedAuditLogs, setSelectedAuditLogs] = useState<AuditLogEvent[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [activeDetailTab, setActiveDetailTab] = useState<"activity" | "interviews" | "resumes" | "audits">("activity");

  // Edit Modals & Form State
  const [submittingAction, setSubmittingAction] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // 1. Subscription Modal Form
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [subForm, setSubForm] = useState({
    plan: "Free",
    status: "active",
    startDate: "",
    endDate: "",
  });

  // 2. Block Modal Form
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [blockForm, setBlockForm] = useState({
    block: true,
    reason: "",
  });

  // 3. Delete Confirmation Modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteForm, setDeleteForm] = useState({
    action: "delete", // delete or restore
  });

  // Fetch stats and lists
  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/data");
      if (res.ok) {
        const resData = await res.json();
        setStats(resData.stats);
      }
    } catch (err) {
      console.error("Failed to load statistics:", err);
    }
  };

  const fetchUsers = async () => {
    setLoadingList(true);
    setErrorList(null);
    try {
      const params = new URLSearchParams({
        q: searchQuery,
        role: filterRole,
        plan: filterPlan,
        showDeleted: showDeleted.toString(),
      });
      const res = await fetch(`/api/admin/users?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
      } else {
        const errData = await res.json();
        setErrorList(errData.error || "Failed to load candidate directory.");
      }
    } catch (err: any) {
      setErrorList(err.message || "An network error occurred.");
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (user && user.isAdmin) {
      fetchStats();
      fetchUsers();
    }
  }, [user, searchQuery, filterRole, filterPlan, showDeleted]);

  // Fetch detailed user profile on demand
  const handleViewDetails = async (userId: string) => {
    setLoadingDetail(true);
    setErrorDetail(null);
    setSelectedUser(null);
    try {
      const res = await fetch(`/api/admin/users/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedUser(data.user);
        setSelectedAuditLogs(data.auditLogs);
        
        // Pre-fill subscription form parameters
        setSubForm({
          plan: data.user.subscriptionPlan || "Free",
          status: data.user.subscriptionStatus || "active",
          startDate: data.user.subscriptionStartDate
            ? new Date(data.user.subscriptionStartDate).toISOString().split("T")[0]
            : "",
          endDate: data.user.subscriptionEndDate
            ? new Date(data.user.subscriptionEndDate).toISOString().split("T")[0]
            : "",
        });
      } else {
        const errData = await res.json();
        setErrorDetail(errData.error || "Failed to retrieve user timeline.");
      }
    } catch (err: any) {
      setErrorDetail(err.message || "Failed to connect to database.");
    } finally {
      setLoadingDetail(false);
    }
  };

  // Submit Subscription Plan Update
  const handleUpdateSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmittingAction(true);
    setSuccessMessage(null);

    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}/subscription`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subForm),
      });

      if (res.ok) {
        setSuccessMessage("Subscription parameters upgraded successfully.");
        setIsSubModalOpen(false);
        await handleViewDetails(selectedUser.id);
        fetchUsers();
        fetchStats();
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to update subscription");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setSubmittingAction(false);
    }
  };

  // Submit Block/Unblock action
  const handleToggleBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmittingAction(true);
    setSuccessMessage(null);

    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}/block`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(blockForm),
      });

      if (res.ok) {
        setSuccessMessage(`User successfully ${blockForm.block ? "blocked" : "unblocked"}.`);
        setIsBlockModalOpen(false);
        await handleViewDetails(selectedUser.id);
        fetchUsers();
      } else {
        const errData = await res.json();
        alert(errData.error || "Block action failed");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setSubmittingAction(false);
    }
  };

  // Submit Soft Delete or Restore action
  const handleDeleteRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmittingAction(true);
    setSuccessMessage(null);

    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: deleteForm.action }),
      });

      if (res.ok) {
        setSuccessMessage(`User account status marked as ${deleteForm.action === "delete" ? "soft-deleted" : "active"} successfully.`);
        setIsDeleteModalOpen(false);
        await handleViewDetails(selectedUser.id);
        fetchUsers();
        fetchStats();
      } else {
        const errData = await res.json();
        alert(errData.error || "Soft delete action failed");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setSubmittingAction(false);
    }
  };

  // Auth guard
  if (!user || !user.isAdmin) {
    return (
      <div className="max-w-xl mx-auto py-12 animate-fadeIn text-xs">
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-10 text-center space-y-6 shadow-sm">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 text-rose-600 dark:text-rose-500 mb-2">
            <ShieldAlert size={26} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">403 Forbidden Access</h3>
            <p className="text-slate-600 dark:text-slate-400 text-xs max-w-sm mx-auto leading-relaxed font-medium">
              Administrative credentials are required to view the user management dashboard.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 h-10 rounded-xl bg-white hover:bg-slate-50 border border-slate-250 text-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-300 font-bold text-xs transition-colors shadow-sm"
            >
              Return to User Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn text-xs text-slate-800 dark:text-slate-300">
      {/* Welcome & Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-200 dark:border-slate-900 pb-5 gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            Platform User Control <ShieldCheck size={24} className="text-rose-600 dark:text-rose-500" />
          </h2>
          <p className="text-slate-550 dark:text-slate-400 text-xs mt-1">
            Manage global candidate records, modify subscription tiers, restrict account access, and audit usage.
          </p>
        </div>
        <button
          onClick={() => {
            fetchStats();
            fetchUsers();
          }}
          className="flex items-center gap-1.5 px-3 h-8 rounded-lg bg-white hover:bg-slate-50 border border-slate-250 text-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-300 font-bold transition-all cursor-pointer"
        >
          <RefreshCw size={12} /> Sync Databases
        </button>
      </div>

      {/* Admin stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 shadow-sm">
          <span className="text-[9px] font-extrabold text-slate-500 dark:text-slate-450 uppercase tracking-widest block">
            System Accounts
          </span>
          <p className="text-xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-1.5">
            <Users size={14} className="text-slate-400 dark:text-slate-500" /> {stats.totalUsers}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 shadow-sm">
          <span className="text-[9px] font-extrabold text-slate-500 dark:text-slate-455 uppercase tracking-widest block">
            Premium Subscribers
          </span>
          <p className="text-xl font-black text-amber-600 dark:text-amber-500 mt-1 flex items-center gap-1.5">
            <Star size={14} className="fill-amber-500 text-amber-500" /> {stats.premiumUsers}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 shadow-sm">
          <span className="text-[9px] font-extrabold text-slate-500 dark:text-slate-455 uppercase tracking-widest block">
            CV Upload Logs
          </span>
          <p className="text-xl font-black text-indigo-650 dark:text-indigo-400 mt-1 flex items-center gap-1.5">
            <FileText size={14} className="text-indigo-600 dark:text-indigo-400" /> {stats.totalResumes}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 shadow-sm">
          <span className="text-[9px] font-extrabold text-slate-500 dark:text-slate-455 uppercase tracking-widest block">
            Practices Initiated
          </span>
          <p className="text-xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-1.5">
            <Play size={14} className="text-slate-500 dark:text-slate-400" /> {stats.totalInterviews}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 shadow-sm">
          <span className="text-[9px] font-extrabold text-slate-500 dark:text-slate-455 uppercase tracking-widest block">
            Graded Practices
          </span>
          <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1.5">
            <TrendingUp size={14} className="text-emerald-600 dark:text-emerald-400" /> {stats.completedInterviews}
          </p>
        </div>
      </div>

      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-250 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-bold flex items-center justify-between">
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-600 dark:text-emerald-400 hover:opacity-80">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Hand Search & Table Grid */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:w-72 shrink-0">
              <Search className="absolute left-3 top-2.5 text-slate-500" size={14} />
              <input
                type="text"
                placeholder="Search candidates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 text-xs"
              />
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap gap-2.5 w-full md:w-auto items-center">
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-medium cursor-pointer text-xs"
              >
                <option value="ALL">All Roles</option>
                <option value="ADMIN">Admins Only</option>
                <option value="USER">Standard Users</option>
              </select>

              <select
                value={filterPlan}
                onChange={(e) => setFilterPlan(e.target.value)}
                className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-medium cursor-pointer text-xs"
              >
                <option value="ALL">All Plans</option>
                <option value="Free">Free Tier</option>
                <option value="Basic">Basic Plan</option>
                <option value="Pro">Pro Plan</option>
                <option value="Enterprise">Enterprise</option>
              </select>

              <label className="flex items-center gap-2 px-3 h-9 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={showDeleted}
                  onChange={(e) => setShowDeleted(e.target.checked)}
                  className="rounded text-indigo-650 focus:ring-0 focus:ring-offset-0 bg-white border-slate-300 dark:bg-slate-950 dark:border-slate-800"
                />
                <span>Show Deleted</span>
              </label>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl overflow-hidden min-h-[300px] shadow-sm">
            {loadingList ? (
              <div className="flex flex-col items-center justify-center py-24 text-slate-550 dark:text-slate-500">
                <div className="w-6 h-6 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-2.5" />
                <span>Reading candidates database directory...</span>
              </div>
            ) : errorList ? (
              <div className="flex flex-col items-center justify-center py-20 text-center text-rose-600 dark:text-rose-400 p-6 space-y-2 font-semibold">
                <AlertCircle size={22} />
                <p>{errorList}</p>
              </div>
            ) : users.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center text-slate-500 dark:text-slate-450 p-6 space-y-1.5">
                <Users size={22} className="text-slate-400 dark:text-slate-650" />
                <p className="font-bold">No candidates found</p>
                <p className="text-[10px] text-slate-550">Try adjusting your filters or search terms.</p>
              </div>
            ) : (
              <div className="overflow-x-auto text-left">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-955 bg-slate-50 dark:bg-slate-955/40 text-slate-700 dark:text-slate-400 font-bold uppercase tracking-wider h-10 text-[10px]">
                      <th className="px-4">Candidate</th>
                      <th className="px-4">Plan & Status</th>
                      <th className="px-4">Recent Session</th>
                      <th className="px-4 text-center">Status</th>
                      <th className="px-4 text-right">Activity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-900/60 text-slate-800 dark:text-slate-300">
                    {users.map((u) => (
                      <tr
                        key={u.id}
                        onClick={() => handleViewDetails(u.id)}
                        className={`hover:bg-slate-50 dark:hover:bg-indigo-900/10 cursor-pointer h-12 transition-colors ${
                          selectedUser?.id === u.id ? "bg-indigo-50 dark:bg-indigo-600/10" : ""
                        }`}
                      >
                        <td className="px-4 py-2">
                          <div className="flex items-center gap-2.5">
                            {u.profilePhoto ? (
                              <img src={u.profilePhoto} alt="" className="w-7 h-7 rounded-full object-cover border border-slate-250 dark:border-slate-800" />
                            ) : (
                              <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 font-bold uppercase text-[10px]">
                                {u.name ? u.name[0] : u.email[0]}
                              </div>
                            )}
                            <div className="overflow-hidden max-w-[150px]">
                              <p className="font-bold text-slate-900 dark:text-white truncate leading-tight">{u.name || "User"}</p>
                              <p className="text-[10px] text-slate-500 truncate leading-tight mt-0.5">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1">
                              <span className={`inline-flex px-1.5 py-0.2 rounded text-[9px] font-extrabold tracking-wider uppercase ${
                                u.subscriptionPlan === "Enterprise"
                                  ? "bg-purple-50 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/20 text-purple-700 dark:text-purple-400"
                                  : u.subscriptionPlan === "Pro"
                                  ? "bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-500"
                                  : u.subscriptionPlan === "Basic"
                                  ? "bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-blue-700 dark:text-blue-400"
                                  : "bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-900 text-slate-600 dark:text-slate-400"
                              }`}>
                                {u.subscriptionPlan}
                              </span>
                              <span className={`inline-flex px-1.5 py-0.2 rounded text-[8px] font-bold tracking-wider uppercase ${
                                u.subscriptionStatus === "active"
                                  ? "bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                                  : u.subscriptionStatus === "trial"
                                  ? "bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-indigo-700 dark:text-indigo-400"
                                  : "bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400"
                              }`}>
                                {u.subscriptionStatus}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-2 text-slate-650 dark:text-slate-400">
                          {u.lastLoginAt ? (
                            <span className="flex items-center gap-1.5">
                              <Clock size={10} className="text-slate-400 dark:text-slate-500" />
                              {new Date(u.lastLoginAt).toLocaleDateString()}
                            </span>
                          ) : (
                            <span className="text-slate-500 dark:text-slate-600">Never active</span>
                          )}
                        </td>
                        <td className="px-4 py-2 text-center">
                          {u.deletedAt ? (
                            <span className="inline-flex px-1.5 py-0.2 rounded bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-[9px] font-black text-rose-700 dark:text-rose-400 uppercase tracking-widest">
                              Deleted
                            </span>
                          ) : u.isBlocked ? (
                            <span className="inline-flex px-1.5 py-0.2 rounded bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-[9px] font-black text-amber-700 dark:text-amber-500 uppercase tracking-widest">
                              Blocked
                            </span>
                          ) : (
                            <span className="inline-flex px-1.5 py-0.2 rounded bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-250 dark:border-emerald-500/20 text-[9px] font-black text-emerald-700 dark:text-emerald-400 tracking-widest">
                              Active
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2 text-right font-bold text-slate-600 dark:text-slate-300">
                          {u._count.resumes} Res / {u._count.interviews} Ints
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Hand Profile Timeline & Admin Controls */}
        <div className="lg:col-span-1 space-y-6 text-left">
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Timeline & Controls</h3>
          
          {!selectedUser ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900/20 border border-slate-200 dark:border-slate-900 text-center text-slate-500 dark:text-slate-550 space-y-3 py-16 flex flex-col items-center shadow-sm">
              <div className="w-11 h-11 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
                <Info size={18} />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-slate-700 dark:text-slate-400">Select a candidate</p>
                <p className="text-[10px] text-slate-500 max-w-[200px] mx-auto leading-relaxed">
                  Click on any row in the candidate register table to load full details, subscription settings, access restrictions, and audit loops.
                </p>
              </div>
            </div>
          ) : loadingDetail ? (
            <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl min-h-[300px] shadow-sm">
              <div className="w-6 h-6 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-2" />
              <span className="text-slate-500">Connecting database channels...</span>
            </div>
          ) : errorDetail ? (
            <div className="p-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 rounded-2xl text-center space-y-2 font-semibold">
              <AlertCircle size={18} className="mx-auto" />
              <p>{errorDetail}</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 space-y-5 animate-fadeIn shadow-sm">
              {/* Profile Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-950">
                <div className="flex items-center gap-3">
                  {selectedUser.profilePhoto ? (
                    <img src={selectedUser.profilePhoto} alt="" className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-800" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 font-black uppercase text-sm">
                      {selectedUser.name ? selectedUser.name[0] : selectedUser.email[0]}
                    </div>
                  )}
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{selectedUser.name || "Candidate"}</h4>
                    <p className="text-[10px] text-slate-500">{selectedUser.email}</p>
                  </div>
                </div>
                {selectedUser.isAdmin && (
                  <span className="inline-flex px-1.5 py-0.2 rounded bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-[9px] font-extrabold text-rose-700 dark:text-rose-400 tracking-wider uppercase">
                    ADMIN
                  </span>
                )}
              </div>

              {/* Administrative Quick Actions */}
              <div className="space-y-2">
                <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1">
                  Access & Upgrade Controls
                </span>
                
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setIsSubModalOpen(true)}
                    className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-slate-50 border border-slate-250 dark:bg-slate-950 dark:border-slate-900 hover:bg-slate-100 dark:hover:bg-slate-900/50 hover:border-slate-350 dark:hover:border-slate-800 text-slate-700 dark:text-slate-300 font-bold transition-all cursor-pointer"
                  >
                    <Star size={14} className="text-amber-500 fill-amber-500/10" />
                    <span>Plan edit</span>
                  </button>

                  <button
                    onClick={() => {
                      setBlockForm({ block: !selectedUser.isBlocked, reason: selectedUser.blockReason || "" });
                      setIsBlockModalOpen(true);
                    }}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-slate-50 border border-slate-250 dark:bg-slate-950 dark:border-slate-900 hover:bg-slate-100 dark:hover:bg-slate-900/50 hover:border-slate-350 dark:hover:border-slate-800 font-bold transition-all cursor-pointer ${
                      selectedUser.isBlocked ? "text-amber-600 dark:text-amber-500" : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {selectedUser.isBlocked ? <Unlock size={14} /> : <Lock size={14} />}
                    <span>{selectedUser.isBlocked ? "Unlock" : "Block"}</span>
                  </button>

                  <button
                    onClick={() => {
                      setDeleteForm({ action: selectedUser.deletedAt ? "restore" : "delete" });
                      setIsDeleteModalOpen(true);
                    }}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-slate-50 border border-slate-250 dark:bg-slate-955 dark:border-slate-900 hover:bg-slate-100 dark:hover:bg-slate-900/50 hover:border-slate-350 dark:hover:border-slate-800 font-bold transition-all cursor-pointer ${
                      selectedUser.deletedAt ? "text-emerald-700 dark:text-emerald-450 hover:text-emerald-500" : "text-rose-700 dark:text-rose-400 hover:text-rose-500"
                    }`}
                  >
                    <Trash2 size={14} />
                    <span>{selectedUser.deletedAt ? "Restore" : "Delete"}</span>
                  </button>
                </div>
              </div>

              {/* General details summary */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-900 space-y-2.5">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-slate-500 font-bold">Billing Status:</span>
                  <span className="text-slate-700 dark:text-slate-300 font-semibold capitalize">
                    {selectedUser.subscriptionPlan} • {selectedUser.subscriptionStatus}
                  </span>
                </div>
                {selectedUser.subscriptionStartDate && (
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-500 font-bold">Billing Term:</span>
                    <span className="text-slate-755 dark:text-slate-300 font-medium">
                      {new Date(selectedUser.subscriptionStartDate).toLocaleDateString()} -{" "}
                      {selectedUser.subscriptionEndDate
                        ? new Date(selectedUser.subscriptionEndDate).toLocaleDateString()
                        : "Ongoing"}
                    </span>
                  </div>
                )}
                {selectedUser.isBlocked && (
                  <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-[10px] text-rose-700 dark:text-rose-300 space-y-1">
                    <span className="font-extrabold block">🚫 Lock Reason:</span>
                    <p className="leading-relaxed">{selectedUser.blockReason || "No explanation recorded."}</p>
                  </div>
                )}
                {selectedUser.deletedAt && (
                  <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-[10px] text-rose-700 dark:text-rose-300 font-bold">
                    ⚠️ Account is soft-deleted as of: {new Date(selectedUser.deletedAt).toLocaleString()}
                  </div>
                )}
              </div>

              {/* Tab selector */}
              <div className="border-b border-slate-100 dark:border-slate-950 flex gap-1">
                <button
                  onClick={() => setActiveDetailTab("activity")}
                  className={`px-3 pb-2 text-[10px] font-bold border-b-2 transition-all cursor-pointer ${
                    activeDetailTab === "activity"
                      ? "border-indigo-650 dark:border-indigo-500 text-indigo-700 dark:text-indigo-400"
                      : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-300"
                  }`}
                >
                  Activity
                </button>
                <button
                  onClick={() => setActiveDetailTab("interviews")}
                  className={`px-3 pb-2 text-[10px] font-bold border-b-2 transition-all cursor-pointer ${
                    activeDetailTab === "interviews"
                      ? "border-indigo-655 dark:border-indigo-500 text-indigo-700 dark:text-indigo-400"
                      : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-300"
                  }`}
                >
                  Interviews ({selectedUser.interviews.length})
                </button>
                <button
                  onClick={() => setActiveDetailTab("resumes")}
                  className={`px-3 pb-2 text-[10px] font-bold border-b-2 transition-all cursor-pointer ${
                    activeDetailTab === "resumes"
                      ? "border-indigo-655 dark:border-indigo-500 text-indigo-700 dark:text-indigo-400"
                      : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-300"
                  }`}
                >
                  Resumes ({selectedUser.resumes.length})
                </button>
                <button
                  onClick={() => setActiveDetailTab("audits")}
                  className={`px-3 pb-2 text-[10px] font-bold border-b-2 transition-all cursor-pointer ${
                    activeDetailTab === "audits"
                      ? "border-indigo-655 dark:border-indigo-500 text-indigo-700 dark:text-indigo-400"
                      : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-300"
                  }`}
                >
                  Audits
                </button>
              </div>

              {/* Tab content area */}
              <div className="min-h-[220px] max-h-[350px] overflow-y-auto pr-1 space-y-3">
                {/* 1. Activity timeline tab */}
                {activeDetailTab === "activity" && (
                  selectedUser.activities.length === 0 ? (
                    <div className="py-8 text-center text-slate-550 dark:text-slate-600 text-[10px]">No activity history captured yet.</div>
                  ) : (
                    <div className="relative border-l border-slate-200 dark:border-slate-900 pl-4 space-y-4 ml-2.5 py-1">
                      {selectedUser.activities.map((act) => (
                        <div key={act.id} className="relative space-y-1">
                          <span className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-500 border bg-white dark:border-slate-950" />
                          <div className="flex justify-between items-start gap-3">
                            <span className="font-bold text-slate-900 dark:text-white capitalize text-[11px]">
                              {act.action.toLowerCase().replace("_", " ")}
                            </span>
                            <span className="text-[9px] text-slate-500 dark:text-slate-600">
                              {new Date(act.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {act.details && (
                            <p className="text-[10px] text-slate-650 dark:text-slate-500 leading-relaxed font-medium">{act.details}</p>
                          )}
                          {(act.ipAddress || act.userAgent) && (
                            <div className="text-[8.5px] text-slate-500 dark:text-slate-600 flex flex-wrap gap-2 pt-0.5 leading-tight">
                              {act.ipAddress && <span>IP: {act.ipAddress}</span>}
                              {act.userAgent && <span className="truncate max-w-[180px]" title={act.userAgent}>UA: {act.userAgent.substring(0, 30)}...</span>}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )
                )}

                {/* 2. Interviews tab */}
                {activeDetailTab === "interviews" && (
                  selectedUser.interviews.length === 0 ? (
                    <div className="py-8 text-center text-slate-550 dark:text-slate-600 text-[10px]">No interview practices launched.</div>
                  ) : (
                    <div className="space-y-2.5">
                      {selectedUser.interviews.map((int) => (
                        <div key={int.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-900/60 flex items-center justify-between gap-3 shadow-inner">
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white leading-tight">{int.rolePreference}</p>
                            <p className="text-[9px] text-slate-550 dark:text-slate-500 mt-0.5">
                              {int.careerLevel} • {new Date(int.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            {int.status === "COMPLETED" ? (
                              <span className="inline-flex px-1.5 py-0.2 rounded bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 text-[9px] font-black text-emerald-700 dark:text-emerald-400">
                                {int.overallScore !== null ? `${int.overallScore}/10` : "N/A"}
                              </span>
                            ) : (
                              <span className="inline-flex px-1.5 py-0.2 rounded bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 text-[9px] font-black text-amber-700 dark:text-amber-400 animate-pulse">
                                ACTIVE
                              </span>
                            )}
                            {int.status === "COMPLETED" && (
                              <Link
                                href={`/dashboard/report/${int.id}`}
                                className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                                target="_blank"
                              >
                                <ExternalLink size={12} />
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}

                {/* 3. Resumes tab */}
                {activeDetailTab === "resumes" && (
                  selectedUser.resumes.length === 0 ? (
                    <div className="py-8 text-center text-slate-550 dark:text-slate-600 text-[10px]">No resumes parsed yet.</div>
                  ) : (
                    <div className="space-y-2.5">
                      {selectedUser.resumes.map((res) => (
                        <div key={res.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-900/60 flex items-center justify-between gap-3 shadow-inner">
                          <div className="overflow-hidden">
                            <p className="font-bold text-slate-900 dark:text-white truncate leading-tight">{res.filename}</p>
                            <p className="text-[9px] text-slate-500 mt-0.5">
                              Uploaded: {new Date(res.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}

                {/* 4. Audits tab */}
                {activeDetailTab === "audits" && (
                  selectedAuditLogs.length === 0 ? (
                    <div className="py-8 text-center text-slate-550 dark:text-slate-600 text-[10px]">No admin audit logs targeting this user.</div>
                  ) : (
                    <div className="relative border-l border-slate-200 dark:border-slate-900 pl-4 space-y-4 ml-2.5 py-1">
                      {selectedAuditLogs.map((log) => {
                        let detailsObj = null;
                        try {
                          detailsObj = log.details ? JSON.parse(log.details) : null;
                        } catch {}
                        return (
                          <div key={log.id} className="relative space-y-1">
                            <span className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-rose-600 dark:bg-rose-500 border bg-white dark:border-slate-950" />
                            <div className="flex justify-between items-start gap-3">
                              <span className="font-bold text-rose-700 dark:text-rose-400 text-[10px] uppercase tracking-wider">
                                {log.action}
                              </span>
                              <span className="text-[9px] text-slate-500">
                                {new Date(log.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            {detailsObj ? (
                              <div className="text-[10px] text-slate-600 dark:text-slate-500 leading-normal font-medium space-y-0.5">
                                <p>Admin: <span className="text-slate-900 dark:text-slate-400 font-bold">{detailsObj.adminEmail}</span></p>
                                {detailsObj.reason && <p>Reason: <span className="text-slate-700 dark:text-slate-400 italic">"{detailsObj.reason}"</span></p>}
                                {detailsObj.old && (
                                  <p>Upgrade: <span className="text-slate-455 line-through">{detailsObj.old.plan}</span> → <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">{detailsObj.new.plan}</span></p>
                                )}
                              </div>
                            ) : (
                              log.details && <p className="text-[10px] text-slate-600 dark:text-slate-500 leading-relaxed font-medium">{log.details}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODALS SECTION */}

      {/* 1. Subscription Configuration Modal */}
      {isSubModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-900 rounded-2xl w-full max-w-sm overflow-hidden animate-fadeIn p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-900">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <Star size={15} className="text-amber-500 fill-amber-500" /> Subscription Settings
              </h3>
              <button onClick={() => setIsSubModalOpen(false)} className="text-slate-450 hover:text-slate-900 dark:hover:text-white cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleUpdateSubscription} className="space-y-4">
              <div className="space-y-1 text-left">
                <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block">
                  Select Subscription Plan
                </label>
                <select
                  value={subForm.plan}
                  onChange={(e) => setSubForm({ ...subForm, plan: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs focus:outline-none"
                >
                  <option value="Free">Free Plan (No cost practice)</option>
                  <option value="Basic">Basic Plan (Standard limits)</option>
                  <option value="Pro">Pro Plan (Full ATS suggestions)</option>
                  <option value="Enterprise">Enterprise Plan (Corporate loops)</option>
                </select>
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block">
                  Select Billing Status
                </label>
                <select
                  value={subForm.status}
                  onChange={(e) => setSubForm({ ...subForm, status: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs focus:outline-none"
                >
                  <option value="active">Active (Standard privileges)</option>
                  <option value="trial">Sandbox Trial Period</option>
                  <option value="expired">Expired Account Tiers</option>
                  <option value="cancelled">Cancelled Plan Configurations</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3.5 text-left">
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block">
                    Term Start Date
                  </label>
                  <input
                    type="date"
                    value={subForm.startDate}
                    onChange={(e) => setSubForm({ ...subForm, startDate: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block">
                    Term End Date
                  </label>
                  <input
                    type="date"
                    value={subForm.endDate}
                    onChange={(e) => setSubForm({ ...subForm, endDate: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs"
                  />
                </div>
              </div>

              <div className="flex gap-3.5 pt-3">
                <button
                  type="button"
                  onClick={() => setIsSubModalOpen(false)}
                  className="flex-1 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAction}
                  className="flex-1 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all disabled:opacity-50 cursor-pointer"
                >
                  {submittingAction ? "Saving..." : "Save plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Block/Unblock Configuration Modal */}
      {isBlockModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-900 rounded-2xl w-full max-w-sm overflow-hidden animate-fadeIn p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-900">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                {blockForm.block ? <Lock size={15} className="text-amber-500" /> : <Unlock size={15} className="text-emerald-500" />}
                <span>{blockForm.block ? "Restrict Account Access" : "Unlock Account Access"}</span>
              </h3>
              <button onClick={() => setIsBlockModalOpen(false)} className="text-slate-450 hover:text-slate-900 dark:hover:text-white cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleToggleBlock} className="space-y-4">
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 text-rose-700 dark:text-rose-300 leading-normal text-[11px] text-left">
                {blockForm.block ? (
                  <span>
                    You are restricting access for candidate: <strong className="text-slate-900 dark:text-white">{selectedUser.email}</strong>. Once restricted, they will be disconnected instantly and cannot access technical terminals or resumes.
                  </span>
                ) : (
                  <span>
                    You are restoring full access privileges for candidate: <strong className="text-slate-900 dark:text-white">{selectedUser.email}</strong>.
                  </span>
                )}
              </div>

              {blockForm.block && (
                <div className="space-y-1 text-left">
                  <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block">
                    Record Block Reason (Optional)
                  </label>
                  <textarea
                    placeholder="Provide details on lock reason..."
                    value={blockForm.reason}
                    onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })}
                    className="w-full p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-slate-850 dark:text-slate-200 h-24 focus:outline-none focus:border-indigo-500 resize-none text-xs"
                  />
                </div>
              )}

              <div className="flex gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBlockModalOpen(false)}
                  className="flex-1 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAction}
                  className={`flex-1 h-10 rounded-xl text-white font-bold transition-all disabled:opacity-50 cursor-pointer ${
                    blockForm.block ? "bg-amber-600 hover:bg-amber-500" : "bg-emerald-600 hover:bg-emerald-500"
                  }`}
                >
                  {submittingAction ? "Processing..." : blockForm.block ? "Block access" : "Unblock access"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Delete Confirmation Modal */}
      {isDeleteModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-900 rounded-2xl w-full max-w-sm overflow-hidden animate-fadeIn p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-900">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <Trash2 size={15} className={deleteForm.action === "delete" ? "text-rose-600" : "text-emerald-500"} />
                <span>{deleteForm.action === "delete" ? "Soft Delete User Account" : "Restore Soft-Deleted Account"}</span>
              </h3>
              <button onClick={() => setIsDeleteModalOpen(false)} className="text-slate-450 hover:text-slate-900 dark:hover:text-white cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleDeleteRestore} className="space-y-4">
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 text-rose-700 dark:text-rose-300 leading-normal text-[11px] text-left">
                {deleteForm.action === "delete" ? (
                  <span>
                    Warning: You are soft-deleting <strong className="text-slate-900 dark:text-white">{selectedUser.email}</strong>. They will no longer be allowed to authenticate. Their database history is preserved but excluded from active admin catalogs unless filter toggle is checked.
                  </span>
                ) : (
                  <span>
                    You are restoring the soft-deleted candidate <strong className="text-slate-900 dark:text-white">{selectedUser.email}</strong>. They will be restored as an active platform member and can resume mock practice terminals.
                  </span>
                )}
              </div>

              <div className="flex gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="flex-1 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 dark:bg-slate-900 dark:hover:bg-slate-855 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAction}
                  className={`flex-1 h-10 rounded-xl text-white font-bold transition-all disabled:opacity-50 cursor-pointer ${
                    deleteForm.action === "delete" ? "bg-rose-600 hover:bg-rose-500" : "bg-emerald-600 hover:bg-emerald-500"
                  }`}
                >
                  {submittingAction ? "Processing..." : deleteForm.action === "delete" ? "Delete account" : "Restore account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
