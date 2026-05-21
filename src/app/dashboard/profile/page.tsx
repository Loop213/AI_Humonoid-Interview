"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  User,
  Briefcase,
  GraduationCap,
  Code,
  Award,
  Target,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Sparkles,
  CheckCircle,
  FileText,
  AlertCircle,
  Link2,
  Mail,
  Phone,
  MapPin
} from "lucide-react";

interface CompletionScore {
  score: number;
  missing: string[];
  suggestions: string[];
}

export default function UserProfilePage() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [completion, setCompletion] = useState<CompletionScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Editing state toggles per section
  const [editSection, setEditSection] = useState<string | null>(null);

  // Form states matching schema
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");

  const [targetJobTitle, setTargetJobTitle] = useState("");
  const [currentJobTitle, setCurrentJobTitle] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Mid");
  const [yearsOfExperience, setYearsOfExperience] = useState<number | "">("");
  const [industry, setIndustry] = useState("");
  const [preferredJobType, setPreferredJobType] = useState("full-time");
  const [preferredLocations, setPreferredLocations] = useState("");
  const [expectedSalary, setExpectedSalary] = useState("");

  // Skills input arrays
  const [techSkillInput, setTechSkillInput] = useState("");
  const [techSkills, setTechSkills] = useState<string[]>([]);

  const [softSkillInput, setSoftSkillInput] = useState("");
  const [softSkills, setSoftSkills] = useState<string[]>([]);

  const [toolInput, setToolInput] = useState("");
  const [tools, setTools] = useState<string[]>([]);

  const [certInput, setCertInput] = useState("");
  const [certs, setCerts] = useState<string[]>([]);

  const [langInput, setLangInput] = useState("");
  const [languages, setLanguages] = useState<string[]>([]);

  // Education list state
  const [eduDegree, setEduDegree] = useState("");
  const [eduInst, setEduInst] = useState("");
  const [eduYear, setEduYear] = useState("");
  const [eduCgpa, setEduCgpa] = useState("");
  const [educationList, setEducationList] = useState<any[]>([]);

  // Experience list state
  const [expCompany, setExpCompany] = useState("");
  const [expTitle, setExpTitle] = useState("");
  const [expStart, setExpStart] = useState("");
  const [expEnd, setExpEnd] = useState("");
  const [expCurrent, setExpCurrent] = useState(false);
  const [expResp, setExpResp] = useState("");
  const [expAchievements, setExpAchievements] = useState("");
  const [experienceList, setExperienceList] = useState<any[]>([]);

  // Projects list state
  const [projName, setProjName] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [projStack, setProjStack] = useState("");
  const [projLink, setProjLink] = useState("");
  const [projAchievements, setProjAchievements] = useState("");
  const [projectsList, setProjectsList] = useState<any[]>([]);

  // Goals lists state
  const [targetCompanyInput, setTargetCompanyInput] = useState("");
  const [targetCompanies, setTargetCompanies] = useState<string[]>([]);

  const [targetRoleInput, setTargetRoleInput] = useState("");
  const [targetRoles, setTargetRoles] = useState<string[]>([]);

  const [shortTermGoal, setShortTermGoal] = useState("");
  const [longTermGoal, setLongTermGoal] = useState("");

  const [prepAreaInput, setPrepAreaInput] = useState("");
  const [prepFocusAreas, setPrepFocusAreas] = useState<string[]>([]);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/user/profile");
      const data = await res.json();
      if (res.ok && data.success) {
        const prof = data.profile;
        setProfile(prof);
        setCompletion(data.completion);

        // Populate state inputs
        setFullName(prof.fullName || "");
        setEmail(prof.email || "");
        setPhone(prof.phone || "");
        setLocation(prof.location || "");
        setLinkedinUrl(prof.linkedinUrl || "");
        setGithubUrl(prof.githubUrl || "");

        setTargetJobTitle(prof.targetJobTitle || "");
        setCurrentJobTitle(prof.currentJobTitle || "");
        setExperienceLevel(prof.experienceLevel || "Mid");
        setYearsOfExperience(prof.yearsOfExperience !== null ? prof.yearsOfExperience : "");
        setIndustry(prof.industry || "");
        setPreferredJobType(prof.preferredJobType || "full-time");
        setPreferredLocations(prof.preferredLocations || "");
        setExpectedSalary(prof.expectedSalary || "");

        setTechSkills(parseJSONSafe(prof.technicalSkills));
        setSoftSkills(parseJSONSafe(prof.softSkills));
        setTools(parseJSONSafe(prof.toolsTechnologies));
        setCerts(parseJSONSafe(prof.certifications));
        setLanguages(parseJSONSafe(prof.languages));

        setEducationList(parseJSONSafe(prof.education));
        setExperienceList(parseJSONSafe(prof.workExperience));
        setProjectsList(parseJSONSafe(prof.projects));

        setTargetCompanies(parseJSONSafe(prof.targetCompanies));
        setTargetRoles(parseJSONSafe(prof.targetRoles));
        setShortTermGoal(prof.shortTermGoal || "");
        setLongTermGoal(prof.longTermGoal || "");
        setPrepFocusAreas(parseJSONSafe(prof.prepFocusAreas));
      } else {
        setError(data.error || "Failed to load profile");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch profile details");
    } finally {
      setLoading(false);
    }
  };

  const parseJSONSafe = (val: string | null) => {
    if (!val) return [];
    try {
      return JSON.parse(val);
    } catch (e) {
      return [];
    }
  };

  const saveProfileSection = async (sectionKey: string | null = null) => {
    setSaving(true);
    setError(null);
    setSuccessMsg(null);

    const payload = {
      fullName,
      email,
      phone,
      location,
      linkedinUrl,
      githubUrl,

      targetJobTitle,
      currentJobTitle,
      experienceLevel,
      yearsOfExperience: yearsOfExperience === "" ? null : yearsOfExperience,
      industry,
      preferredJobType,
      preferredLocations,
      expectedSalary,

      technicalSkills: techSkills,
      softSkills,
      toolsTechnologies: tools,
      certifications: certs,
      languages,

      education: educationList,
      workExperience: experienceList,
      projects: projectsList,

      targetCompanies,
      targetRoles,
      shortTermGoal,
      longTermGoal,
      prepFocusAreas
    };

    try {
      const res = await fetch("/api/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setProfile(data.profile);
        setCompletion(data.completion);
        setSuccessMsg("Profile updated successfully!");
        setEditSection(null);
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setError(data.error || "Failed to save profile details");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to submit profile updates");
    } finally {
      setSaving(false);
    }
  };

  const removePhoto = async () => {
    if (!confirm("Are you sure you want to delete your profile photo?")) return;
    try {
      const res = await fetch("/api/user/profile-photo", {
        method: "DELETE"
      });
      if (res.ok) {
        await refreshUser();
        setSuccessMsg("Profile photo deleted successfully");
        setTimeout(() => setSuccessMsg(null), 2000);
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to delete photo");
      }
    } catch (err) {
      console.error(err);
      alert("Error occurred deleting profile photo");
    }
  };

  const addArrayItem = (input: string, setInput: React.Dispatch<React.SetStateAction<string>>, list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>) => {
    if (input.trim() === "") return;
    if (!list.includes(input.trim())) {
      setList([...list, input.trim()]);
    }
    setInput("");
  };

  const removeArrayItem = (item: string, list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>) => {
    setList(list.filter(i => i !== item));
  };

  const addEduItem = () => {
    if (!eduDegree.trim() || !eduInst.trim()) return;
    const newItem = { degree: eduDegree, institution: eduInst, graduationYear: eduYear, cgpa: eduCgpa };
    setEducationList([...educationList, newItem]);
    setEduDegree("");
    setEduInst("");
    setEduYear("");
    setEduCgpa("");
  };

  const addExpItem = () => {
    if (!expCompany.trim() || !expTitle.trim()) return;
    const newItem = {
      company: expCompany,
      title: expTitle,
      startDate: expStart,
      endDate: expCurrent ? "Present" : expEnd,
      isCurrent: expCurrent,
      responsibilities: expResp,
      achievements: expAchievements
    };
    setExperienceList([...experienceList, newItem]);
    setExpCompany("");
    setExpTitle("");
    setExpStart("");
    setExpEnd("");
    setExpCurrent(false);
    setExpResp("");
    setExpAchievements("");
  };

  const addProjItem = () => {
    if (!projName.trim() || !projDesc.trim()) return;
    const newItem = {
      name: projName,
      description: projDesc,
      techStack: projStack,
      link: projLink,
      achievements: projAchievements
    };
    setProjectsList([...projectsList, newItem]);
    setProjName("");
    setProjDesc("");
    setProjStack("");
    setProjLink("");
    setProjAchievements("");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-slate-650 dark:text-slate-400 font-medium">Fetching professional profile...</p>
      </div>
    );
  }

  const completionColor = completion
    ? completion.score < 40
      ? "bg-rose-550 dark:bg-rose-600 text-white"
      : completion.score < 70
      ? "bg-amber-500 text-slate-900"
      : "bg-emerald-600 text-white"
    : "bg-slate-600 text-white";

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Dynamic Success/Error Banners */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-3">
          <AlertCircle size={20} className="shrink-0" />
          <p className="text-sm font-semibold">{error}</p>
        </div>
      )}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-250 text-emerald-700 flex items-center gap-3">
          <CheckCircle size={20} className="shrink-0" />
          <p className="text-sm font-semibold">{successMsg}</p>
        </div>
      )}

      {/* AI Personalization Notification */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-cyan-500/10 border border-indigo-200/50 dark:border-indigo-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-650 dark:text-indigo-400 shrink-0">
            <Sparkles size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              AI Context Sync Active
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
              OpenAI is synchronizing interview questions, custom behavioral scoring, missing resume gaps, and ATS bullet refinements directly with your profile goals.
            </p>
          </div>
        </div>
        <div className="shrink-0 text-xs font-semibold px-3 py-1 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-750 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
          Personalization Level: High
        </div>
      </div>

      {/* Profile Completion Bar */}
      {completion && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row gap-6 justify-between items-stretch">
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">Profile Completion Tracker</span>
                <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${completionColor}`}>
                  {completion.score}% Complete
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-indigo-550 to-purple-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${completion.score}%` }}
                />
              </div>
            </div>

            <div className="mt-4">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Missing Sections Summary</h4>
              {completion.missing.length > 0 ? (
                <div className="flex flex-wrap gap-2 mt-2">
                  {completion.missing.slice(0, 4).map((m, idx) => (
                    <span key={idx} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400">
                      + Add {m}
                    </span>
                  ))}
                  {completion.missing.length > 4 && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                      +{completion.missing.length - 4} more
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-xs text-emerald-600 dark:text-emerald-500 font-medium flex items-center gap-1 mt-2">
                  <CheckCircle size={14} /> Congratulations! Your profile context is complete and fully ATS synchronized.
                </p>
              )}
            </div>
          </div>

          <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-slate-150 dark:border-slate-800 pt-6 lg:pt-0 lg:pl-6 flex flex-col justify-between">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-2">Personalized Recommendation</h4>
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-xl p-3 text-xs leading-relaxed text-slate-650 dark:text-slate-400">
              {completion.suggestions.length > 0 ? (
                <p>💡 <span className="font-semibold">Pro tip:</span> {completion.suggestions[0]}</p>
              ) : (
                <p>🚀 <span className="font-semibold">Awesome work!</span> Take a mock practice test to see how this details affect your question matrix.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PROFILE DETAILS SECTIONS */}
      <div className="grid grid-cols-1 gap-8">
        
        {/* SECTION 1: BASIC DETAILS */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2.5">
              <User size={18} className="text-indigo-500" /> Basic Details
            </h3>
            {editSection !== "basic" ? (
              <button
                onClick={() => setEditSection("basic")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-xs font-semibold border border-slate-250 dark:border-slate-700 transition-colors"
              >
                <Edit2 size={13} /> Edit Section
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => saveProfileSection()}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-550 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={() => {
                    setEditSection(null);
                    fetchProfile();
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-200 dark:bg-slate-800 text-slate-750 dark:text-slate-300 text-xs font-semibold hover:opacity-90"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {editSection !== "basic" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center gap-4">
                {user?.profilePhoto ? (
                  <div className="relative group shrink-0">
                    <img src={user.profilePhoto} alt="Photo" className="w-16 h-16 rounded-full object-cover border border-slate-350" />
                    <button
                      onClick={removePhoto}
                      className="absolute -top-1 -right-1 p-1 bg-rose-650 hover:bg-rose-500 text-white rounded-full shadow-md hover:scale-105 transition-all"
                      title="Delete profile picture"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-250 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 uppercase font-bold text-lg">
                    {fullName ? fullName[0] : (user?.email ? user.email[0] : "?")}
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">{fullName || "Add your Name"}</h4>
                  <p className="text-xs text-slate-500 mt-1">Configure profile photo on the sidebar</p>
                </div>
              </div>

              <div className="space-y-3.5 text-sm">
                <div className="flex items-center gap-3">
                  <Mail size={15} className="text-slate-400" />
                  <span className="text-slate-700 dark:text-slate-300 truncate">{email || user?.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone size={15} className="text-slate-400" />
                  <span className="text-slate-700 dark:text-slate-300">{phone || "No phone added"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin size={15} className="text-slate-400" />
                  <span className="text-slate-700 dark:text-slate-300">{location || "No location configured"}</span>
                </div>
                <div className="flex items-center gap-4 pt-1.5 border-t border-slate-100 dark:border-slate-800/80">
                  {linkedinUrl ? (
                    <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                      <Link2 size={14} /> LinkedIn
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400 flex items-center gap-1"><Link2 size={14} /> Missing LinkedIn</span>
                  )}
                  {githubUrl ? (
                    <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs font-semibold text-slate-750 dark:text-slate-350 hover:underline">
                      <Code size={14} /> GitHub/Portfolio
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400 flex items-center gap-1"><Code size={14} /> Missing GitHub</span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  placeholder="e.g. Vivek Singh"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  placeholder="e.g. name@domain.com"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  placeholder="e.g. +91 9999999999"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  placeholder="e.g. San Francisco, CA or Remote"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">LinkedIn URL</label>
                <input
                  type="text"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">GitHub / Portfolio URL</label>
                <input
                  type="text"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  placeholder="https://github.com/username"
                />
              </div>
            </div>
          )}
        </div>

        {/* SECTION 2: CAREER PREFERENCES */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2.5">
              <Briefcase size={18} className="text-indigo-500" /> Career details & Preferences
            </h3>
            {editSection !== "career" ? (
              <button
                onClick={() => setEditSection("career")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-xs font-semibold border border-slate-250 dark:border-slate-700 transition-colors"
              >
                <Edit2 size={13} /> Edit Section
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => saveProfileSection()}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-550 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={() => {
                    setEditSection(null);
                    fetchProfile();
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-200 dark:bg-slate-800 text-slate-750 dark:text-slate-300 text-xs font-semibold hover:opacity-90"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {editSection !== "career" ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div>
                <span className="block text-slate-500 text-xs mb-1">Target Job Title</span>
                <span className="font-bold text-slate-850 dark:text-slate-100">{targetJobTitle || "e.g. Senior Frontend Engineer"}</span>
              </div>
              <div>
                <span className="block text-slate-500 text-xs mb-1">Current Job Title</span>
                <span className="font-semibold text-slate-850 dark:text-slate-100">{currentJobTitle || "e.g. Frontend Engineer"}</span>
              </div>
              <div>
                <span className="block text-slate-500 text-xs mb-1">Experience Level</span>
                <span className="inline-flex px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-650 dark:text-indigo-400 text-xs font-bold">
                  {experienceLevel}
                </span>
              </div>
              <div>
                <span className="block text-slate-500 text-xs mb-1">Total Experience</span>
                <span className="font-semibold text-slate-850 dark:text-slate-100">{yearsOfExperience !== "" ? `${yearsOfExperience} Years` : "Not defined"}</span>
              </div>
              <div>
                <span className="block text-slate-500 text-xs mb-1">Industry / Domain</span>
                <span className="font-semibold text-slate-850 dark:text-slate-100">{industry || "e.g. SaaS, FinTech"}</span>
              </div>
              <div>
                <span className="block text-slate-500 text-xs mb-1">Preferred Job Type</span>
                <span className="font-semibold text-slate-850 dark:text-slate-100 capitalize">{preferredJobType}</span>
              </div>
              <div>
                <span className="block text-slate-500 text-xs mb-1">Preferred Locations</span>
                <span className="font-semibold text-slate-850 dark:text-slate-100">{preferredLocations || "e.g. Bangalore, Remote"}</span>
              </div>
              <div>
                <span className="block text-slate-500 text-xs mb-1">Expected Salary Range</span>
                <span className="font-semibold text-slate-850 dark:text-slate-100">{expectedSalary || "e.g. ₹18L - ₹24L"}</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Target Job Title</label>
                <input
                  type="text"
                  value={targetJobTitle}
                  onChange={(e) => setTargetJobTitle(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  placeholder="e.g. Senior Frontend Engineer"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Current Job Title</label>
                <input
                  type="text"
                  value={currentJobTitle}
                  onChange={(e) => setCurrentJobTitle(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  placeholder="e.g. Frontend Developer"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Experience Level</label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                >
                  <option value="Entry">Entry Level</option>
                  <option value="Mid">Mid Level</option>
                  <option value="Senior">Senior Level</option>
                  <option value="Lead">Lead Level</option>
                  <option value="Executive">Executive</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Years of Experience</label>
                <input
                  type="number"
                  value={yearsOfExperience}
                  onChange={(e) => setYearsOfExperience(e.target.value === "" ? "" : parseInt(e.target.value, 10))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  placeholder="e.g. 5"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Industry / Domain</label>
                <input
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  placeholder="e.g. SaaS, Fintech"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Preferred Job Type</label>
                <select
                  value={preferredJobType}
                  onChange={(e) => setPreferredJobType(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                >
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="internship">Internship</option>
                  <option value="contract">Contract</option>
                  <option value="remote">Remote</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Preferred Locations</label>
                <input
                  type="text"
                  value={preferredLocations}
                  onChange={(e) => setPreferredLocations(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  placeholder="e.g. Remote, Bangalore"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Expected Salary</label>
                <input
                  type="text"
                  value={expectedSalary}
                  onChange={(e) => setExpectedSalary(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  placeholder="e.g. ₹18L - ₹24L"
                />
              </div>
            </div>
          )}
        </div>

        {/* SECTION 3: SKILLS AND EXPERTISE */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2.5">
              <Code size={18} className="text-indigo-500" /> Skills & Expertise
            </h3>
            {editSection !== "skills" ? (
              <button
                onClick={() => setEditSection("skills")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-xs font-semibold border border-slate-250 dark:border-slate-700 transition-colors"
              >
                <Edit2 size={13} /> Edit Section
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => saveProfileSection()}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-550 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={() => {
                    setEditSection(null);
                    fetchProfile();
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-200 dark:bg-slate-800 text-slate-750 dark:text-slate-300 text-xs font-semibold hover:opacity-90"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {/* Technical Skills */}
            <div>
              <h4 className="text-xs font-bold text-slate-650 dark:text-slate-400 uppercase tracking-wide mb-2">Technical Skills</h4>
              {editSection === "skills" && (
                <div className="flex gap-2 mb-2 max-w-md">
                  <input
                    type="text"
                    value={techSkillInput}
                    onChange={(e) => setTechSkillInput(e.target.value)}
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-xs focus:border-indigo-500 focus:outline-none"
                    placeholder="e.g. TypeScript"
                  />
                  <button onClick={() => addArrayItem(techSkillInput, setTechSkillInput, techSkills, setTechSkills)} className="px-3 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-500">
                    Add
                  </button>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {techSkills.length > 0 ? (
                  techSkills.map((s, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-805 dark:text-slate-300 text-xs font-medium border border-slate-200 dark:border-slate-750 transition-all">
                      {s}
                      {editSection === "skills" && (
                        <button onClick={() => removeArrayItem(s, techSkills, setTechSkills)} className="text-rose-500 hover:text-rose-700">
                          <X size={12} />
                        </button>
                      )}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-450 italic">No technical skills added</span>
                )}
              </div>
            </div>

            {/* Soft Skills */}
            <div>
              <h4 className="text-xs font-bold text-slate-650 dark:text-slate-400 uppercase tracking-wide mb-2">Soft Skills</h4>
              {editSection === "skills" && (
                <div className="flex gap-2 mb-2 max-w-md">
                  <input
                    type="text"
                    value={softSkillInput}
                    onChange={(e) => setSoftSkillInput(e.target.value)}
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-xs focus:border-indigo-500 focus:outline-none"
                    placeholder="e.g. Communication"
                  />
                  <button onClick={() => addArrayItem(softSkillInput, setSoftSkillInput, softSkills, setSoftSkills)} className="px-3 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-500">
                    Add
                  </button>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {softSkills.length > 0 ? (
                  softSkills.map((s, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-750 dark:text-indigo-400 text-xs font-medium border border-indigo-100 dark:border-indigo-900/50 transition-all">
                      {s}
                      {editSection === "skills" && (
                        <button onClick={() => removeArrayItem(s, softSkills, setSoftSkills)} className="text-rose-500 hover:text-rose-700">
                          <X size={12} />
                        </button>
                      )}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-450 italic">No soft skills added</span>
                )}
              </div>
            </div>

            {/* Tools and Technologies */}
            <div>
              <h4 className="text-xs font-bold text-slate-650 dark:text-slate-400 uppercase tracking-wide mb-2">Tools & Technologies</h4>
              {editSection === "skills" && (
                <div className="flex gap-2 mb-2 max-w-md">
                  <input
                    type="text"
                    value={toolInput}
                    onChange={(e) => setToolInput(e.target.value)}
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-xs focus:border-indigo-500 focus:outline-none"
                    placeholder="e.g. Docker"
                  />
                  <button onClick={() => addArrayItem(toolInput, setToolInput, tools, setTools)} className="px-3 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-500">
                    Add
                  </button>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {tools.length > 0 ? (
                  tools.map((s, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50/50 dark:bg-purple-950/20 text-purple-750 dark:text-purple-400 text-xs font-medium border border-purple-100 dark:border-purple-900/50 transition-all">
                      {s}
                      {editSection === "skills" && (
                        <button onClick={() => removeArrayItem(s, tools, setTools)} className="text-rose-500 hover:text-rose-700">
                          <X size={12} />
                        </button>
                      )}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-450 italic">No tools or technologies added</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4: EDUCATION HISTORY */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2.5">
              <GraduationCap size={18} className="text-indigo-500" /> Education History
            </h3>
            {editSection !== "education" ? (
              <button
                onClick={() => setEditSection("education")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-xs font-semibold border border-slate-250 dark:border-slate-700 transition-colors"
              >
                <Edit2 size={13} /> Edit Section
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => saveProfileSection()}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-550 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={() => {
                    setEditSection(null);
                    fetchProfile();
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-200 dark:bg-slate-800 text-slate-750 dark:text-slate-300 text-xs font-semibold hover:opacity-90"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div className="space-y-4">
            {editSection === "education" && (
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-3.5 mb-4">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Add Education Record</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={eduDegree}
                    onChange={(e) => setEduDegree(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-xs"
                    placeholder="Degree (e.g. B.Tech CS)"
                  />
                  <input
                    type="text"
                    value={eduInst}
                    onChange={(e) => setEduInst(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-xs"
                    placeholder="Institution / School"
                  />
                  <input
                    type="text"
                    value={eduYear}
                    onChange={(e) => setEduYear(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-xs"
                    placeholder="Graduation Year (e.g. 2024)"
                  />
                  <input
                    type="text"
                    value={eduCgpa}
                    onChange={(e) => setEduCgpa(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-xs"
                    placeholder="CGPA or Percentage"
                  />
                </div>
                <button onClick={addEduItem} className="px-4 h-9 bg-indigo-650 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg flex items-center gap-1 shadow-sm shadow-indigo-600/10">
                  <Plus size={14} /> Add Record
                </button>
              </div>
            )}

            {educationList.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {educationList.map((edu, idx) => (
                  <div key={idx} className="py-3.5 flex justify-between items-start gap-4">
                    <div className="space-y-1 text-sm">
                      <h4 className="font-bold text-slate-855 dark:text-slate-100">{edu.degree}</h4>
                      <p className="text-xs text-slate-500">{edu.institution} {edu.graduationYear && `| Class of ${edu.graduationYear}`}</p>
                      {edu.cgpa && <p className="text-xs font-medium text-slate-650 dark:text-slate-400">Score: {edu.cgpa}</p>}
                    </div>
                    {editSection === "education" && (
                      <button onClick={() => setEducationList(educationList.filter((_, i) => i !== idx))} className="text-rose-500 hover:text-rose-700 p-1">
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-450 italic">No education history details provided</p>
            )}
          </div>
        </div>

        {/* SECTION 5: WORK EXPERIENCE */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2.5">
              <Briefcase size={18} className="text-indigo-500" /> Work Experience
            </h3>
            {editSection !== "experience" ? (
              <button
                onClick={() => setEditSection("experience")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-xs font-semibold border border-slate-250 dark:border-slate-700 transition-colors"
              >
                <Edit2 size={13} /> Edit Section
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => saveProfileSection()}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-550 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={() => {
                    setEditSection(null);
                    fetchProfile();
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-200 dark:bg-slate-800 text-slate-750 dark:text-slate-300 text-xs font-semibold hover:opacity-90"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div className="space-y-4">
            {editSection === "experience" && (
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-3.5 mb-4 text-xs">
                <h4 className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Add Work Experience</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={expCompany}
                    onChange={(e) => setExpCompany(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white"
                    placeholder="Company Name"
                  />
                  <input
                    type="text"
                    value={expTitle}
                    onChange={(e) => setExpTitle(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white"
                    placeholder="Role / Title"
                  />
                  <input
                    type="text"
                    value={expStart}
                    onChange={(e) => setExpStart(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white"
                    placeholder="Start Date (e.g. Jan 2022)"
                  />
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      disabled={expCurrent}
                      value={expCurrent ? "Present" : expEnd}
                      onChange={(e) => setExpEnd(e.target.value)}
                      className="flex-1 h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white disabled:opacity-60"
                      placeholder="End Date (e.g. Dec 2023)"
                    />
                    <label className="flex items-center gap-1 cursor-pointer select-none">
                      <input type="checkbox" checked={expCurrent} onChange={(e) => setExpCurrent(e.target.checked)} />
                      <span>Current</span>
                    </label>
                  </div>
                </div>
                <div className="space-y-2">
                  <textarea
                    value={expResp}
                    onChange={(e) => setExpResp(e.target.value)}
                    rows={2}
                    className="w-full p-2 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white"
                    placeholder="Describe main responsibilities"
                  />
                  <textarea
                    value={expAchievements}
                    onChange={(e) => setExpAchievements(e.target.value)}
                    rows={2}
                    className="w-full p-2 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white"
                    placeholder="Key achievements (e.g. Redefined workflow, boosted efficiency by 20%)"
                  />
                </div>
                <button onClick={addExpItem} className="px-4 h-9 bg-indigo-650 hover:bg-indigo-500 text-white font-bold rounded-lg flex items-center gap-1 shadow-sm">
                  <Plus size={14} /> Add Experience
                </button>
              </div>
            )}

            {experienceList.length > 0 ? (
              <div className="divide-y divide-slate-150 dark:divide-slate-800">
                {experienceList.map((exp, idx) => (
                  <div key={idx} className="py-4 flex justify-between items-start gap-4">
                    <div className="space-y-1.5 text-sm">
                      <h4 className="font-bold text-slate-855 dark:text-slate-100 flex items-center gap-2">
                        {exp.title} <span className="text-xs font-normal text-slate-450">at {exp.company}</span>
                      </h4>
                      <p className="text-xs font-semibold text-slate-500">{exp.startDate} - {exp.endDate}</p>
                      {exp.responsibilities && (
                        <p className="text-xs text-slate-650 dark:text-slate-400 mt-2 leading-relaxed">
                          <span className="font-semibold block text-slate-700 dark:text-slate-300">Responsibilities:</span>
                          {exp.responsibilities}
                        </p>
                      )}
                      {exp.achievements && (
                        <p className="text-xs text-indigo-650 dark:text-indigo-400 mt-1.5 leading-relaxed bg-indigo-50/50 dark:bg-indigo-950/10 p-2.5 rounded-lg border border-indigo-100/50 dark:border-indigo-900/30">
                          <span className="font-bold block text-indigo-750 dark:text-indigo-300">Key Achievements:</span>
                          {exp.achievements}
                        </p>
                      )}
                    </div>
                    {editSection === "experience" && (
                      <button onClick={() => setExperienceList(experienceList.filter((_, i) => i !== idx))} className="text-rose-500 hover:text-rose-700 p-1 shrink-0">
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-450 italic">No work experience details documented</p>
            )}
          </div>
        </div>

        {/* SECTION 6: PROJECTS PORTFOLIO */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2.5">
              <Code size={18} className="text-indigo-500" /> Projects Portfolio
            </h3>
            {editSection !== "projects" ? (
              <button
                onClick={() => setEditSection("projects")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-xs font-semibold border border-slate-250 dark:border-slate-700 transition-colors"
              >
                <Edit2 size={13} /> Edit Section
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => saveProfileSection()}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-550 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={() => {
                    setEditSection(null);
                    fetchProfile();
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-200 dark:bg-slate-800 text-slate-750 dark:text-slate-300 text-xs font-semibold hover:opacity-90"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div className="space-y-4">
            {editSection === "projects" && (
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-3.5 mb-4 text-xs">
                <h4 className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Add Technical Project</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={projName}
                    onChange={(e) => setProjName(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white"
                    placeholder="Project Name"
                  />
                  <input
                    type="text"
                    value={projLink}
                    onChange={(e) => setProjLink(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white"
                    placeholder="Live Link / GitHub Link"
                  />
                  <input
                    type="text"
                    value={projStack}
                    onChange={(e) => setProjStack(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white md:col-span-2"
                    placeholder="Tech Stack (e.g. Next.js, Tailwind, Prisma)"
                  />
                </div>
                <div className="space-y-2">
                  <textarea
                    value={projDesc}
                    onChange={(e) => setProjDesc(e.target.value)}
                    rows={2}
                    className="w-full p-2 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white"
                    placeholder="Describe project purpose"
                  />
                  <textarea
                    value={projAchievements}
                    onChange={(e) => setProjAchievements(e.target.value)}
                    rows={2}
                    className="w-full p-2 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white"
                    placeholder="Key achievements / technical problems solved"
                  />
                </div>
                <button onClick={addProjItem} className="px-4 h-9 bg-indigo-650 hover:bg-indigo-500 text-white font-bold rounded-lg flex items-center gap-1 shadow-sm">
                  <Plus size={14} /> Add Project
                </button>
              </div>
            )}

            {projectsList.length > 0 ? (
              <div className="divide-y divide-slate-150 dark:divide-slate-800">
                {projectsList.map((proj, idx) => (
                  <div key={idx} className="py-4 flex justify-between items-start gap-4">
                    <div className="space-y-1.5 text-sm">
                      <h4 className="font-bold text-slate-855 dark:text-slate-100 flex items-center gap-2">
                        {proj.name}
                        {proj.link && (
                          <a href={proj.link} target="_blank" rel="noopener noreferrer" className="inline-flex text-indigo-550 dark:text-indigo-400 hover:underline text-xs items-center gap-0.5">
                            <Link2 size={12} /> Link
                          </a>
                        )}
                      </h4>
                      {proj.techStack && (
                        <p className="text-xs font-semibold text-slate-500">Tech Stack: {proj.techStack}</p>
                      )}
                      {proj.description && (
                        <p className="text-xs text-slate-650 dark:text-slate-400 mt-2 leading-relaxed">
                          {proj.description}
                        </p>
                      )}
                      {proj.achievements && (
                        <p className="text-xs text-emerald-700 dark:text-emerald-500 mt-1.5 leading-relaxed bg-emerald-50/50 dark:bg-emerald-950/10 p-2.5 rounded-lg border border-emerald-100/50 dark:border-emerald-900/30">
                          <span className="font-bold block text-emerald-800 dark:text-emerald-400">Achievements:</span>
                          {proj.achievements}
                        </p>
                      )}
                    </div>
                    {editSection === "projects" && (
                      <button onClick={() => setProjectsList(projectsList.filter((_, i) => i !== idx))} className="text-rose-500 hover:text-rose-700 p-1 shrink-0">
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-450 italic">No portfolio projects added</p>
            )}
          </div>
        </div>

        {/* SECTION 7: CAREER GOALS & TARGETS */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2.5">
              <Target size={18} className="text-indigo-500" /> Career Goals & Targets
            </h3>
            {editSection !== "goals" ? (
              <button
                onClick={() => setEditSection("goals")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-xs font-semibold border border-slate-250 dark:border-slate-700 transition-colors"
              >
                <Edit2 size={13} /> Edit Section
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => saveProfileSection()}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-550 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={() => {
                    setEditSection(null);
                    fetchProfile();
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-200 dark:bg-slate-800 text-slate-750 dark:text-slate-300 text-xs font-semibold hover:opacity-90"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {/* Target Companies */}
            <div>
              <h4 className="text-xs font-bold text-slate-650 dark:text-slate-400 uppercase tracking-wide mb-2">Target Companies</h4>
              {editSection === "goals" && (
                <div className="flex gap-2 mb-2 max-w-md">
                  <input
                    type="text"
                    value={targetCompanyInput}
                    onChange={(e) => setTargetCompanyInput(e.target.value)}
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-xs focus:border-indigo-500 focus:outline-none"
                    placeholder="e.g. Google"
                  />
                  <button onClick={() => addArrayItem(targetCompanyInput, setTargetCompanyInput, targetCompanies, setTargetCompanies)} className="px-3 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-500">
                    Add
                  </button>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {targetCompanies.length > 0 ? (
                  targetCompanies.map((c, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-805 dark:text-slate-300 text-xs font-medium border border-slate-200 dark:border-slate-750">
                      {c}
                      {editSection === "goals" && (
                        <button onClick={() => removeArrayItem(c, targetCompanies, setTargetCompanies)} className="text-rose-500 hover:text-rose-700">
                          <X size={12} />
                        </button>
                      )}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-450 italic">No target companies specified</span>
                )}
              </div>
            </div>

            {/* Target Roles */}
            <div>
              <h4 className="text-xs font-bold text-slate-650 dark:text-slate-400 uppercase tracking-wide mb-2">Target Roles</h4>
              {editSection === "goals" && (
                <div className="flex gap-2 mb-2 max-w-md">
                  <input
                    type="text"
                    value={targetRoleInput}
                    onChange={(e) => setTargetRoleInput(e.target.value)}
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-xs focus:border-indigo-500 focus:outline-none"
                    placeholder="e.g. Staff Architect"
                  />
                  <button onClick={() => addArrayItem(targetRoleInput, setTargetRoleInput, targetRoles, setTargetRoles)} className="px-3 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-500">
                    Add
                  </button>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {targetRoles.length > 0 ? (
                  targetRoles.map((r, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-750 dark:text-indigo-400 text-xs font-medium border border-indigo-100 dark:border-indigo-900/50">
                      {r}
                      {editSection === "goals" && (
                        <button onClick={() => removeArrayItem(r, targetRoles, setTargetRoles)} className="text-rose-500 hover:text-rose-700">
                          <X size={12} />
                        </button>
                      )}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-450 italic">No target roles specified</span>
                )}
              </div>
            </div>

            {/* Short-term & Long-term Goals */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <h4 className="text-xs font-bold text-slate-650 dark:text-slate-400 uppercase tracking-wide mb-1.5">Short-Term Career Goal</h4>
                {editSection !== "goals" ? (
                  <p className="text-slate-800 dark:text-slate-200">{shortTermGoal || "e.g. Transition into system leadership roles within 12 months."}</p>
                ) : (
                  <textarea
                    value={shortTermGoal}
                    onChange={(e) => setShortTermGoal(e.target.value)}
                    rows={2}
                    className="w-full p-2 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white"
                    placeholder="Describe short term goals"
                  />
                )}
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-650 dark:text-slate-400 uppercase tracking-wide mb-1.5">Long-Term Career Goal</h4>
                {editSection !== "goals" ? (
                  <p className="text-slate-800 dark:text-slate-200">{longTermGoal || "e.g. Head of Engineering / Tech Director at enterprise SaaS company."}</p>
                ) : (
                  <textarea
                    value={longTermGoal}
                    onChange={(e) => setLongTermGoal(e.target.value)}
                    rows={2}
                    className="w-full p-2 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white"
                    placeholder="Describe long term goals"
                  />
                )}
              </div>
            </div>

            {/* Preparation Focus Areas */}
            <div>
              <h4 className="text-xs font-bold text-slate-650 dark:text-slate-400 uppercase tracking-wide mb-2">Interview Preparation Focus Areas</h4>
              {editSection === "goals" && (
                <div className="flex gap-2 mb-2 max-w-md">
                  <input
                    type="text"
                    value={prepAreaInput}
                    onChange={(e) => setPrepAreaInput(e.target.value)}
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-xs focus:border-indigo-500 focus:outline-none"
                    placeholder="e.g. System Design Architecture"
                  />
                  <button onClick={() => addArrayItem(prepAreaInput, setPrepAreaInput, prepFocusAreas, setPrepFocusAreas)} className="px-3 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-500">
                    Add
                  </button>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {prepFocusAreas.length > 0 ? (
                  prepFocusAreas.map((p, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-750 dark:text-emerald-400 text-xs font-medium border border-emerald-100 dark:border-emerald-900/50">
                      {p}
                      {editSection === "goals" && (
                        <button onClick={() => removeArrayItem(p, prepFocusAreas, setPrepFocusAreas)} className="text-rose-500 hover:text-rose-700">
                          <X size={12} />
                        </button>
                      )}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-450 italic">No prep focus areas configured</span>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
