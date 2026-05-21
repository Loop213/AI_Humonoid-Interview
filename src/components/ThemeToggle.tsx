"use client";

import React, { useState, useEffect, useRef } from "react";
import { Sun, Moon, Laptop, ChevronDown } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export default function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 h-9 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-xs border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
        aria-label="Toggle visual theme mode"
        aria-expanded={open}
      >
        {resolvedTheme === "light" ? (
          <Sun size={15} className="text-amber-500 animate-spin-slow" />
        ) : (
          <Moon size={15} className="text-indigo-400 animate-pulse" />
        )}
        <span className="capitalize hidden sm:inline">{theme === "system" ? "System" : theme}</span>
        <ChevronDown size={12} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-1.5 w-36 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-50 py-1.5 animate-fadeIn text-[11px] font-semibold text-slate-700 dark:text-slate-300">
          <button
            onClick={() => {
              setTheme("light");
              setOpen(false);
            }}
            className={`w-full flex items-center gap-2 px-3 h-8.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors ${
              theme === "light" ? "text-indigo-600 dark:text-indigo-400" : ""
            }`}
          >
            <Sun size={13} className="text-amber-500" />
            <span>Light Mode</span>
          </button>
          
          <button
            onClick={() => {
              setTheme("dark");
              setOpen(false);
            }}
            className={`w-full flex items-center gap-2 px-3 h-8.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors ${
              theme === "dark" ? "text-indigo-600 dark:text-indigo-400" : ""
            }`}
          >
            <Moon size={13} className="text-indigo-400" />
            <span>Dark Mode</span>
          </button>

          <button
            onClick={() => {
              setTheme("system");
              setOpen(false);
            }}
            className={`w-full flex items-center gap-2 px-3 h-8.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors ${
              theme === "system" ? "text-indigo-600 dark:text-indigo-400" : ""
            }`}
          >
            <Laptop size={13} className="text-slate-400" />
            <span>System Default</span>
          </button>
        </div>
      )}
    </div>
  );
}
