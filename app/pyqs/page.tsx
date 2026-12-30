"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MistakeType, PYQQuestion } from "@/lib/core/types";
import { safeArray } from "@/lib/core/utils";
import {
  MISTAKE_TYPE_LABELS,
  diagnoseQuestionTraps,
  calculateEliminationProbability,
  getStoredPYQs,
  mergePYQLists,
  saveUploadedPYQs,
} from "@/lib/study/pyq-client";
import {
  broadcastSyncChange,
  subscribeToSyncChanges,
  pushStateToCloud,
  useCloudSync,
} from "@/lib/sync/sync-engine";
import { sound } from "@/lib/audio/sound-engine";
import dynamic from "next/dynamic";
import AuthGuard from "@/components/auth/AuthGuard";
import AppUniversalHeader from "@/components/AppUniversalHeader";
import PYQStudyReferenceCard from "@/components/pyq/PYQStudyReferenceCard";

const LabLoader = () => (
  <div className="flex items-center justify-center min-h-[320px] rounded-2xl border border-[#D8A63A]/20 bg-black/40 text-sm text-[#D8A63A]/80 animate-pulse">
    Loading interactive lab...
  </div>
);

const NeuralKnowledgeGraph = dynamic(() => import("@/components/NeuralKnowledgeGraph"), { ssr: false, loading: LabLoader });
const HistoryTimeTunnel = dynamic(() => import("@/components/HistoryTimeTunnel"), { ssr: false, loading: LabLoader });
const GeographyGlobe3D = dynamic(() => import("@/components/GeographyGlobe3D"), { ssr: false, loading: LabLoader });
const ConstitutionalAtlas = dynamic(() => import("@/components/ConstitutionalAtlas"), { ssr: false, loading: LabLoader });
const PrelimsEliminationLab = dynamic(() => import("@/components/PrelimsEliminationLab"), { ssr: false, loading: LabLoader });
const ArtCultureMuseum3D = dynamic(() => import("@/components/ArtCultureMuseum3D"), { ssr: false, loading: LabLoader });
const PredictiveForecastEngine = dynamic(() => import("@/components/PredictiveForecastEngine"), { ssr: false, loading: LabLoader });
const MnemonicIndexVault = dynamic(() => import("@/components/MnemonicIndexVault"), { ssr: false, loading: LabLoader });
const ReverseQuestionStudio = dynamic(() => import("@/components/ReverseQuestionStudio"), { ssr: false, loading: LabLoader });
const SpatialMapTrainer = dynamic(() => import("@/components/SpatialMapTrainer"), { ssr: false, loading: LabLoader });
import { UserSessionManager } from "@/lib/core/user-context";
import { dexieDb } from "@/lib/db/dexie";
import { trackActivityEvent } from "@/lib/brain/activity-events";
import { useNotesStore } from "@/store/useNotesStore";
import { createNoteFromPrelimsQuestion, findRelatedNotesForPrelims } from "@/lib/study/notes-engine";
import PrelimsPDFIngestionStudio from "@/components/pyq/PrelimsPDFIngestionStudio";
import PrelimsChapterNavigator from "@/components/pyq/PrelimsChapterNavigator";
import { ALL_TAXONOMY_SUBJECTS } from "@/lib/pyq/taxonomy";

const LOCAL_STORAGE_PROGRESS_KEY = "redroom_pyq_progress";
const LOCAL_STORAGE_ATTEMPTS_KEY = "redroom_pyq_user_attempts";
const LOCAL_STORAGE_BOOKMARKS_KEY = "redroom_pyq_bookmarks";
const LOCAL_STORAGE_STREAK_KEY = "redroom_pyq_streak";

const SUBJECT_LIST = [
  "All Subjects",
  "UPSC CSE Prelims 2025 GS Paper-I",
  "Ancient History",
  "Medieval History",
  "Modern History",
  "Art and Culture",
  "Polity",
  "Indian Economy",
  "Geography",
  "Environment and Ecology",
  "Science and Technology",
  "International Relations and Current Affairs",
  "General Knowledge (1995-2010)",
] as const;

interface QuestionUserAttempt {
  selectedOption: string;
  isRevealed: boolean;
  isCorrect: boolean;
  mistakeType?: MistakeType;
  attemptedAt?: string;
}

const INTERACTIVE_LABS = [
  { id: "constellation", name: "UPSC Universe Constellation", icon: "🌌", desc: "Interactive 3D neural knowledge graph of syllabus nodes" },
  { id: "history_tunnel", name: "History 3D Time Tunnel", icon: "⏳", desc: "Chronological immersive timeline from Ancient to Modern India" },
  { id: "geo_globe", name: "Geography 3D Earth Globe", icon: "🌍", desc: "3D planetary GIS globe with straits, trenches & mineral belts" },
  { id: "polity_3d", name: "Polity 3D Constitution Matrix", icon: "📜", desc: "Articles, Schedules, Amendments & Landmark Judgments atlas" },
  { id: "elimination_lab", name: "Prelims Elimination & Trap Lab", icon: "🎯", desc: "Extreme statements, negative-evidence heuristics & trap radar" },
  { id: "art_culture_3d", name: "3D Art & Culture Museum", icon: "🏺", desc: "Temple architecture, UNESCO sites & sculptural styles" },
  { id: "predictive_forecast", name: "PYQ Predictive Forecast", icon: "🔮", desc: "Probability heatmap and 30-year trend forecasting" },
  { id: "mnemonic_vault", name: "Mnemonic & Index Vault", icon: "🗃️", desc: "High-yield mnemonics, RAMSAR sites & ASEAN tricks" },
  { id: "reverse_question", name: "Reverse Question Studio", icon: "🎲", desc: "Reverse-engineer answer keys into probable Prelims questions" },
  { id: "spatial_map", name: "GIS Spatial Map Trainer", icon: "🗺️", desc: "National parks, river tributaries, mountains & island passes" },
] as const;

type LabId = typeof INTERACTIVE_LABS[number]["id"];

export default function PYQCommandCenter() {
  const router = useRouter();
  const { isSyncing, lastSyncTime, triggerManualSync } = useCloudSync();

  // Core Dataset & User State
  const [questions, setQuestions] = useState<PYQQuestion[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [userAttempts, setUserAttempts] = useState<Record<string, QuestionUserAttempt>>({});
  const [expandedExplanationIds, setExpandedExplanationIds] = useState<Set<string>>(new Set());

  // Primary Navigation Tabs
  const [activeMainTab, setActiveMainTab] = useState<"questions" | "labs">("questions");
  const [activeLabId, setActiveLabId] = useState<LabId | null>(null);

  // View Mode: 'list' | 'daily_challenge' | 'exam_sim'
  const [viewMode, setViewMode] = useState<"list" | "daily_challenge" | "exam_sim">("list");

  // Elimination Mode & Trap States
  const [eliminationMode, setEliminationMode] = useState<boolean>(false);
  const [eliminatedOptions, setEliminatedOptions] = useState<Record<string, string[]>>({});
  const [expandedTraps, setExpandedTraps] = useState<Set<string>>(new Set());

  // Filters
  const [selectedSubject, setSelectedSubject] = useState<string>("All Subjects");
  const [selectedTopic, setSelectedTopic] = useState<string>("All Topics");
  const [selectedYear, setSelectedYear] = useState<string>("All Years");
  const [search, setSearch] = useState<string>("");
  const [importantOnly, setImportantOnly] = useState<boolean>(false);
  const [pendingOnly, setPendingOnly] = useState<boolean>(false);
  const [bookmarksOnly, setBookmarksOnly] = useState<boolean>(false);
  const [isIngestionStudioOpen, setIsIngestionStudioOpen] = useState<boolean>(false);

  // Notes Vault Integration
  const [noteSaveStatus, setNoteSaveStatus] = useState<Record<string, string>>({});
  const { notes: userVaultNotes, addNote: addNoteToVault } = useNotesStore();

  const handleSaveToNotes = async (q: PYQQuestion) => {
    sound.playSelect();
    const strId = String(q.id);
    setNoteSaveStatus((prev) => ({ ...prev, [strId]: "Saving..." }));
    try {
      const partialNote = createNoteFromPrelimsQuestion(q);
      await addNoteToVault(partialNote);
      sound.playVictory();
      setNoteSaveStatus((prev) => ({ ...prev, [strId]: "✓ Saved in Notes" }));
      setTimeout(() => {
        setNoteSaveStatus((prev) => {
          const next = { ...prev };
          delete next[strId];
          return next;
        });
      }, 3500);
    } catch {
      sound.playWrong();
      setNoteSaveStatus((prev) => ({ ...prev, [strId]: "Error Saving" }));
    }
  };

  // Exam Simulation States
  const [examIndex, setExamIndex] = useState<number>(0);
  const [examTimeRemaining, setExamTimeRemaining] = useState<number>(600);
  const [examSubmitted, setExamSubmitted] = useState<boolean>(false);
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});

  // Daily Challenge State
  const [dailyStreak, setDailyStreak] = useState<number>(1);
  const [dailyQuestions, setDailyQuestions] = useState<PYQQuestion[]>([]);
  const [dailyIndex, setDailyIndex] = useState<number>(0);
  const [dailyAnswered, setDailyAnswered] = useState<Record<string, string>>({});

  // Load Saved Attempts & Progress from localStorage
  const loadLocalState = useCallback(() => {
    try {
      const savedProgress = localStorage.getItem(LOCAL_STORAGE_PROGRESS_KEY);
      if (savedProgress) {
        const parsed = JSON.parse(savedProgress);
        if (Array.isArray(parsed)) setCompletedIds(new Set(parsed.map(String)));
      }

      const savedBookmarks = localStorage.getItem(LOCAL_STORAGE_BOOKMARKS_KEY);
      if (savedBookmarks) {
        const parsed = JSON.parse(savedBookmarks);
        if (Array.isArray(parsed)) setBookmarkedIds(new Set(parsed.map(String)));
      }

      const savedAttempts = localStorage.getItem(LOCAL_STORAGE_ATTEMPTS_KEY);
      if (savedAttempts) {
        const parsed = JSON.parse(savedAttempts);
        if (parsed && typeof parsed === "object") setUserAttempts(parsed);
      }

      const savedStreak = localStorage.getItem(LOCAL_STORAGE_STREAK_KEY);
      if (savedStreak) setDailyStreak(parseInt(savedStreak, 10) || 1);

      getStoredPYQs().then((stored) => {
        if (stored && stored.length > 0) {
          setQuestions((prev) => mergePYQLists(prev, stored));
        }
      });
    } catch {}
  }, []);

  // Upload user-provided questions
  const handleUploadJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        alert("Invalid format: expected JSON array of questions.");
        return;
      }
      await saveUploadedPYQs(parsed);
      setQuestions((prev) => mergePYQLists(prev, parsed));
      sound.playVictory();
      alert(`Successfully imported ${parsed.length} authentic questions!`);
    } catch (err: any) {
      sound.playWrong();
      alert(`Upload failed: ${err?.message || "Invalid JSON format"}`);
    }
  };

  // Fetch remote questions from server API and merge any custom browser uploads
  const fetchRemoteQuestions = useCallback(async () => {
    try {
      const res = await fetch("/api/pyq");
      const json = await res.json();
      if (json.success && Array.isArray(json.data?.questions) && json.data.questions.length > 0) {
        const custom = await getStoredPYQs();
        setQuestions(mergePYQLists(json.data.questions, custom));
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadLocalState();
    void fetchRemoteQuestions();

    const unsubscribe = subscribeToSyncChanges((type) => {
      if (type === "pyq" || type === "all") {
        loadLocalState();
      }
    });

    return unsubscribe;
  }, [loadLocalState, fetchRemoteQuestions]);

  // Exam Simulation Timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (viewMode === "exam_sim" && !examSubmitted && examTimeRemaining > 0) {
      timer = setInterval(() => {
        setExamTimeRemaining((prev) => {
          if (prev <= 1) {
            setExamSubmitted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [viewMode, examSubmitted, examTimeRemaining]);

  // Subject Matching Helper for Canonical 11 Subjects & 2025 Paper
  const matchQuestionSubject = useCallback((q: PYQQuestion, targetSub: string): boolean => {
    const target = targetSub.trim().toLowerCase();
    if (target === "all subjects") return true;

    const qSub = (q.subject || "").trim().toLowerCase();
    const qTopic = (q.topic || "").trim().toLowerCase();

    if (target.includes("2025")) {
      return qSub.includes("2025") || String(q.year) === "2025";
    }
    if (target === "ancient history") {
      return qSub === "ancient history" || (qSub.includes("history") && (qTopic.includes("ancient") || qTopic.includes("harappan") || qTopic.includes("vedic") || qTopic.includes("mauryan") || qTopic.includes("gupta") || qTopic.includes("harsha")));
    }
    if (target === "medieval history") {
      return qSub === "medieval history" || (qSub.includes("history") && (qTopic.includes("medieval") || qTopic.includes("sultanate") || qTopic.includes("mughal") || qTopic.includes("vijayanagara") || qTopic.includes("bhakti")));
    }
    if (target === "modern history") {
      return qSub === "modern history" || (qSub.includes("history") && !qSub.includes("ancient") && !qSub.includes("medieval") && !qTopic.includes("ancient") && !qTopic.includes("medieval") && !qTopic.includes("harappan"));
    }
    if (target === "art and culture") {
      return qSub.includes("art") || qSub.includes("culture");
    }
    if (target === "polity") {
      return qSub.includes("polity") || qSub.includes("constitution") || qSub.includes("governance");
    }
    if (target === "indian economy") {
      return qSub.includes("economy") || qSub.includes("economics");
    }
    if (target === "geography") {
      return qSub.includes("geography");
    }
    if (target === "environment and ecology") {
      return qSub.includes("environment") || qSub.includes("ecology");
    }
    if (target === "science and technology") {
      return qSub.includes("science") || qSub.includes("tech");
    }
    if (target.includes("international relations") || target.includes("current affairs")) {
      return qSub.includes("international") || qSub.includes("current affairs") || qSub.includes("ir");
    }
    if (target.includes("general knowledge")) {
      return qSub.includes("general knowledge") || qSub.includes("gk") || (q.year >= 1995 && q.year <= 2010);
    }

    return qSub === target || qSub.includes(target);
  }, []);

  // Dynamic Subject Counts with Robust Normalization
  const subjectCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of SUBJECT_LIST) {
      counts[s] = 0;
    }
    counts["All Subjects"] = questions.length;

    for (const q of questions) {
      for (const s of SUBJECT_LIST) {
        if (s !== "All Subjects" && matchQuestionSubject(q, s)) {
          counts[s] = (counts[s] || 0) + 1;
        }
      }
    }
    return counts;
  }, [questions, matchQuestionSubject]);

  // Available Years
  const availableYears = useMemo(() => {
    const years = Array.from(new Set(questions.map((q) => q.year)));
    return years.sort((a, b) => b - a);
  }, [questions]);

  // Topics for Selected Subject
  const availableTopics = useMemo(() => {
    let filtered = questions;
    if (selectedSubject !== "All Subjects") {
      filtered = questions.filter((q) => matchQuestionSubject(q, selectedSubject));
    }
    const topics = Array.from(new Set(filtered.map((q) => q.topic).filter(Boolean)));
    return ["All Topics", ...topics];
  }, [questions, selectedSubject, matchQuestionSubject]);

  // Filtered Questions Engine
  const filteredQuestions = useMemo(() => {
    const qText = search.trim().toLowerCase();

    return safeArray(questions).filter((q) => {
      const qTopic = (q.topic || "").trim().toLowerCase();

      // 1. Subject Match
      const matchSub = matchQuestionSubject(q, selectedSubject);

      // 2. Topic Match
      const matchTopic =
        selectedTopic === "All Topics" ||
        (q.topic && q.topic.toLowerCase() === selectedTopic.toLowerCase());

      // 3. Year Match
      const matchYr = selectedYear === "All Years" || String(q.year) === selectedYear;

      // 4. Status Flags
      const matchImp = !importantOnly || Boolean(q.important);
      const matchPend = !pendingOnly || !completedIds.has(String(q.id));
      const matchBook = !bookmarksOnly || bookmarkedIds.has(String(q.id));

      // 5. Search query
      const matchSearch =
        !qText ||
        (q.question && q.question.toLowerCase().includes(qText)) ||
        (q.subject && q.subject.toLowerCase().includes(qText)) ||
        (q.topic && q.topic.toLowerCase().includes(qText)) ||
        (q.explanation && q.explanation.toLowerCase().includes(qText));

      return matchSub && matchTopic && matchYr && matchImp && matchPend && matchBook && matchSearch;
    });
  }, [
    questions,
    selectedSubject,
    selectedTopic,
    selectedYear,
    importantOnly,
    pendingOnly,
    bookmarksOnly,
    search,
    completedIds,
    bookmarkedIds,
    matchQuestionSubject,
  ]);

  // Overall Metrics
  const completedCount = useMemo(() => {
    return questions.filter((q) => completedIds.has(String(q.id))).length;
  }, [questions, completedIds]);

  const attemptedCount = useMemo(() => {
    return Object.keys(userAttempts).length;
  }, [userAttempts]);

  const correctAttemptsCount = useMemo(() => {
    return Object.values(userAttempts).filter((a) => a.isCorrect).length;
  }, [userAttempts]);

  const accuracyRate = attemptedCount > 0 ? Math.round((correctAttemptsCount / attemptedCount) * 100) : 0;
  const progressPercent = questions.length > 0 ? Math.round((completedCount / questions.length) * 100) : 0;

  // Change Subject Filter Cleanly
  const handleSelectSubject = (sub: string) => {
    setSelectedSubject(sub);
    setSelectedTopic("All Topics");
    setSelectedYear("All Years");
    setSearch("");
    setImportantOnly(false);
    setPendingOnly(false);
    setBookmarksOnly(false);
  };

  // Toggle Marked Completed Status
  const handleToggleCompleted = (qId: number | string) => {
    const strId = String(qId);
    const next = new Set(completedIds);
    const isNowDone = !next.has(strId);

    if (isNowDone) next.add(strId);
    else next.delete(strId);

    setCompletedIds(next);

    try {
      localStorage.setItem(LOCAL_STORAGE_PROGRESS_KEY, JSON.stringify(Array.from(next)));
    } catch {}

    broadcastSyncChange("pyq");
    void pushStateToCloud();

    void fetch("/api/pyq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pyqId: strId,
        selectedOption: userAttempts[strId]?.selectedOption || "A",
        isCorrect: isNowDone,
      }),
    }).catch(() => {});
  };

  // Toggle Bookmark
  const handleToggleBookmark = (qId: number | string) => {
    const strId = String(qId);
    const next = new Set(bookmarkedIds);
    if (next.has(strId)) next.delete(strId);
    else next.add(strId);

    setBookmarkedIds(next);
    try {
      localStorage.setItem(LOCAL_STORAGE_BOOKMARKS_KEY, JSON.stringify(Array.from(next)));
    } catch {}
  };

  // Handle Option Click
  const handleSelectOption = (question: PYQQuestion, optionId: string) => {
    const strId = String(question.id);
    const isCorrect = optionId === question.correctAnswer;
    const activeUser = UserSessionManager.getActiveUser();

    const newAttempt: QuestionUserAttempt = {
      selectedOption: optionId,
      isRevealed: true,
      isCorrect,
      mistakeType: userAttempts[strId]?.mistakeType,
      attemptedAt: new Date().toISOString(),
    };

    const nextAttempts = { ...userAttempts, [strId]: newAttempt };
    setUserAttempts(nextAttempts);

    if (isCorrect) {
      sound.playCorrect();
      void trackActivityEvent("PYQ_CORRECT", {
        questionId: question.id,
        subject: question.subject,
        topic: question.topic,
        selectedOption: optionId,
        year: question.year,
      });

      if (!completedIds.has(strId)) {
        const nextDone = new Set(completedIds);
        nextDone.add(strId);
        setCompletedIds(nextDone);
        try {
          localStorage.setItem(LOCAL_STORAGE_PROGRESS_KEY, JSON.stringify(Array.from(nextDone)));
          void dexieDb.pyq_progress.put({
            id: strId,
            userId: activeUser?.id || "local-user",
            pyqId: Number(question.id) || 1,
            completed: true,
            isCorrect: true,
            updatedAt: new Date().toISOString(),
          } as any);
        } catch {}
        broadcastSyncChange("pyq");
        void pushStateToCloud();
      }
    } else {
      sound.playWrong();
      void trackActivityEvent("PYQ_INCORRECT", {
        questionId: question.id,
        subject: question.subject,
        topic: question.topic,
        selectedOption: optionId,
        correctOption: question.correctAnswer,
        year: question.year,
      });
      void trackActivityEvent("MISTAKE_LOGGED", {
        questionId: question.id,
        subject: question.subject,
        topic: question.topic,
        trapType: (question as any).trapType || question.difficulty || "CONCEPT_TRAP",
        year: question.year,
      });
    }

    void trackActivityEvent("PYQ_ATTEMPTED", {
      questionId: question.id,
      subject: question.subject,
      topic: question.topic,
      isCorrect,
      selectedOption: optionId,
      correctOption: question.correctAnswer,
      year: question.year,
    });

    try {
      localStorage.setItem(LOCAL_STORAGE_ATTEMPTS_KEY, JSON.stringify(nextAttempts));
    } catch {}

    void fetch("/api/pyq", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      body: JSON.stringify({
        pyqId: strId,
        selectedOption: optionId,
        isCorrect,
      }),
    }).catch(() => {});
  };

  // Toggle Explanation Reveal
  const handleToggleExplanation = (qId: number | string) => {
    const strId = String(qId);
    const next = new Set(expandedExplanationIds);
    if (next.has(strId)) next.delete(strId);
    else next.add(strId);
    setExpandedExplanationIds(next);
  };

  // Tag Mistake Type
  const handleTagMistake = (qId: number | string, mType: MistakeType) => {
    const strId = String(qId);
    const existing = userAttempts[strId];
    if (!existing) return;

    const updated: QuestionUserAttempt = { ...existing, mistakeType: mType };
    const nextAttempts = { ...userAttempts, [strId]: updated };
    setUserAttempts(nextAttempts);

    try {
      localStorage.setItem(LOCAL_STORAGE_ATTEMPTS_KEY, JSON.stringify(nextAttempts));
    } catch {}

    void fetch("/api/pyq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pyqId: strId,
        selectedOption: existing.selectedOption,
        isCorrect: false,
        mistakeType: mType,
      }),
    }).catch(() => {});
  };

  // Toggle Strike Elimination on an Option
  const handleToggleOptionElimination = (qId: number | string, optId: string) => {
    const strId = String(qId);
    const currentList = eliminatedOptions[strId] || [];
    const isEliminated = currentList.includes(optId);

    const updated = isEliminated
      ? currentList.filter((id) => id !== optId)
      : [...currentList, optId];

    setEliminatedOptions((prev) => ({ ...prev, [strId]: updated }));
  };

  // Toggle Trap Analysis Card
  const handleToggleTrapCard = (qId: number | string) => {
    const strId = String(qId);
    setExpandedTraps((prev) => {
      const next = new Set(prev);
      if (next.has(strId)) next.delete(strId);
      else next.add(strId);
      return next;
    });
  };

  // Select Option in Daily Sprint
  const handleSelectDailyOption = (q: PYQQuestion, optId: string) => {
    const strId = String(q.id);
    setDailyAnswered((prev) => ({ ...prev, [strId]: optId }));
    const isRight = optId === q.correctAnswer;
    if (isRight) {
      sound.playCorrect();
    } else {
      sound.playWrong();
    }
  };

  // Start Daily 5-MCQ Challenge
  const handleStartDailyChallenge = () => {
    if (questions.length === 0) return;
    const shuffled = [...questions].sort(() => 0.5 - Math.random()).slice(0, 5);
    setDailyQuestions(shuffled);
    setDailyIndex(0);
    setDailyAnswered({});
    setViewMode("daily_challenge");
  };

  // Start Timed Exam Sim
  const handleStartExamSim = () => {
    const sampleSet = filteredQuestions.length > 0 ? filteredQuestions.slice(0, 20) : questions.slice(0, 20);
    setExamIndex(0);
    setExamAnswers({});
    setExamSubmitted(false);
    setExamTimeRemaining(sampleSet.length * 60);
    setViewMode("exam_sim");
  };

  // ==========================================================================
  // VIEW: DAILY 5-MCQ CHALLENGE MODE
  // ==========================================================================
  if (viewMode === "daily_challenge" && dailyQuestions.length > 0) {
    const currentQ = dailyQuestions[dailyIndex];
    const strId = String(currentQ.id);
    const chosenOption = dailyAnswered[strId];
    const isAnswered = Boolean(chosenOption);
    const isCorrect = chosenOption === currentQ.correctAnswer;
    const completedDailyCount = Object.keys(dailyAnswered).length;

    return (
      <AuthGuard allowGuest>
        <main className="min-h-screen bg-[#050505] text-white">
          <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setViewMode("list")}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-xs text-white/70 hover:bg-white/10 hover:text-white"
                >
                  ← Exit Daily
                </button>
                <h1 className="font-mono text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                  Prelims 5-MCQ Sprint
                </h1>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs text-[#F4C95D]">
                <span>🔥 {dailyStreak} Day Streak</span>
              </div>
            </div>

            {/* Daily Progress Dots */}
            <div className="my-6 flex items-center justify-between gap-2">
              {dailyQuestions.map((_, idx) => {
                const isCur = idx === dailyIndex;
                const isDone = Boolean(dailyAnswered[String(dailyQuestions[idx].id)]);
                return (
                  <div
                    key={idx}
                    className={`h-2 flex-1 rounded-full transition-all ${
                      isCur
                        ? "bg-[#D8A63A] ring-2 ring-[#D8A63A]/40"
                        : isDone
                        ? "bg-emerald-500"
                        : "bg-white/10"
                    }`}
                  />
                );
              })}
            </div>

            {/* Question Card */}
            <article className="rounded-3xl border border-white/10 bg-[#0d0d0d] p-6 sm:p-8 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="rounded-full bg-[#D8A63A]/20 px-3 py-1 font-mono text-[10px] font-bold text-[#F4C95D]">
                  {currentQ.subject} · {currentQ.year}
                </span>
                <span className="text-xs font-semibold text-white/40">{currentQ.topic}</span>
              </div>

              <p className="mt-6 text-base font-semibold leading-relaxed text-white/95 sm:text-lg">
                {currentQ.question}
              </p>

              <div className="mt-6 space-y-3">
                {safeArray(currentQ.options).map((opt) => {
                  const isSelected = chosenOption === opt.id;
                  const isRight = currentQ.correctAnswer === opt.id;

                  let optClass = "border-white/10 bg-white/5 hover:border-[#D8A63A]/50 hover:bg-white/10 text-white/90";
                  if (isAnswered) {
                    if (isRight) {
                      optClass = "border-emerald-500 bg-emerald-500/20 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.25)]";
                    } else if (isSelected && !isRight) {
                      optClass = "border-red-500 bg-red-500/20 text-red-200";
                    } else {
                      optClass = "border-white/5 bg-white/[0.02] text-white/40 opacity-60";
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      disabled={isAnswered}
                      onClick={() => handleSelectDailyOption(currentQ, opt.id)}
                      className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition ${optClass}`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/20 font-mono text-xs font-bold uppercase">
                        {opt.id}
                      </span>
                      <span className="text-xs sm:text-sm font-medium leading-relaxed">
                        {opt.text}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Explanation Reveal */}
              {isAnswered && (
                <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-5 animate-fadeIn">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-bold">
                      {isCorrect ? "✓ Correct Deduction" : "✕ Trap Triggered"}
                    </span>
                  </div>
                  {currentQ.explanation?.trim() ? (
                    <p className="mt-2 text-xs leading-relaxed text-emerald-200/90 font-sans">
                      {currentQ.explanation}
                    </p>
                  ) : (
                    <PYQStudyReferenceCard
                      subject={currentQ.subject}
                      topic={currentQ.topic}
                      correctAnswer={currentQ.correctAnswer}
                    />
                  )}
                </div>
              )}

              {/* Bottom Nav */}
              <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
                <button
                  disabled={dailyIndex === 0}
                  onClick={() => setDailyIndex((i) => i - 1)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-xs font-bold text-white/70 hover:bg-white/5 disabled:opacity-30"
                >
                  ← Prev
                </button>

                {dailyIndex < dailyQuestions.length - 1 ? (
                  <button
                    disabled={!isAnswered}
                    onClick={() => setDailyIndex((i) => i + 1)}
                    className="rounded-xl bg-[#D8A63A] px-6 py-2 text-xs font-black text-black hover:bg-[#F4C95D] disabled:opacity-30"
                  >
                    Next Question →
                  </button>
                ) : (
                  <button
                    disabled={completedDailyCount < 5}
                    onClick={() => {
                      const newStreak = dailyStreak + 1;
                      setDailyStreak(newStreak);
                      try {
                        localStorage.setItem(LOCAL_STORAGE_STREAK_KEY, String(newStreak));
                      } catch {}
                      setViewMode("list");
                    }}
                    className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg"
                  >
                    Complete Challenge (+5 XP) ✓
                  </button>
                )}
              </div>
            </article>
          </div>
        </main>
      </AuthGuard>
    );
  }

  // ==========================================================================
  // VIEW: TIMED EXAM SIMULATION MODE
  // ==========================================================================
  if (viewMode === "exam_sim") {
    const examQuestions = filteredQuestions.length > 0 ? filteredQuestions.slice(0, 20) : questions.slice(0, 20);
    const currentQ = examQuestions[examIndex];
    const strId = String(currentQ.id);

    const minutes = Math.floor(examTimeRemaining / 60);
    const seconds = examTimeRemaining % 60;

    const totalAttemptedInExam = Object.keys(examAnswers).length;
    let score = 0;
    let correctCount = 0;
    let wrongCount = 0;

    if (examSubmitted) {
      for (const q of examQuestions) {
        const chosen = examAnswers[String(q.id)];
        if (chosen) {
          if (chosen === q.correctAnswer) {
            score += 2.0;
            correctCount++;
          } else {
            score -= 0.66;
            wrongCount++;
          }
        }
      }
    }

    return (
      <AuthGuard allowGuest>
        <main className="min-h-screen bg-[#050505] text-white">
          <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setViewMode("list")}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-[#F4C95D] hover:bg-white/10 hover:text-white"
                >
                  ← Exit Exam
                </button>
                <span className="font-bold text-sm">🎯 UPSC Prelims Mock Simulation</span>
              </div>

              <div className="flex items-center gap-4">
                <div
                  className={`flex items-center gap-2 rounded-xl px-4 py-1.5 font-mono text-sm font-black ${
                    examTimeRemaining < 120
                      ? "bg-red-500/20 text-red-300 border border-red-500/40 animate-pulse"
                      : "bg-[#D8A63A]/20 text-[#F4C95D] border border-[#D8A63A]/30"
                  }`}
                >
                  <span>⏱️</span>
                  <span>
                    {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
                  </span>
                </div>

                {!examSubmitted ? (
                  <button
                    onClick={() => setExamSubmitted(true)}
                    className="rounded-xl bg-red-600 px-4 py-1.5 text-xs font-bold text-white shadow hover:bg-red-500"
                  >
                    Submit Test
                  </button>
                ) : (
                  <div className="flex items-center gap-3 text-xs font-mono">
                    <span className="text-emerald-400 font-bold">Score: {score.toFixed(2)} / {(examQuestions.length * 2).toFixed(2)}</span>
                    <span className="text-white/60">({correctCount} Correct, {wrongCount} Wrong)</span>
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
              <article className="rounded-3xl border border-white/10 bg-[#0d0d0d] p-6 sm:p-8">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="font-mono text-xs font-bold text-[#D8A63A]">
                    Question {examIndex + 1} of {examQuestions.length}
                  </span>
                  <span className="text-white/40">{currentQ.subject} · {currentQ.year}</span>
                </div>

                <p className="mt-6 text-base font-semibold leading-relaxed sm:text-lg">
                  {currentQ.question}
                </p>

                <div className="mt-6 space-y-3">
                  {safeArray(currentQ.options).map((opt) => {
                    const isSelected = examAnswers[strId] === opt.id;
                    const isRight = currentQ.correctAnswer === opt.id;

                    let optClass = "border-white/10 bg-white/5 hover:border-[#D8A63A]/50";
                    if (examSubmitted) {
                      if (isRight) optClass = "border-emerald-500 bg-emerald-500/20 text-emerald-200";
                      else if (isSelected && !isRight) optClass = "border-red-500 bg-red-500/20 text-red-200";
                      else optClass = "border-white/5 bg-white/[0.02] text-white/40";
                    } else if (isSelected) {
                      optClass = "border-[#D8A63A] bg-[#D8A63A]/20 text-white shadow-lg shadow-[#D8A63A]/20";
                    }

                    return (
                      <button
                        key={opt.id}
                        disabled={examSubmitted}
                        onClick={() => setExamAnswers((prev) => ({ ...prev, [strId]: opt.id }))}
                        className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all ${optClass}`}
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-white/10 text-xs font-bold">
                          {opt.id}
                        </span>
                        <span className="pt-0.5 text-sm sm:text-base">{opt.text}</span>
                      </button>
                    );
                  })}
                </div>

                {examSubmitted && (
                  <div className="mt-6 rounded-2xl border border-[#D8A63A]/30 bg-[#D8A63A]/10 p-5 text-xs sm:text-sm leading-relaxed">
                    <p className="font-bold text-[#F4C95D]">Official UPSC Key: {currentQ.correctAnswer}</p>
                    {currentQ.explanation?.trim() ? (
                      <p className="mt-2 text-white/90">{currentQ.explanation}</p>
                    ) : (
                      <PYQStudyReferenceCard
                        subject={currentQ.subject}
                        topic={currentQ.topic}
                        correctAnswer={currentQ.correctAnswer}
                      />
                    )}
                  </div>
                )}

                <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
                  <button
                    disabled={examIndex === 0}
                    onClick={() => setExamIndex((i) => i - 1)}
                    className="rounded-xl border border-white/10 px-4 py-2 text-xs font-bold disabled:opacity-30"
                  >
                    ← Prev
                  </button>
                  <button
                    disabled={examIndex === examQuestions.length - 1}
                    onClick={() => setExamIndex((i) => i + 1)}
                    className="rounded-xl bg-[#D8A63A] px-6 py-2 text-xs font-bold text-black hover:bg-[#F4C95D] disabled:opacity-30"
                  >
                    Next →
                  </button>
                </div>
              </article>

              <aside className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 h-fit">
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/50">Question Palette</h3>
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {examQuestions.map((q, idx) => {
                    const isAns = Boolean(examAnswers[String(q.id)]);
                    const isCur = examIndex === idx;

                    let palStyle = "border-white/10 bg-white/5 text-white/60";
                    if (isCur) palStyle = "border-[#D8A63A] bg-[#D8A63A] text-black font-bold ring-2 ring-[#D8A63A]/50";
                    else if (isAns) palStyle = "border-emerald-500/40 bg-emerald-500/20 text-emerald-300 font-bold";

                    return (
                      <button
                        key={q.id}
                        onClick={() => setExamIndex(idx)}
                        className={`h-9 rounded-xl border text-xs transition hover:scale-105 ${palStyle}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 border-t border-white/10 pt-4 text-[11px] text-white/50 space-y-1">
                  <p>• Attempted: <strong className="text-emerald-400">{totalAttemptedInExam}</strong></p>
                  <p>• Unanswered: <strong className="text-white/80">{examQuestions.length - totalAttemptedInExam}</strong></p>
                </div>
              </aside>
            </div>
          </div>
        </main>
      </AuthGuard>
    );
  }

  // ==========================================================================
  // VIEW: MAIN PYQ ARCHIVE COMMAND CENTRE
  // ==========================================================================
  return (
    <AuthGuard allowGuest>
      <main className="min-h-screen bg-[#050505] text-[#F5F5F5] font-sans selection:bg-[#D8A63A] selection:text-black">
        {/* UNIVERSAL LUXURY HUD HEADER */}
        <AppUniversalHeader moduleName="Prelims PYQs Archive" moduleBadge="2013-2025 VAULT" />

        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          {/* HERO SUMMARY */}
          <section className="mb-6 grid gap-4 lg:grid-cols-[1fr_360px]">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-[#F4C95D]">
                UPSC HAS BEEN LEAVING CLUES FOR YEARS
              </p>
              <h2 className="mt-1 text-2xl font-black md:text-3xl text-white">
                Civil Services Prelims Master Archive
              </h2>
              <p className="mt-1 text-xs text-[#8C8C8C] leading-relaxed max-w-2xl font-sans">
                Authentic UPSC questions mapped to standard NCERT & reference sources. Test yourself with instant inline option checking, strike elimination, mistake tracking, and official explanations.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-4 flex flex-col justify-between shadow-xl">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold uppercase tracking-wider text-white/60">Preparation Momentum</span>
                <span className="font-black text-[#F4C95D]">{progressPercent}% Journey Solved</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#D8A63A] to-[#F4C95D] transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-white/50">
                <span>Solved: <strong className="text-white">{completedCount}</strong> / {questions.length}</span>
                <span>Accuracy: <strong className="text-emerald-400">{accuracyRate}%</strong></span>
                <span>Streak: <strong className="text-amber-300">🔥 {dailyStreak}d</strong></span>
              </div>
            </div>
          </section>

          {/* PRIMARY SECTION SELECTOR: QUESTION MATRIX VS 3D LABS */}
          <section className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8A63A]/30 bg-[#0d0d0d] p-1.5 shadow-xl">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  sound.playHover();
                  setActiveMainTab("questions");
                  setActiveLabId(null);
                }}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-xs font-bold transition ${
                  activeMainTab === "questions"
                    ? "border border-[#D8A63A] bg-[#D8A63A] text-black font-black shadow-[0_0_15px_rgba(216,166,58,0.4)]"
                    : "text-[#8C8C8C] hover:text-white"
                }`}
              >
                <span>📚</span>
                <span>Questions Matrix ({filteredQuestions.length})</span>
              </button>

              <button
                onClick={() => {
                  sound.playHover();
                  setActiveMainTab("labs");
                }}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-xs font-bold transition ${
                  activeMainTab === "labs"
                    ? "border border-[#D8A63A] bg-[#D8A63A] text-black font-black shadow-[0_0_15px_rgba(216,166,58,0.4)]"
                    : "text-[#8C8C8C] hover:text-white"
                }`}
              >
                <span>🧪</span>
                <span>3D Visual Labs & Tools (10)</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  sound.playSelect();
                  setIsIngestionStudioOpen(true);
                }}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D8A63A] to-[#F4C95D] px-3.5 py-1.5 font-mono text-xs font-black text-black shadow-lg hover:shadow-[0_0_15px_rgba(216,166,58,0.5)] transition"
              >
                <span>📥</span>
                <span>Ingest PDF / Questions</span>
              </button>

              {activeMainTab === "labs" && activeLabId && (
                <button
                  onClick={() => setActiveLabId(null)}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-xs text-white/70 hover:bg-white/10 hover:text-white"
                >
                  ← Back to Labs Gallery
                </button>
              )}
            </div>
          </section>

          {/* 3D LABS VIEW */}
          {activeMainTab === "labs" && (
            <div className="mb-8">
              {activeLabId ? (
                <div className="space-y-4 animate-fadeIn">
                  {/* Selected Lab Host */}
                  {activeLabId === "constellation" && (
                    <NeuralKnowledgeGraph
                      activeSubject={selectedSubject}
                      onSelectSubject={(subj) => {
                        handleSelectSubject(subj);
                        setActiveMainTab("questions");
                      }}
                    />
                  )}
                  {activeLabId === "history_tunnel" && <HistoryTimeTunnel />}
                  {activeLabId === "geo_globe" && <GeographyGlobe3D />}
                  {activeLabId === "polity_3d" && <ConstitutionalAtlas />}
                  {activeLabId === "elimination_lab" && <PrelimsEliminationLab />}
                  {activeLabId === "art_culture_3d" && <ArtCultureMuseum3D />}
                  {activeLabId === "predictive_forecast" && <PredictiveForecastEngine />}
                  {activeLabId === "mnemonic_vault" && <MnemonicIndexVault />}
                  {activeLabId === "reverse_question" && <ReverseQuestionStudio />}
                  {activeLabId === "spatial_map" && <SpatialMapTrainer />}
                </div>
              ) : (
                /* Labs Gallery Grid */
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {INTERACTIVE_LABS.map((lab) => (
                    <div
                      key={lab.id}
                      onClick={() => {
                        sound.playClick();
                        setActiveLabId(lab.id);
                      }}
                      className="group flex flex-col justify-between rounded-3xl border border-white/10 bg-[#0d0d0d] p-5 transition hover:border-[#D8A63A]/50 hover:bg-white/[0.02] cursor-pointer shadow-lg"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#D8A63A]/10 border border-[#D8A63A]/30 text-xl group-hover:scale-110 transition">
                            {lab.icon}
                          </span>
                          <span className="font-mono text-[10px] font-bold text-[#D8A63A] opacity-80 uppercase">
                            LAUNCH LAB →
                          </span>
                        </div>
                        <h3 className="font-mono text-sm font-bold text-white group-hover:text-[#F4C95D] transition">
                          {lab.name}
                        </h3>
                        <p className="mt-1.5 text-xs text-[#8C8C8C] leading-relaxed">
                          {lab.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MAIN QUESTIONS MATRIX VIEW */}
          {activeMainTab === "questions" && (
            <div>
              {/* SUBJECT FILTER PILLS */}
              <section className="mb-4 flex flex-wrap gap-2">
                {SUBJECT_LIST.map((sub) => {
                  const count = subjectCounts[sub] || 0;
                  const isSelected = selectedSubject === sub;

                  return (
                    <button
                      key={sub}
                      onClick={() => handleSelectSubject(sub)}
                      className={`flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-xs font-bold transition-all ${
                        isSelected
                          ? "border border-[#D8A63A] bg-[#D8A63A] text-black shadow-[0_0_15px_rgba(216,166,58,0.3)] font-black scale-[1.02]"
                          : "border border-white/10 bg-[#0d0d0d] text-white/60 hover:border-white/30 hover:text-white"
                      }`}
                    >
                      <span>{sub}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                          isSelected ? "bg-black/30 text-white" : "bg-white/10 text-white/50"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </section>

              {/* 126-CHAPTER COMPENDIUM & NAVIGATOR */}
              {selectedSubject !== "All Subjects" && (
                <PrelimsChapterNavigator
                  selectedSubject={selectedSubject}
                  selectedTopic={selectedTopic}
                  onSelectTopic={setSelectedTopic}
                  onSelectSubject={handleSelectSubject}
                  questions={questions}
                  completedIds={completedIds}
                />
              )}

              {/* TOPIC CHIPS IF FILTERED */}
              {availableTopics.length > 2 && (
                <section className="mb-4 flex items-center gap-2 overflow-x-auto pb-1 text-xs font-mono">
                  <span className="shrink-0 text-[11px] font-bold uppercase text-white/40">Topic:</span>
                  {availableTopics.map((top) => (
                    <button
                      key={top}
                      onClick={() => setSelectedTopic(top)}
                      className={`shrink-0 rounded-lg px-2.5 py-1 transition ${
                        selectedTopic === top
                          ? "bg-[#D8A63A] text-black font-bold"
                          : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {top}
                    </button>
                  ))}
                </section>
              )}

              {/* SEARCH & SECONDARY CONTROLS */}
              <section className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.02] p-3">
                <input
                  type="text"
                  placeholder="Search questions, articles, acts, concepts..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 min-w-[200px] rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-xs text-white outline-none placeholder:text-white/30 focus:border-[#D8A63A]"
                />

                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="rounded-xl border border-white/10 bg-[#0d0d0d] px-3 py-2 text-xs font-semibold text-white outline-none focus:border-[#D8A63A]"
                >
                  <option value="All Years">All Years ({availableYears.length})</option>
                  {availableYears.map((yr) => (
                    <option key={yr} value={String(yr)}>
                      {yr} ({questions.filter((q) => q.year === yr).length})
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => setImportantOnly((v) => !v)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition font-mono ${
                    importantOnly
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                      : "bg-white/5 text-white/50 hover:bg-white/10"
                  }`}
                >
                  ⭐ High-Yield
                </button>

                <button
                  onClick={() => setPendingOnly((v) => !v)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition font-mono ${
                    pendingOnly
                      ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                      : "bg-white/5 text-white/50 hover:bg-white/10"
                  }`}
                >
                  ⏳ Unsolved ({filteredQuestions.filter((q) => !completedIds.has(String(q.id))).length})
                </button>

                <button
                  onClick={() => setBookmarksOnly((v) => !v)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition font-mono ${
                    bookmarksOnly
                      ? "bg-[#D8A63A]/20 text-[#F4C95D] border border-[#D8A63A]/40"
                      : "bg-white/5 text-white/50 hover:bg-white/10"
                  }`}
                >
                  🔖 Bookmarked ({bookmarkedIds.size})
                </button>

                <button
                  onClick={() => setEliminationMode((v) => !v)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition font-mono ${
                    eliminationMode
                      ? "bg-pink-500/30 text-pink-300 border border-pink-500/50 shadow-lg shadow-pink-900/40"
                      : "bg-white/5 text-white/50 hover:bg-white/10"
                  }`}
                  title="Toggle Option Elimination & Trap Analysis HUD"
                >
                  ✂ Strike Elimination {eliminationMode ? "ON" : "OFF"}
                </button>
              </section>

              {/* QUESTIONS LIST */}
              {questions.length === 0 ? (
                <div className="rounded-3xl border-2 border-dashed border-[#D8A63A]/40 bg-[#0d0d0d] p-10 text-center space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D8A63A]/10 text-3xl border border-[#D8A63A]/20">
                    📤
                  </div>
                  <h3 className="text-xl font-bold text-white">Upload Your UPSC Prelims Question Bank</h3>
                  <p className="text-xs text-white/60 max-w-md mx-auto leading-relaxed">
                    Upload your authentic UPSC question bank in JSON format to activate the Prelims Command Center with live strike elimination, trap heuristics, and active recall.
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-3">
                    <label className="cursor-pointer rounded-2xl bg-[#D8A63A] hover:bg-[#F4C95D] px-6 py-3 font-mono text-xs font-black text-black shadow-xl transition inline-flex items-center gap-2">
                      <span>📁 Select Question Bank (JSON)</span>
                      <input
                        type="file"
                        accept=".json"
                        className="hidden"
                        onChange={handleUploadJson}
                      />
                    </label>
                  </div>
                  <div className="text-left rounded-2xl bg-black/40 border border-white/5 p-4 max-w-lg mx-auto text-[11px] font-mono text-white/50 space-y-1">
                    <p className="font-bold text-white/80">Expected Question Object Schema:</p>
                    <pre className="overflow-x-auto text-[10px] text-amber-300">
{`[{
  "id": "UPSC-2024-POL-01",
  "year": 2024,
  "subject": "Polity",
  "topic": "Fundamental Rights",
  "question": "Consider the following statements...",
  "options": [
    { "id": "A", "text": "Statement 1 only" },
    { "id": "B", "text": "Statement 2 only" }
  ],
  "correctAnswer": "A",
  "explanation": "..."
}]`}
                    </pre>
                  </div>
                </div>
              ) : filteredQuestions.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-12 text-center">
                  <span className="text-3xl">🔍</span>
                  <p className="mt-3 text-base font-bold">No questions found for current filters</p>
                  <p className="mt-1 text-xs text-white/40">Try selecting another subject or resetting filters.</p>
                  <button
                    onClick={() => handleSelectSubject("All Subjects")}
                    className="mt-4 rounded-xl bg-[#D8A63A] px-4 py-2 text-xs font-bold text-black hover:bg-[#F4C95D]"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredQuestions.map((q, index) => {
                    const strId = String(q.id);
                    const isDone = completedIds.has(strId);
                    const isBookmarked = bookmarkedIds.has(strId);
                    const attempt = userAttempts[strId];
                    const hasAttempted = Boolean(attempt?.isRevealed);
                    const isCorrect = attempt?.selectedOption === q.correctAnswer;
                    const isExpanded = expandedExplanationIds.has(strId) || hasAttempted;

                    const qEliminated = new Set(eliminatedOptions[strId] || []);
                    const elimState = calculateEliminationProbability(qEliminated, safeArray(q.options).length);
                    const trapInfo = diagnoseQuestionTraps(q);
                    const isTrapExpanded = expandedTraps.has(strId);

                    return (
                      <article
                        key={`pyq-card-${strId}-${index}`}
                        className={`rounded-2xl border p-5 transition-all ${
                          isDone
                            ? "border-emerald-500/30 bg-emerald-500/[0.02]"
                            : "border-white/10 bg-[#0a0a0a] hover:border-[#D8A63A]/40"
                        }`}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex items-start gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-xs font-black font-mono text-[#F4C95D]">
                              {index + 1}
                            </span>
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5 font-mono">
                                <span className="rounded-full bg-[#D8A63A]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#F4C95D] border border-[#D8A63A]/30">
                                  {q.subject}
                                </span>
                                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/80">
                                  {q.year}
                                </span>
                                {q.topic && (
                                  <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-white/50">
                                    {q.topic}
                                  </span>
                                )}
                                {q.important && (
                                  <span className="text-[10px] font-bold text-amber-300">⭐ High Yield</span>
                                )}
                                {trapInfo.hasTrap && (
                                  <button
                                    onClick={() => handleToggleTrapCard(q.id)}
                                    className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 transition"
                                  >
                                    ⚠️ {trapInfo.label} {isTrapExpanded ? "▲" : "▼"}
                                  </button>
                                )}
                                {isDone && (
                                  <span className="text-[10px] font-bold text-emerald-400">✓ Solved</span>
                                )}
                              </div>

                              <h3 className="mt-2.5 text-sm font-semibold leading-relaxed text-white/95 sm:text-base font-sans">
                                {q.question}
                              </h3>

                              {/* LINKED USER NOTES PREVIEW CHIPS */}
                              {(() => {
                                const linkedNotes = findRelatedNotesForPrelims(q, userVaultNotes, 2);
                                if (linkedNotes.length === 0) return null;
                                return (
                                  <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                                    <span className="text-[#8C8C8C]">🔗 Linked Notes:</span>
                                    {linkedNotes.map(({ note: n }) => (
                                      <button
                                        key={n.id}
                                        onClick={() => router.push("/notes")}
                                        className="rounded bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 text-purple-300 hover:bg-purple-500/20 transition cursor-pointer"
                                      >
                                        {n.title.length > 28 ? `${n.title.slice(0, 28)}...` : n.title}
                                      </button>
                                    ))}
                                  </div>
                                );
                              })()}
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-2 self-end sm:self-start">
                            {/* SAVE QUESTION AS STRUCTURED NOTE */}
                            <button
                              onClick={() => handleSaveToNotes(q)}
                              title="Save question, analysis & traps directly to Notes Vault"
                              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold font-mono transition flex items-center gap-1 cursor-pointer ${
                                noteSaveStatus[strId]
                                  ? "border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold"
                                  : "border-purple-500/30 bg-purple-500/10 text-purple-300 hover:bg-purple-500/20"
                              }`}
                            >
                              <span>📝</span>
                              <span>{noteSaveStatus[strId] || "Save to Notes"}</span>
                            </button>

                            <button
                              onClick={() => handleToggleBookmark(q.id)}
                              title={isBookmarked ? "Remove Bookmark" : "Bookmark Question"}
                              className={`rounded-xl border p-2 text-xs transition cursor-pointer ${
                                isBookmarked
                                  ? "border-amber-500/40 bg-amber-500/20 text-amber-300"
                                  : "border-white/10 bg-white/5 text-white/40 hover:bg-white/10 hover:text-white"
                              }`}
                            >
                              {isBookmarked ? "★" : "☆"}
                            </button>

                            <button
                              onClick={() => handleToggleCompleted(q.id)}
                              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold font-mono transition cursor-pointer ${
                                isDone
                                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                                  : "border-white/10 bg-white/5 text-white/50 hover:bg-white/10"
                              }`}
                            >
                              {isDone ? "✓ Done" : "Mark"}
                            </button>
                          </div>
                        </div>

                        {/* TRAP ANALYSIS BANNER */}
                        {trapInfo.hasTrap && isTrapExpanded && (
                          <div className="mt-3.5 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-950/30 to-[#1e1308] p-4 text-xs space-y-1.5 shadow-lg">
                            <div className="flex items-center gap-2 text-amber-300 font-bold">
                              <span>🔎 UPSC Trap Radar:</span>
                              <span>{trapInfo.label}</span>
                            </div>
                            <p className="text-white/80 leading-relaxed">{trapInfo.description}</p>
                            <p className="text-amber-200 font-semibold pt-1">
                              🎯 <strong>Elimination Rule:</strong> {trapInfo.eliminationTip}
                            </p>
                          </div>
                        )}

                        {/* ELIMINATION PROBABILITY HUD */}
                        {qEliminated.size > 0 && (
                          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-pink-500/30 bg-pink-500/10 px-4 py-2.5 text-xs font-mono">
                            <div className="flex items-center gap-2">
                              <span className="text-sm">🎯</span>
                              <span className="font-bold text-pink-300">Elimination Odds:</span>
                              <span className="font-semibold text-white">
                                {elimState.remainingCount} options left ({elimState.calculatedProbability}% probability)
                              </span>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                                elimState.riskRewardStatus.includes("Favorable")
                                  ? "bg-emerald-500/20 text-emerald-300"
                                  : elimState.riskRewardStatus.includes("Definite")
                                  ? "bg-[#D8A63A]/20 text-[#F4C95D]"
                                  : "bg-white/10 text-white/60"
                              }`}
                            >
                              {elimState.riskRewardStatus}
                            </span>
                          </div>
                        )}

                        {/* OPTIONS WITH STRIKE-THROUGH TOOL */}
                        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {safeArray(q.options).map((opt) => {
                            const isSelected = attempt?.selectedOption === opt.id;
                            const isAnswer = q.correctAnswer === opt.id;
                            const isOptionEliminated = qEliminated.has(opt.id);

                            let optStyle = "border-white/10 bg-black/20 hover:border-[#D8A63A]/40 hover:bg-white/5 text-white/85";

                            if (hasAttempted) {
                              if (isAnswer) {
                                optStyle = "border-emerald-500 bg-emerald-500/20 text-emerald-200 font-bold shadow-[0_0_12px_rgba(16,185,129,0.2)]";
                              } else if (isSelected && !isAnswer) {
                                optStyle = "border-red-500 bg-red-500/20 text-red-200";
                              } else {
                                optStyle = "border-white/5 bg-black/10 text-white/35";
                              }
                            } else if (isOptionEliminated) {
                              optStyle = "border-white/5 bg-black/40 text-white/30 line-through opacity-50";
                            }

                            return (
                              <div
                                key={`opt-wrap-${strId}-${opt.id}`}
                                className="relative flex items-center group"
                              >
                                <button
                                  onClick={() => handleSelectOption(q, opt.id)}
                                  className={`flex flex-1 items-start gap-3 rounded-xl border p-3 text-left transition-all text-xs sm:text-sm ${optStyle}`}
                                >
                                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/10 text-xs font-bold font-mono">
                                    {opt.id}
                                  </span>
                                  <span className="pt-0.5 leading-snug pr-8">{opt.text}</span>
                                </button>

                                {/* INLINE ELIMINATE / RESTORE BUTTON */}
                                {!hasAttempted && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleOptionElimination(q.id, opt.id);
                                    }}
                                    title={isOptionEliminated ? "Restore Option" : "Eliminate Option (Strike)"}
                                    className={`absolute right-2 top-2.5 rounded-lg px-2 py-1 text-[10px] font-bold transition font-mono ${
                                      isOptionEliminated
                                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30"
                                        : "bg-white/5 text-white/40 border border-white/10 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/30 opacity-0 group-hover:opacity-100"
                                    }`}
                                  >
                                    {isOptionEliminated ? "✓ Restore" : "✕ Strike"}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* EXPLANATION ACCORDION */}
                        {isExpanded && (
                          <div
                            className={`mt-4 rounded-xl border p-4 text-xs sm:text-sm leading-relaxed ${
                              hasAttempted
                                ? isCorrect
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-100"
                                : "border-red-500/30 bg-red-500/10 text-red-100"
                                : "border-[#D8A63A]/20 bg-[#D8A63A]/5 text-[#F4C95D]"
                            }`}
                          >
                            <div className="flex items-center justify-between font-mono">
                              <span className="font-extrabold text-xs uppercase tracking-wider text-[#F4C95D]">
                                {hasAttempted
                                  ? isCorrect
                                    ? "✓ Correct (+2.00)"
                                    : "✕ Incorrect (-0.66)"
                                  : q.explanation?.trim()
                                  ? "Official Solution"
                                  : "Official Key & Study Sources"}
                              </span>
                              <span className="font-bold text-white">
                                Correct Option: <span className="text-emerald-300 font-black">{q.correctAnswer}</span>
                              </span>
                            </div>

                            {q.explanation?.trim() ? (
                              <p className="mt-2 text-white/90 leading-relaxed border-t border-white/10 pt-2 font-sans">
                                {q.explanation}
                              </p>
                            ) : (
                              <div className="border-t border-white/10 pt-1">
                                <PYQStudyReferenceCard
                                  subject={q.subject}
                                  topic={q.topic}
                                  correctAnswer={q.correctAnswer}
                                />
                              </div>
                            )}

                            {/* WHYNOTUPSC SUPER HINT BOX */}
                            {q.superHint && (
                              <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-amber-200">
                                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400 font-mono">
                                  <span>💡</span>
                                  <span>WHYNOTUPSC SUPER HINT / ELIMINATION TECHNIQUE</span>
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-amber-100/90 font-sans">
                                  {q.superHint}
                                </p>
                              </div>
                            )}

                            {/* WHYNOTUPSC EXTRA EDGE BOX */}
                            {q.extraEdge && (
                              <div className="mt-2.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-3 text-cyan-200">
                                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-400 font-mono">
                                  <span>⚡</span>
                                  <span>WHYNOTUPSC EXTRA EDGE / HIGH-YIELD CONTEXT</span>
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-cyan-100/90 font-sans">
                                  {q.extraEdge}
                                </p>
                              </div>
                            )}

                            {hasAttempted && !isCorrect && (
                              <div className="mt-3 border-t border-red-500/20 pt-2 font-mono">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-pink-300">
                                  Tag Your Mistake for AI Diagnostics:
                                </p>
                                <div className="mt-1.5 flex flex-wrap gap-1">
                                  {(Object.keys(MISTAKE_TYPE_LABELS) as MistakeType[]).map((mKey) => (
                                    <button
                                      key={mKey}
                                      onClick={() => handleTagMistake(q.id, mKey)}
                                      className={`rounded px-2 py-0.5 text-[10px] font-bold transition ${
                                        attempt?.mistakeType === mKey
                                          ? "bg-pink-600 text-white shadow"
                                          : "bg-black/40 text-white/60 hover:bg-black/60"
                                      }`}
                                    >
                                      {MISTAKE_TYPE_LABELS[mKey]}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {!isExpanded && (
                          <button
                            onClick={() => handleToggleExplanation(q.id)}
                            className="mt-3 text-[11px] font-semibold font-mono text-[#F4C95D] hover:underline transition"
                          >
                            Show Answer & Explanation ▼
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* PDF & CONTENT INGESTION STUDIO MODAL */}
        <PrelimsPDFIngestionStudio
          isOpen={isIngestionStudioOpen}
          onClose={() => setIsIngestionStudioOpen(false)}
          onQuestionsIngested={() => {
            loadLocalState();
            void fetchRemoteQuestions();
          }}
          initialSubjectId={
            ALL_TAXONOMY_SUBJECTS.find(
              (s) => s.name.toLowerCase() === selectedSubject.toLowerCase()
            )?.id || "polity"
          }
        />
      </main>
    </AuthGuard>
  );
}
