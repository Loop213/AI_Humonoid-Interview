"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Mic,
  MicOff,
  Send,
  Play,
  Sparkles,
  AlertCircle,
  FileText,
  Bot,
  ArrowRight,
  Volume2,
  VolumeX,
  Volume1,
  RotateCcw,
  SkipForward,
  LogOut,
  User,
  Activity,
  Award,
  BookOpen,
  CheckCircle,
  HelpCircle,
  Compass
} from "lucide-react";

interface Resume {
  id: string;
  filename: string;
  createdAt: string;
}

interface Question {
  id: string;
  category: string;
  questionText: string;
  order: number;
}

interface ChatMessage {
  sender: "interviewer" | "user";
  text: string;
  timestamp: string;
  feedback?: any;
}

export default function HumanoidInterviewPage() {
  const router = useRouter();

  // SPA screens: "setup" | "interviewer-select" | "interview-room" | "report"
  const [screen, setScreen] = useState<"setup" | "interviewer-select" | "interview-room" | "report">("setup");

  // Setup options
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [rolePreference, setRolePreference] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [interviewType, setInterviewType] = useState<"HR" | "technical" | "behavioral" | "project-based" | "mixed">("mixed");
  const [difficultyLevel, setDifficultyLevel] = useState<"beginner" | "intermediate" | "advanced">("intermediate");

  // Interviewer Personas
  const [selectedInterviewer, setSelectedInterviewer] = useState<"Sophia" | "Marcus">("Sophia");
  const interviewers = {
    Sophia: {
      name: "Sophia",
      gender: "female",
      voiceStyle: "Warm and Encouraging Professional Voice",
      personality: "Detail-Oriented & Supportive Recruiter",
      accent: "US Professional English",
      accentColor: "#6366f1", // Indigo
      secondaryColor: "#ec4899", // Pink
      speechRate: 1.0,
      speechPitch: 1.1,
    },
    Marcus: {
      name: "Marcus",
      gender: "male",
      voiceStyle: "Objective, Authoritative and Deep Analytical Voice",
      personality: "Analytical & Structured Technical Architect",
      accent: "US Tech Lead Professional English",
      accentColor: "#06b6d4", // Cyan
      secondaryColor: "#3b82f6", // Blue
      speechRate: 0.95,
      speechPitch: 0.85,
    }
  };

  // Active Interview states
  const [interviewId, setInterviewId] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const [chatLog, setChatLog] = useState<ChatMessage[]>([]);
  const [interviewerState, setInterviewerState] = useState<"idle" | "speaking" | "listening" | "thinking" | "feedback">("idle");
  const [isAudioMuted, setIsAudioMuted] = useState(false);

  // loading states
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [startingInterview, setStartingInterview] = useState(false);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [finalizingInterview, setFinalizingInterview] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Audio / Speech APIs
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [synthesisVoices, setSynthesisVoices] = useState<SpeechSynthesisVoice[]>([]);

  // Performance Report State
  const [report, setReport] = useState<any | null>(null);

  // Canvas & Audio synthesis refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // 1. Initial Load of Resumes and synthesis voices
  useEffect(() => {
    const init = async () => {
      try {
        const res = await fetch("/api/dashboard/summary");
        if (res.ok) {
          const data = await res.json();
          setResumes(data.resumes || []);
          if (data.resumes && data.resumes.length > 0) {
            setSelectedResumeId(data.resumes[0].id);
          }
        }
      } catch (err) {
        console.error("Failed to load resumes for setup:", err);
      } finally {
        setLoadingResumes(false);
      }
    };

    init();

    // Load Speech Recognition if in browser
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

      // Load Speech Synthesis voices
      const loadVoices = () => {
        if (window.speechSynthesis) {
          setSynthesisVoices(window.speechSynthesis.getVoices());
        }
      };
      loadVoices();
      if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }

    return () => {
      // Clean up synthesizers
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // 2. High-Fidelity Canvas Interactive Avatar loop
  useEffect(() => {
    if (!canvasRef.current || screen !== "interview-room") return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 400);
    let height = (canvas.height = 280);
    let time = 0;

    const resizeHandler = () => {
      width = canvas.width = canvas.parentElement?.clientWidth || 400;
      height = canvas.height = 280;
    };
    window.addEventListener("resize", resizeHandler);

    const draw = () => {
      time += 1;
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const baseRadius = 60;

      // Color Schemes based on interviewer
      const colors = interviewers[selectedInterviewer];
      const primary = colors.accentColor;
      const secondary = colors.secondaryColor;

      // 1. Draw glowing background grid or aura
      const gradBg = ctx.createRadialGradient(centerX, centerY, baseRadius, centerX, centerY, width / 2);
      if (interviewerState === "speaking") {
        gradBg.addColorStop(0, `${primary}20`);
        gradBg.addColorStop(1, "transparent");
      } else if (interviewerState === "listening") {
        gradBg.addColorStop(0, "#22c55e20");
        gradBg.addColorStop(1, "transparent");
      } else if (interviewerState === "thinking") {
        gradBg.addColorStop(0, "#f59e0b20");
        gradBg.addColorStop(1, "transparent");
      } else if (interviewerState === "feedback") {
        gradBg.addColorStop(0, "#eab30820");
        gradBg.addColorStop(1, "transparent");
      } else {
        gradBg.addColorStop(0, `${primary}10`);
        gradBg.addColorStop(1, "transparent");
      }
      ctx.fillStyle = gradBg;
      ctx.fillRect(0, 0, width, height);

      // 2. Draw avatar state visualizer representation
      if (interviewerState === "idle") {
        // Slow pulsing holographic orb
        const pulse = 4 * Math.sin(time * 0.03);
        const r = baseRadius + pulse;

        // Draw breathing radial gradient sphere
        const gradBall = ctx.createRadialGradient(centerX - 10, centerY - 10, 5, centerX, centerY, r);
        gradBall.addColorStop(0, "#ffffff");
        gradBall.addColorStop(0.3, `${primary}`);
        gradBall.addColorStop(1, `${secondary}00`);

        ctx.shadowColor = primary;
        ctx.shadowBlur = 30;
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.fillStyle = gradBall;
        ctx.fill();

        // Inner glowing ring
        ctx.shadowBlur = 0;
        ctx.strokeStyle = `${primary}80`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, r - 12, 0, Math.PI * 2);
        ctx.stroke();

        // Hologram scanlines
        ctx.strokeStyle = `${primary}20`;
        ctx.lineWidth = 1;
        for (let y = centerY - r; y < centerY + r; y += 8) {
          const dy = y - centerY;
          const w = Math.sqrt(r * r - dy * dy);
          ctx.beginPath();
          ctx.moveTo(centerX - w, y);
          ctx.lineTo(centerX + w, y);
          ctx.stroke();
        }

      } else if (interviewerState === "speaking") {
        // Soundwaves radiating dynamically outward!
        const scale = 1.0 + 0.15 * Math.sin(time * 0.2);
        const r = baseRadius * scale;

        // Waveform bars
        const totalBars = 32;
        ctx.strokeStyle = `${primary}cc`;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";

        for (let i = 0; i < totalBars; i++) {
          const angle = (i / totalBars) * Math.PI * 2 + time * 0.01;
          // compute audio length
          const offset = Math.abs(Math.sin(i * 0.4 + time * 0.2)) * 30 + (Math.random() * 5);
          const startX = centerX + Math.cos(angle) * (baseRadius - 10);
          const startY = centerY + Math.sin(angle) * (baseRadius - 10);
          const endX = centerX + Math.cos(angle) * (baseRadius + offset);
          const endY = centerY + Math.sin(angle) * (baseRadius + offset);

          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.lineTo(endX, endY);
          ctx.stroke();
        }

        // Inner glowing core
        const gradCore = ctx.createRadialGradient(centerX, centerY, 5, centerX, centerY, baseRadius);
        gradCore.addColorStop(0, "#ffffff");
        gradCore.addColorStop(0.4, `${secondary}`);
        gradCore.addColorStop(1, "transparent");

        ctx.shadowColor = secondary;
        ctx.shadowBlur = 40;
        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius - 10, 0, Math.PI * 2);
        ctx.fillStyle = gradCore;
        ctx.fill();
        ctx.shadowBlur = 0;

      } else if (interviewerState === "listening") {
        // Sonar ripple rings (Green theme)
        const sonarTheme = "#22c55e";
        const ringSpacing = 40;
        const totalRings = 3;

        for (let i = 0; i < totalRings; i++) {
          const progress = ((time * 0.5 + i * ringSpacing) % (ringSpacing * totalRings)) / (ringSpacing * totalRings);
          const r = baseRadius + progress * 80;
          const alpha = 1.0 - progress;

          ctx.strokeStyle = `${sonarTheme}${Math.floor(alpha * 255).toString(16).padStart(2, "0")}`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Microphones audio-capturing pulsing orb
        const r = baseRadius + 5 * Math.sin(time * 0.08);
        const gradListening = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, r);
        gradListening.addColorStop(0, "#ffffff");
        gradListening.addColorStop(0.3, `${sonarTheme}dd`);
        gradListening.addColorStop(1, `${sonarTheme}00`);

        ctx.shadowColor = sonarTheme;
        ctx.shadowBlur = 30;
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.fillStyle = gradListening;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Listening ripple waves across central screen
        ctx.strokeStyle = `${sonarTheme}40`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x < width; x += 10) {
          const y = centerY + Math.sin(x * 0.02 + time * 0.05) * 8 * Math.exp(-Math.pow((x - centerX) / 100, 2));
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

      } else if (interviewerState === "thinking") {
        // Rotating gear/dotted rings (Orange/Amber)
        const orangeTheme = "#f59e0b";
        ctx.strokeStyle = `${orangeTheme}b0`;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";

        // Segmented Ring 1
        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius + 15, time * 0.02, time * 0.02 + Math.PI * 0.6);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius + 15, time * 0.02 + Math.PI, time * 0.02 + Math.PI * 1.6);
        ctx.stroke();

        // Dotted Ring 2 (counter rotating)
        ctx.strokeStyle = `${orangeTheme}50`;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 12]);
        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius + 30, -time * 0.015, -time * 0.015 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Central brain pulse
        const r = baseRadius - 10 + 6 * Math.sin(time * 0.15);
        const gradThinking = ctx.createRadialGradient(centerX, centerY, 5, centerX, centerY, r);
        gradThinking.addColorStop(0, "#ffffff");
        gradThinking.addColorStop(0.4, `${orangeTheme}`);
        gradThinking.addColorStop(1, "transparent");

        ctx.shadowColor = orangeTheme;
        ctx.shadowBlur = 40;
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.fillStyle = gradThinking;
        ctx.fill();
        ctx.shadowBlur = 0;

      } else if (interviewerState === "feedback") {
        // Approving nodding orb (Golden)
        const goldTheme = "#eab308";
        const nodOffset = Math.sin(time * 0.08) * 8; // Vertical motion representing nodding

        const r = baseRadius;
        const gradFeedback = ctx.createRadialGradient(centerX, centerY + nodOffset, 5, centerX, centerY + nodOffset, r);
        gradFeedback.addColorStop(0, "#ffffff");
        gradFeedback.addColorStop(0.3, `${goldTheme}`);
        gradFeedback.addColorStop(1, "transparent");

        ctx.shadowColor = goldTheme;
        ctx.shadowBlur = 35;
        ctx.beginPath();
        ctx.arc(centerX, centerY + nodOffset, r, 0, Math.PI * 2);
        ctx.fillStyle = gradFeedback;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Beautiful rising particles
        ctx.fillStyle = `${goldTheme}80`;
        for (let i = 0; i < 5; i++) {
          const px = centerX + Math.sin(time * 0.02 + i) * 50;
          const py = centerY + nodOffset + 40 - ((time * 0.8 + i * 20) % 80);
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationFrameRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resizeHandler);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [screen, selectedInterviewer, interviewerState]);

  // 3. Audio synthesis trigger: Speaks a question aloud using SpeechSynthesis
  const speakQuestion = (text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    // Clear active synthesizers first
    window.speechSynthesis.cancel();

    if (isAudioMuted) {
      setInterviewerState("idle");
      return;
    }

    setInterviewerState("speaking");

    const activeInterviewer = interviewers[selectedInterviewer];
    const utterance = new SpeechSynthesisUtterance(text);

    // Try to find a gender/accent-specific voice from SpeechSynthesis
    let matchingVoice: SpeechSynthesisVoice | null = null;
    const lowerName = activeInterviewer.name.toLowerCase();

    // Map of target voice filters based on browser engines
    if (activeInterviewer.gender === "female") {
      matchingVoice =
        synthesisVoices.find((v) => v.name.toLowerCase().includes("samantha") || v.name.toLowerCase().includes("zira") || v.name.toLowerCase().includes("female")) ||
        synthesisVoices.find((v) => v.lang.startsWith("en-US") && v.name.toLowerCase().includes("google")) ||
        synthesisVoices[0];
    } else {
      matchingVoice =
        synthesisVoices.find((v) => v.name.toLowerCase().includes("david") || v.name.toLowerCase().includes("hazel") || v.name.toLowerCase().includes("male")) ||
        synthesisVoices.find((v) => v.lang.startsWith("en-US") && !v.name.toLowerCase().includes("google") && !v.name.toLowerCase().includes("samantha")) ||
        synthesisVoices[0];
    }

    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.rate = activeInterviewer.speechRate;
    utterance.pitch = activeInterviewer.speechPitch;

    utterance.onend = () => {
      setInterviewerState("listening");
      // Proactively toggle speech recognition listening automatically if mic is toggled on!
      if (recognition && !isListening) {
        toggleListening();
      }
    };

    utterance.onerror = (err) => {
      console.error("Speech synthesis failure:", err);
      setInterviewerState("idle");
    };

    activeUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  // 4. Toggle muting speech synthesis
  const toggleMute = () => {
    if (isAudioMuted) {
      setIsAudioMuted(false);
      // Speak the current question immediately if in active session
      if (questions[currentQuestionIdx]) {
        speakQuestion(questions[currentQuestionIdx].questionText);
      }
    } else {
      setIsAudioMuted(true);
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setInterviewerState("idle");
    }
  };

  // 5. Speech to Text: Voice Dictation toggle
  const toggleListening = () => {
    if (!recognition) {
      alert("Voice input SpeechRecognition is not fully supported in this browser. Please use Chrome/Safari for full dictation support.");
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

  // 6. Action: Start AI Humanoid Interview
  const handleStartInterview = async () => {
    setError(null);
    if (!selectedResumeId) {
      setError("Please select a resume or upload one first.");
      return;
    }
    if (!rolePreference.trim()) {
      setError("Please specify your target job role.");
      return;
    }

    setStartingInterview(true);
    const interviewer = interviewers[selectedInterviewer];

    try {
      const res = await fetch("/api/interview/start-humanoid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId: selectedResumeId,
          rolePreference,
          careerLevel: "Mid", // align standard default
          interviewType,
          difficultyLevel,
          interviewerGender: interviewer.gender,
          interviewerName: interviewer.name,
          interviewerPersona: interviewer.personality,
          jobDescription,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setInterviewId(data.interviewId);
        setQuestions(data.questions || []);
        setCurrentQuestionIdx(0);
        setScreen("interview-room");

        // Set initial chat logs
        const welcomeMessage = `Hello, welcome to this AI Interview session! I am ${interviewer.name}, your ${interviewer.personality}. We will be conducting a ${interviewType} interview at an ${difficultyLevel} level, customized directly around your professional resume. Let's start with my first question.`;
        
        setChatLog([
          {
            sender: "interviewer",
            text: welcomeMessage,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);

        // Speak the welcome greeting first, followed by the first question
        speakQuestion(welcomeMessage + " " + data.questions[0].questionText);

        // Add the first question to the chat log
        setTimeout(() => {
          setChatLog((prev) => [
            ...prev,
            {
              sender: "interviewer",
              text: data.questions[0].questionText,
              timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            },
          ]);
        }, 1000);

      } else {
        setError(data.error || "Failed to initiate AI Humanoid Interview.");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setStartingInterview(false);
    }
  };

  // 7. Action: Replay current question audio
  const handleReplayQuestion = () => {
    if (questions[currentQuestionIdx]) {
      speakQuestion(questions[currentQuestionIdx].questionText);
    }
  };

  // 8. Action: Skip the current question
  const handleSkipQuestion = () => {
    if (isListening && recognition) {
      recognition.stop();
      setIsListening(false);
    }

    if (currentQuestionIdx < questions.length - 1) {
      const nextIdx = currentQuestionIdx + 1;
      setCurrentQuestionIdx(nextIdx);
      setAnswerText("");
      setInterviewerState("speaking");

      const nextQuestion = questions[nextIdx];
      setChatLog((prev) => [
        ...prev,
        {
          sender: "interviewer",
          text: `Skipping. Let's move on: ${nextQuestion.questionText}`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }
      ]);

      speakQuestion(nextQuestion.questionText);
    } else {
      handleFinalize();
    }
  };

  // 9. Action: Submit Answer text
  const handleSubmitAnswer = async () => {
    if (!answerText.trim() || submittingAnswer) return;

    // Stop recording speech
    if (isListening && recognition) {
      recognition.stop();
      setIsListening(false);
    }

    setSubmittingAnswer(true);
    setInterviewerState("thinking");

    const currentQuestion = questions[currentQuestionIdx];
    const timestampStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    // Append user answer to logs
    setChatLog((prev) => [
      ...prev,
      {
        sender: "user",
        text: answerText,
        timestamp: timestampStr,
      },
    ]);

    const submittedText = answerText;
    setAnswerText("");

    try {
      const res = await fetch("/api/interview/answer-humanoid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: currentQuestion.id,
          answerText: submittedText,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        const { feedback, spawnedFollowUp, followUpQuestion } = data;

        // Visual feedback node nodding animation
        setInterviewerState("feedback");

        // Generate dynamic feedback comment to speak out
        const ratingWord = feedback.score >= 8.5 ? "Excellent response." : feedback.score >= 7.0 ? "Good point." : "I see, constructive feedback to consider.";
        const speakFeedback = `${ratingWord} You demonstrated strength in: ${feedback.strengths.slice(0, 2).join(", ")}. Let's continue.`;

        // If a follow-up was spawned, append it to our question queue right next!
        if (spawnedFollowUp && followUpQuestion) {
          const updatedQuestions = [...questions];
          // Insert follow-up question right after current index
          updatedQuestions.splice(currentQuestionIdx + 1, 0, followUpQuestion);
          // Recalculate order values visually
          updatedQuestions.forEach((q, idx) => (q.order = idx + 1));
          setQuestions(updatedQuestions);
        }

        // Wait brief delay before speaking the next question or ending
        setTimeout(() => {
          if (currentQuestionIdx < questions.length - 1) {
            const nextIdx = currentQuestionIdx + 1;
            setCurrentQuestionIdx(nextIdx);
            const nextQuestionText = questions[nextIdx].questionText;

            setChatLog((prev) => [
              ...prev,
              {
                sender: "interviewer",
                text: nextQuestionText,
                timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                feedback: feedback // attach feedback block to user answers visually!
              },
            ]);

            speakQuestion(speakFeedback + " " + nextQuestionText);
          } else {
            handleFinalize();
          }
        }, 1500);

      } else {
        setError(data.error || "Failed to submit answer.");
        setInterviewerState("idle");
      }
    } catch (err: any) {
      setError(err.message || "Internal network error.");
      setInterviewerState("idle");
    } finally {
      setSubmittingAnswer(false);
    }
  };

  // 10. Action: Compile final report and finish
  const handleFinalize = async () => {
    setFinalizingInterview(true);
    setInterviewerState("thinking");

    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    try {
      const res = await fetch("/api/interview/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interviewId }),
      });

      const data = await res.json();

      if (res.ok) {
        setReport(data.interview);
        setScreen("report");
      } else {
        setError(data.error || "Failed to compile final report.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred finalizing the session.");
    } finally {
      setFinalizingInterview(false);
      setInterviewerState("idle");
    }
  };

  if (loadingResumes) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-500 dark:text-slate-400">
        <div className="w-9 h-9 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-4" />
        <span className="text-sm font-semibold">Configuring AI Humanoid Systems...</span>
      </div>
    );
  }

  const noResumes = resumes.length === 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6 text-slate-800 dark:text-slate-200">
      
      {/* HEADER TIER */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-400 text-white shadow-md">
            <Bot size={22} className="animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-white">AI Humanoid Interview Room</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Flagship Interactive Mock Recruiting Console</p>
          </div>
        </div>

        {screen === "interview-room" && (
          <button
            onClick={() => {
              if (confirm("Are you sure you want to end this interview session immediately?")) {
                handleFinalize();
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
          >
            <LogOut size={13} /> End Session
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-250 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 text-xs font-semibold">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ==================== SCREEN 1 & 2: SETUP CONSOLE ==================== */}
      {screen === "setup" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
          
          {/* Left Columns: Inputs */}
          <div className="md:col-span-2 space-y-5 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-6 relative overflow-hidden shadow-sm">
            <div className="absolute top-0 right-0 -translate-y-1/4 w-[160px] h-[160px] bg-indigo-500/5 blur-[50px] rounded-full pointer-events-none" />
            
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider mb-2 border-b border-slate-100 dark:border-slate-800/80 pb-2 flex items-center gap-2">
              <Activity size={15} className="text-indigo-500" /> Parameter Configuration
            </h3>

            {noResumes ? (
              <div className="text-center py-10 space-y-4">
                <FileText size={44} className="mx-auto text-slate-400 dark:text-slate-700" />
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">No CV Resume Uploaded</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-1 leading-relaxed">
                    Humanoid interviews generate strict custom questions matching your work experiences. Please upload a resume first.
                  </p>
                </div>
                <button
                  onClick={() => router.push("/dashboard/upload")}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer"
                >
                  Upload Resume
                </button>
              </div>
            ) : (
              <div className="space-y-4 text-xs font-semibold">
                
                {/* Select Resume */}
                <div>
                  <label className="block text-slate-650 dark:text-slate-400 uppercase text-[10px] tracking-wider mb-2 font-bold">Select Candidate Resume</label>
                  <select
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                    className="w-full h-10 px-3 bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-900 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-800 dark:text-slate-200"
                  >
                    {resumes.map((res) => (
                      <option key={res.id} value={res.id}>
                        {res.filename}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Target Job Title */}
                <div>
                  <label className="block text-slate-650 dark:text-slate-400 uppercase text-[10px] tracking-wider mb-2 font-bold">Target Job Role Title</label>
                  <input
                    type="text"
                    required
                    value={rolePreference}
                    onChange={(e) => setRolePreference(e.target.value)}
                    placeholder="e.g. Senior Backend Engineer"
                    className="w-full h-10 px-3 bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-900 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-800 dark:text-slate-200"
                  />
                </div>

                {/* Job Description */}
                <div>
                  <label className="block text-slate-650 dark:text-slate-400 uppercase text-[10px] tracking-wider mb-2 font-bold">Target Job Description (Optional keywords match)</label>
                  <textarea
                    rows={3}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste job description here to drill-down specifically on skills keywords..."
                    className="w-full p-3 bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-900 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-800 dark:text-slate-200 resize-none"
                  />
                </div>

                {/* Mode and Difficulty Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Interview Type */}
                  <div>
                    <label className="block text-slate-650 dark:text-slate-400 uppercase text-[10px] tracking-wider mb-2 font-bold">Interview Mode/Type</label>
                    <select
                      value={interviewType}
                      onChange={(e: any) => setInterviewType(e.target.value)}
                      className="w-full h-10 px-3 bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-900 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-800 dark:text-slate-200"
                    >
                      <option value="mixed">Mixed Recruiter Assessment</option>
                      <option value="HR">HR & Cultural Fit</option>
                      <option value="technical">Technical Core Concepts</option>
                      <option value="behavioral">STAR Method Behavioral</option>
                      <option value="project-based">Deep Project Architectural</option>
                    </select>
                  </div>

                  {/* Difficulty Level */}
                  <div>
                    <label className="block text-slate-650 dark:text-slate-400 uppercase text-[10px] tracking-wider mb-2 font-bold">Difficulty Scale</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(["beginner", "intermediate", "advanced"] as const).map((lvl) => {
                        const isSelected = difficultyLevel === lvl;
                        return (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => setDifficultyLevel(lvl)}
                            className={`h-10 rounded-xl font-bold transition-all capitalize border ${
                              isSelected
                                ? "bg-indigo-600 border-indigo-500 text-white shadow-md"
                                : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 cursor-pointer"
                            }`}
                          >
                            {lvl}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                </div>

              </div>
            )}
          </div>

          {/* Right Columns: Humanoid Selection Card */}
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider mb-3 pb-2 border-b border-slate-100 dark:border-slate-800/80 flex items-center gap-2">
                <User size={15} className="text-cyan-500" /> Choose AI Humanoid
              </h3>

              <div className="space-y-3">
                {/* Sophia Selection */}
                <div
                  onClick={() => setSelectedInterviewer("Sophia")}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex gap-3.5 relative overflow-hidden ${
                    selectedInterviewer === "Sophia"
                      ? "border-indigo-500 bg-indigo-550/5 ring-1 ring-indigo-500"
                      : "border-slate-200 dark:border-slate-900 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-950/20"
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 shrink-0">
                    <span className="font-black text-base">♀</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-1.5">
                      Sophia <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400">Warm Recruiter</span>
                    </h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Encouraging, supportive behavioral lead. Evaluates STAR alignment and soft credentials.
                    </p>
                  </div>
                  {selectedInterviewer === "Sophia" && (
                    <div className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping" />
                  )}
                </div>

                {/* Marcus Selection */}
                <div
                  onClick={() => setSelectedInterviewer("Marcus")}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex gap-3.5 relative overflow-hidden ${
                    selectedInterviewer === "Marcus"
                      ? "border-cyan-500 bg-cyan-550/5 ring-1 ring-cyan-500"
                      : "border-slate-200 dark:border-slate-900 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-950/20"
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg bg-cyan-100 dark:bg-cyan-900/40 flex items-center justify-center text-cyan-600 shrink-0">
                    <span className="font-black text-base">♂</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-1.5">
                      Marcus <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-400">Tech Lead</span>
                    </h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Objective, rigorous system architect. Evaluates performance scale, errors, and system structure.
                    </p>
                  </div>
                  {selectedInterviewer === "Marcus" && (
                    <div className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-cyan-500 animate-ping" />
                  )}
                </div>

              </div>
            </div>

            {/* Launch button */}
            <button
              onClick={handleStartInterview}
              disabled={noResumes || !rolePreference.trim() || startingInterview}
              className="w-full h-11 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-sm rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              {startingInterview ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Analyzing Resume Data...
                </>
              ) : (
                <>
                  Enter Interview Room <ArrowRight size={15} />
                </>
              )}
            </button>
          </div>

        </div>
      )}

      {/* ==================== SCREEN 3: ACTIVE INTERVIEW ROOM ==================== */}
      {screen === "interview-room" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-fadeIn">
          
          {/* LEFT INTERFACE: Avatar room, speech feedback */}
          <div className="md:col-span-7 flex flex-col gap-4">
            
            {/* Visual Humanoid Avatar Screen */}
            <div className="bg-slate-950 border border-slate-900 rounded-2xl overflow-hidden relative shadow-lg flex flex-col items-center justify-between p-4 min-h-[360px]">
              
              {/* Overlay active interviewer persona title */}
              <div className="w-full flex justify-between items-center text-xs font-semibold text-white/70 z-10">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    interviewerState === "listening" ? "bg-green-500 animate-pulse" : interviewerState === "speaking" ? "bg-indigo-500" : "bg-slate-400"
                  }`} />
                  <span>
                    {selectedInterviewer === "Sophia" ? "Sophia (Warm Recruiter)" : "Marcus (Tech Lead)"}
                  </span>
                </div>
                <div className="text-[10px] px-2 py-0.5 rounded bg-white/10 uppercase tracking-widest text-indigo-300 font-bold">
                  {interviewerState}
                </div>
              </div>

              {/* Hologram canvas drawing */}
              <div className="w-full flex-1 flex items-center justify-center relative">
                <canvas ref={canvasRef} className="w-full max-h-[260px] object-contain rounded-xl" />
              </div>

              {/* Status bar */}
              <div className="w-full bg-black/40 border border-white/5 rounded-xl p-3 flex justify-between items-center z-10 text-[11px] font-bold">
                <span className="text-white">
                  {interviewerState === "idle" && `Idle, ready to chat.`}
                  {interviewerState === "speaking" && `${selectedInterviewer} is speaking...`}
                  {interviewerState === "listening" && `Mic active, listening to you...`}
                  {interviewerState === "thinking" && `${selectedInterviewer} is analyzing answer...`}
                  {interviewerState === "feedback" && `Nodding, constructive processing...`}
                </span>
                
                <div className="flex items-center gap-2">
                  {/* Replay voice button */}
                  <button
                    onClick={handleReplayQuestion}
                    className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                    title="Replay AI Voice Question"
                  >
                    <RotateCcw size={14} />
                  </button>
                  {/* Skip question */}
                  <button
                    onClick={handleSkipQuestion}
                    className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                    title="Skip Question"
                  >
                    <SkipForward size={14} />
                  </button>
                  {/* Mute AI Voice toggle */}
                  <button
                    onClick={toggleMute}
                    className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                    title={isAudioMuted ? "Unmute AI Voice" : "Mute AI Voice"}
                  >
                    {isAudioMuted ? <VolumeX size={14} className="text-rose-400" /> : <Volume2 size={14} />}
                  </button>
                </div>
              </div>

            </div>

            {/* Answer Interface Terminal */}
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-slate-500">
                <span>Your Answer Formulation</span>
                <span>Question {currentQuestionIdx + 1} of {questions.length}</span>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full transition-all duration-350"
                  style={{ width: `${((currentQuestionIdx + 1) / questions.length) * 100}%` }}
                />
              </div>

              {/* Text Input & Mic panel */}
              <div className="flex gap-2">
                
                {/* Micro record button */}
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-all cursor-pointer shrink-0 ${
                    isListening
                      ? "bg-rose-500 border-rose-500 text-white animate-pulse"
                      : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-650 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300"
                  }`}
                  title={isListening ? "Stop Voice Recording" : "Dictate with Speech-to-Text"}
                >
                  {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>

                {/* Textarea answer input */}
                <div className="flex-1 relative">
                  <textarea
                    rows={1}
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    placeholder={isListening ? "Recording your voice... Speak clearly!" : "Type or speak your answer here..."}
                    className="w-full h-11 pl-4 pr-12 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-800 dark:text-slate-200 text-xs font-semibold resize-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmitAnswer();
                      }
                    }}
                  />
                  
                  <button
                    onClick={handleSubmitAnswer}
                    disabled={!answerText.trim() || submittingAnswer}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-indigo-600 hover:text-indigo-500 disabled:opacity-40 transition-all cursor-pointer"
                  >
                    {submittingAnswer ? (
                      <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Send size={16} />
                    )}
                  </button>
                </div>

              </div>

            </div>

          </div>

          {/* RIGHT INTERFACE: Interactive Transcript and feedback pane */}
          <div className="md:col-span-5 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 shadow-sm flex flex-col h-[524px]">
            
            <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider mb-3 border-b border-slate-100 dark:border-slate-800/80 pb-2 flex items-center gap-1.5">
              <Compass size={14} className="text-indigo-500 animate-spin" /> Dynamic Conversation Transcript
            </h3>

            {/* Logs Area */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs">
              
              {chatLog.map((chat, idx) => {
                const isInterviewer = chat.sender === "interviewer";
                return (
                  <div key={idx} className="space-y-1 animate-fadeIn">
                    <div className={`flex items-center gap-1.5 font-bold ${
                      isInterviewer ? "text-indigo-600 dark:text-indigo-400" : "text-slate-650 dark:text-slate-350 justify-end"
                    }`}>
                      {isInterviewer ? (
                        <>
                          <Bot size={13} />
                          <span>{selectedInterviewer}</span>
                        </>
                      ) : (
                        <>
                          <span>You</span>
                          <User size={13} />
                        </>
                      )}
                      <span className="text-[9px] text-slate-400 font-medium font-mono">{chat.timestamp}</span>
                    </div>

                    <div className={`p-3 rounded-xl leading-relaxed text-[11px] font-semibold ${
                      isInterviewer
                        ? "bg-indigo-50/40 dark:bg-indigo-950/20 text-slate-800 dark:text-slate-300 border border-indigo-100/50 dark:border-indigo-900/10"
                        : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 ml-auto max-w-[90%] border border-slate-200/50 dark:border-slate-900"
                    }`}>
                      {chat.text}

                      {/* Display answer scorecard evaluation beneath each response if available */}
                      {chat.feedback && (
                        <div className="mt-2.5 pt-2.5 border-t border-slate-250 dark:border-slate-850/80 space-y-2 text-[10px]">
                          <div className="flex justify-between items-center font-bold">
                            <span className="text-amber-600 dark:text-amber-500 uppercase tracking-widest text-[8px] flex items-center gap-1"><Award size={10} /> Recruiter Scorecard</span>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-black">{chat.feedback.score.toFixed(1)}/10</span>
                          </div>
                          
                          <div className="text-slate-600 dark:text-slate-400 font-semibold space-y-1">
                            <div>
                              <span className="text-green-600 dark:text-green-400 font-bold">✓ Strengths: </span>
                              {chat.feedback.strengths.slice(0, 2).join(", ")}
                            </div>
                            <div>
                              <span className="text-rose-600 dark:text-rose-400 font-bold">✗ Constructive: </span>
                              {chat.feedback.weaknesses.slice(0, 2).join(", ")}
                            </div>
                          </div>
                        </div>
                      )}

                    </div>
                  </div>
                );
              })}

            </div>

            {/* Quick Finalize Action Button if user answers at least 1 question */}
            {chatLog.length > 2 && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-900">
                <button
                  onClick={handleFinalize}
                  disabled={finalizingInterview}
                  className="w-full py-2 bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-600 hover:to-indigo-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  {finalizingInterview ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Compiling Performance Report...
                    </>
                  ) : (
                    <>
                      Compile Evaluation Report <Award size={14} />
                    </>
                  )}
                </button>
              </div>
            )}

          </div>

        </div>
      )}

      {/* ==================== SCREEN 4: DETAILED PERFORMANCE REPORT ==================== */}
      {screen === "report" && report && (
        <div className="space-y-6 animate-fadeIn text-xs text-slate-800 dark:text-slate-300 font-semibold">
          
          {/* Main Scoring Gauge */}
          <div className="p-6 bg-gradient-to-tr from-slate-900 to-indigo-950 text-white rounded-2xl border border-indigo-900 shadow-md flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 -translate-y-1/4 w-[240px] h-[240px] bg-cyan-500/10 blur-[80px] rounded-full pointer-events-none" />
            
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold">Recruiting Board Summary</span>
              <h3 className="text-2xl font-black tracking-tight flex items-center gap-2 text-white">
                Mock Interview Evaluation Complete!
              </h3>
              <p className="text-xs text-slate-400 font-semibold leading-relaxed max-w-md">
                We have compiled the overall analysis evaluating your experience alignment, Star metrics, confidence delivery, and industry keywords.
              </p>
            </div>

            <div className="flex items-center gap-5 shrink-0 bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-sm">
              <div className="w-20 h-20 rounded-full border-4 border-amber-500 flex flex-col items-center justify-center bg-black/25">
                <span className="text-2xl font-black text-amber-500">{(report.overallScore || 0).toFixed(1)}</span>
                <span className="text-[8px] uppercase text-slate-400 font-black">Score</span>
              </div>
              <div>
                <div className="text-[10px] uppercase text-indigo-400 font-bold">Hiring Readiness</div>
                <div className="text-sm font-black text-white mt-0.5">
                  {report.overallScore >= 8.5 ? "★ Highly Competitive" : report.overallScore >= 7.0 ? "★ Job Ready" : "▲ Needs Skill Building"}
                </div>
                <div className="text-[9px] text-slate-400 mt-1 font-semibold">Based on 10 max recruiter score</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Left: Key Strengths and Weaknesses */}
            <div className="md:col-span-2 space-y-4">
              
              {/* Category Scores */}
              <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 shadow-sm space-y-4">
                <h4 className="text-xs font-black uppercase text-slate-900 dark:text-white tracking-widest flex items-center gap-1.5"><Activity size={14} className="text-indigo-500" /> Metric Competency Grades</h4>
                
                <div className="space-y-3">
                  {report.reportData && (() => {
                    try {
                      const data = JSON.parse(report.reportData);
                      const scores = data.categoryScores || {};
                      return Object.entries(scores).map(([category, score]: any) => (
                        <div key={category} className="space-y-1">
                          <div className="flex justify-between text-[11px] font-bold">
                            <span className="text-slate-650 dark:text-slate-400 capitalize">{category.replace("questions", "")}</span>
                            <span className="text-indigo-600 dark:text-indigo-400 font-black">{score.toFixed(1)}/10</span>
                          </div>
                          <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                              style={{ width: `${score * 10}%` }}
                            />
                          </div>
                        </div>
                      ));
                    } catch (e) {
                      return <span className="text-slate-400">Loading metrics...</span>;
                    }
                  })()}
                </div>
              </div>

              {/* Strengths & Weaknesses block */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Strengths */}
                <div className="p-5 bg-green-550/5 border border-green-200 dark:border-green-500/10 rounded-2xl space-y-3 shadow-sm">
                  <h5 className="font-bold text-green-700 dark:text-green-400 flex items-center gap-1.5 uppercase text-[10px] tracking-wider"><CheckCircle size={14} /> Demonstrates Excellence</h5>
                  <ul className="space-y-2 text-[11px] font-semibold text-slate-700 dark:text-slate-350 list-disc pl-4 leading-relaxed">
                    {(() => {
                      try {
                        const data = JSON.parse(report.reportData || "{}");
                        return (data.strengths || ["Exceptional conceptual framing", "Quantified business impact clearly"]).map((item: string, idx: number) => (
                          <li key={idx}>{item}</li>
                        ));
                      } catch (e) {
                        return <li>Analysis pending...</li>;
                      }
                    })()}
                  </ul>
                </div>

                {/* Weaknesses */}
                <div className="p-5 bg-rose-550/5 border border-rose-200 dark:border-rose-500/10 rounded-2xl space-y-3 shadow-sm">
                  <h5 className="font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5 uppercase text-[10px] tracking-wider"><HelpCircle size={14} /> Skill & Delivery Gaps</h5>
                  <ul className="space-y-2 text-[11px] font-semibold text-slate-700 dark:text-slate-350 list-disc pl-4 leading-relaxed">
                    {(() => {
                      try {
                        const data = JSON.parse(report.reportData || "{}");
                        return (data.areasToImprove || ["Study alternative data caching methods", "Integrate automated API validation pipelines"]).map((item: string, idx: number) => (
                          <li key={idx}>{item}</li>
                        ));
                      } catch (e) {
                        return <li>Analysis pending...</li>;
                      }
                    })()}
                  </ul>
                </div>

              </div>

            </div>

            {/* Right: Study Path Recommendations & Actions */}
            <div className="space-y-4">
              
              <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 shadow-sm space-y-4">
                <h4 className="text-xs font-black uppercase text-slate-900 dark:text-white tracking-widest flex items-center gap-1.5"><BookOpen size={14} className="text-amber-500" /> Recommended Study Topics</h4>
                
                <div className="space-y-2.5">
                  {(() => {
                    try {
                      const data = JSON.parse(report.reportData || "{}");
                      const topics = data.learningTopics || [
                        { topic: "System Design Patterns", description: "Deep dive into messaging queues, message buses, and decopled microservices." }
                      ];
                      return topics.map((topic: any, idx: number) => (
                        <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-250/50 dark:border-slate-900 rounded-xl space-y-1">
                          <div className="font-bold text-slate-900 dark:text-white text-xs">{topic.topic}</div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">{topic.description}</p>
                        </div>
                      ));
                    } catch (e) {
                      return <span className="text-slate-400">Loading paths...</span>;
                    }
                  })()}
                </div>
              </div>

              {/* Action items */}
              <div className="space-y-2">
                <button
                  onClick={() => router.push("/dashboard")}
                  className="w-full h-10 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  Return to Dashboard Overview <ArrowRight size={14} />
                </button>
                
                <button
                  onClick={() => setScreen("setup")}
                  className="w-full h-10 border border-slate-200 dark:border-slate-900 text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-950/20 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Practice Again (New parameters)
                </button>
              </div>

            </div>

          </div>

          {/* Deep transcript detail accordion */}
          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-black uppercase text-slate-900 dark:text-white tracking-widest flex items-center gap-1.5"><FileText size={14} className="text-cyan-500" /> Back-And-Forth Conversation Review</h4>
            
            <div className="space-y-4">
              {report.questions.map((q: any) => (
                <div key={q.id} className="p-4 border border-slate-200 dark:border-slate-900 bg-slate-50/40 dark:bg-slate-950/10 rounded-xl space-y-3">
                  
                  {/* Category badge */}
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 font-black">
                      {q.category}
                    </span>
                    {q.answer && (
                      <span className="text-xs font-black text-amber-500">Recruiter Score: {q.answer.score.toFixed(1)}/10</span>
                    )}
                  </div>

                  {/* Question */}
                  <div className="space-y-1">
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold">Interviewer Question</div>
                    <div className="text-[11px] font-bold text-slate-900 dark:text-white">{q.questionText}</div>
                  </div>

                  {/* Answer */}
                  <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-900/80 pt-2">
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold">Your Response</div>
                    <p className="text-[11px] font-medium text-slate-750 dark:text-slate-350 italic">
                      "{q.answer?.answerText || "No answer provided"}"
                    </p>
                  </div>

                  {/* Feedback Details */}
                  {q.answer?.feedbackData && (() => {
                    try {
                      const fdbk = JSON.parse(q.answer.feedbackData);
                      return (
                        <div className="mt-3 p-3 bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-900 rounded-xl space-y-2 text-[10px] font-semibold leading-relaxed">
                          <div>
                            <span className="text-green-600 dark:text-green-400 font-bold uppercase tracking-wider text-[8px] block mb-0.5">Strengths Demonstrated</span>
                            <span className="text-slate-700 dark:text-slate-300">{fdbk.strengths.join(", ")}</span>
                          </div>
                          <div>
                            <span className="text-rose-600 dark:text-rose-400 font-bold uppercase tracking-wider text-[8px] block mb-0.5">Lacking Elements</span>
                            <span className="text-slate-700 dark:text-slate-300">{fdbk.weaknesses.join(", ")}</span>
                          </div>
                          <div>
                            <span className="text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider text-[8px] block mb-0.5">Articulation & Tone Guidance</span>
                            <span className="text-slate-700 dark:text-slate-300">{fdbk.communicationFeedback}</span>
                          </div>
                          <div>
                            <span className="text-amber-600 dark:text-amber-500 font-bold uppercase tracking-wider text-[8px] block mb-0.5">Exemplary Reference STAR Answer</span>
                            <p className="text-slate-750 dark:text-slate-350 bg-slate-50 dark:bg-slate-900 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800/80 italic mt-1 leading-relaxed">
                              "{fdbk.improvedAnswer}"
                            </p>
                          </div>
                        </div>
                      );
                    } catch (e) {
                      return null;
                    }
                  })()}

                </div>
              ))}
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
