"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { MistakeType, PYQQuestion } from "@/lib/core/types";
import { safeArray } from "@/lib/core/utils";
import {
  getStoredPYQs,
  mergePYQLists,
  saveUploadedPYQs,
} from "@/lib/study/pyq-client";
import {
  broadcastSyncChange,
  pushStateToCloud,
  subscribeToSyncChanges,
} from "@/lib/sync/sync-engine";
import { sound } from "@/lib/audio/sound-engine";
import AuthGuard from "@/components/auth/AuthGuard";
import AppUniversalHeader from "@/components/AppUniversalHeader";
import { UserSessionManager } from "@/lib/core/user-context";
import { dexieDb } from "@/lib/db/dexie";
import { trackActivityEvent } from "@/lib/brain/activity-events";
import { useNotesStore } from "@/store/useNotesStore";
import { createNoteFromPrelimsQuestion } from "@/lib/study/notes-engine";
import { syncMockOutcomesToMistakesAndRevision } from "@/lib/mock-tests/mistake-queue";
import PrelimsPDFIngestionStudio from "@/components/pyq/PrelimsPDFIngestionStudio";
import PrelimsChapterNavigator from "@/components/pyq/PrelimsChapterNavigator";
import PYQFilterBar from "@/components/pyq/PYQFilterBar";
import PYQStatsDrawer from "@/components/pyq/PYQStatsDrawer";
import PYQQuestionCard, { PYQAttemptState } from "@/components/pyq/PYQQuestionCard";
import {
  PYQDailyChallengeRunner,
  PYQExamSimRunner,
} from "@/components/pyq/PYQPracticeRunner";
import {
  ErrorNotebookEntry,
  generateErrorNotebookHtml,
} from "@/lib/pyq/error-notebook";
import { ALL_TAXONOMY_SUBJECTS } from "@/lib/pyq/taxonomy";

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

const LOCAL_STORAGE_PROGRESS_KEY = "redroom_pyq_progress";
const LOCAL_STORAGE_ATTEMPTS_KEY = "redroom_pyq_user_attempts";
const LOCAL_STORAGE_BOOKMARKS_KEY = "redroom_pyq_bookmarks";
const LOCAL_STORAGE_REVISE_TAGS_KEY = "redroom_pyq_revise_tags";
const LOCAL_STORAGE_PERSONAL_NOTES_KEY = "redroom_pyq_personal_notes";
const LOCAL_STORAGE_STREAK_KEY = "redroom_pyq_streak";

const INITIAL_RENDER_LIMIT = 50;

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

type LabId = (typeof INTERACTIVE_LABS)[number]["id"];

export default function PYQCommandCenter() {
  const router = useRouter();

  // Core dataset & user state
  const [questions, setQuestions] = useState<PYQQuestion[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [reviseTagIds, setReviseTagIds] = useState<Set<string>>(new Set());
  const [personalNotes, setPersonalNotes] = useState<Record<string, string>>({});
  const [userAttempts, setUserAttempts] = useState<Record<string, PYQAttemptState>>({});
  const [expandedExplanationIds, setExpandedExplanationIds] = useState<Set<string>>(new Set());

  // Navigation & views
  const [activeMainTab, setActiveMainTab] = useState<"questions" | "labs">("questions");
  const [activeLabId, setActiveLabId] = useState<LabId | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "daily_challenge" | "exam_sim">("list");

  // Elimination & trap HUD
  const [eliminationMode, setEliminationMode] = useState(false);
  const [eliminatedOptions, setEliminatedOptions] = useState<Record<string, string[]>>({});
  const [expandedTraps, setExpandedTraps] = useState<Set<string>>(new Set());

  // Filters & pagination
  const [selectedSubject, setSelectedSubject] = useState<string>("All Subjects");
  const [selectedTopic, setSelectedTopic] = useState<string>("All Topics");
  const [selectedYear, setSelectedYear] = useState<string>("All Years");
  const [search, setSearch] = useState<string>("");
  const [importantOnly, setImportantOnly] = useState(false);
  const [pendingOnly, setPendingOnly] = useState(false);
  const [bookmarksOnly, setBookmarksOnly] = useState(false);
  const [reviseOnly, setReviseOnly] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_RENDER_LIMIT);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [offlineStatus, setOfflineStatus] = useState("");
  const [isIngestionStudioOpen, setIsIngestionStudioOpen] = useState(false);

  // Notes Vault integration
  const [noteSaveStatus, setNoteSaveStatus] = useState<Record<string, string>>({});
  const { notes: userVaultNotes, addNote: addNoteToVault } = useNotesStore();

  // Exam simulation & Daily challenge
  const [examIndex, setExamIndex] = useState(0);
  const [examTimeRemaining, setExamTimeRemaining] = useState(600);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});

  const [dailyStreak, setDailyStreak] = useState(1);
  const [dailyQuestions, setDailyQuestions] = useState<PYQQuestion[]>([]);
  const [dailyIndex, setDailyIndex] = useState(0);
  const [dailyAnswered, setDailyAnswered] = useState<Record<string, string>>({});

  // Hydrate URL query parameters (?subject=, ?year=, ?search=) from SEO pages & Command Palette
  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const qSub = sp.get("subject");
      const qYr = sp.get("year");
      const qSearch = sp.get("search");
      if (qSub) setSelectedSubject(qSub);
      if (qYr) setSelectedYear(qYr);
      if (qSearch) setSearch(qSearch);
    } catch {}
  }, []);

  // Load saved progress, bookmarks, revise tags, margin notes & custom PYQs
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
      const savedRevise = localStorage.getItem(LOCAL_STORAGE_REVISE_TAGS_KEY);
      if (savedRevise) {
        const parsed = JSON.parse(savedRevise);
        if (Array.isArray(parsed)) setReviseTagIds(new Set(parsed.map(String)));
      }
      const savedNotes = localStorage.getItem(LOCAL_STORAGE_PERSONAL_NOTES_KEY);
      if (savedNotes) {
        const parsed = JSON.parse(savedNotes);
        if (parsed && typeof parsed === "object") setPersonalNotes(parsed);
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
      if (type === "pyq" || type === "all") loadLocalState();
    });
    return unsubscribe;
  }, [loadLocalState, fetchRemoteQuestions]);

  // Listen for Service Worker confirmation of offline subject caching
  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    const handler = (event: MessageEvent) => {
      if (event.data?.type === "SUBJECT_PYQS_CACHED") {
        setOfflineStatus(event.data.ok ? "✓ Cached Offline" : "Cache Failed");
        setTimeout(() => setOfflineStatus(""), 3000);
      }
    };
    navigator.serviceWorker.addEventListener("message", handler);
    return () => navigator.serviceWorker.removeEventListener("message", handler);
  }, []);

  // Exam timer
  useEffect(() => {
    if (viewMode !== "exam_sim" || examSubmitted || examTimeRemaining <= 0) return;
    const timer = setInterval(() => {
      setExamTimeRemaining((prev) => {
        if (prev <= 1) {
          setExamSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [viewMode, examSubmitted, examTimeRemaining]);

  const matchQuestionSubject = useCallback((q: PYQQuestion, targetSub: string): boolean => {
    const target = targetSub.trim().toLowerCase();
    if (target === "all subjects") return true;
    const qSub = (q.subject || "").trim().toLowerCase();
    const qTopic = (q.topic || "").trim().toLowerCase();
    if (target.includes("2025")) return qSub.includes("2025") || String(q.year) === "2025";
    if (target === "ancient history")
      return qSub === "ancient history" || (qSub.includes("history") && (qTopic.includes("ancient") || qTopic.includes("harappan") || qTopic.includes("vedic") || qTopic.includes("mauryan") || qTopic.includes("gupta")));
    if (target === "medieval history")
      return qSub === "medieval history" || (qSub.includes("history") && (qTopic.includes("medieval") || qTopic.includes("sultanate") || qTopic.includes("mughal") || qTopic.includes("vijayanagara") || qTopic.includes("bhakti")));
    if (target === "modern history")
      return qSub === "modern history" || (qSub.includes("history") && !qSub.includes("ancient") && !qSub.includes("medieval"));
    if (target === "art and culture") return qSub.includes("art") || qSub.includes("culture");
    if (target === "polity") return qSub.includes("polity") || qSub.includes("constitution") || qSub.includes("governance");
    if (target === "indian economy") return qSub.includes("economy") || qSub.includes("economics");
    if (target === "geography") return qSub.includes("geography");
    if (target === "environment and ecology") return qSub.includes("environment") || qSub.includes("ecology");
    if (target === "science and technology") return qSub.includes("science") || qSub.includes("tech");
    if (target.includes("international relations"))
      return qSub.includes("international") || qSub.includes("current affairs") || qSub.includes("ir");
    if (target.includes("general knowledge"))
      return qSub.includes("general knowledge") || qSub.includes("gk") || (q.year >= 1995 && q.year <= 2010);
    return qSub === target || qSub.includes(target);
  }, []);

  const subjectCounts = useMemo(() => {
    const counts: Record<string, number> = { "All Subjects": questions.length };
    for (const s of SUBJECT_LIST) if (s !== "All Subjects") counts[s] = 0;
    for (const q of questions) {
      for (const s of SUBJECT_LIST) {
        if (s !== "All Subjects" && matchQuestionSubject(q, s)) counts[s] += 1;
      }
    }
    return counts;
  }, [questions, matchQuestionSubject]);

  const { availableYears, yearCounts } = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const q of questions) counts[q.year] = (counts[q.year] || 0) + 1;
    return {
      availableYears: Object.keys(counts).map(Number).sort((a, b) => b - a),
      yearCounts: counts,
    };
  }, [questions]);

  const availableTopics = useMemo(() => {
    const scoped =
      selectedSubject === "All Subjects"
        ? questions
        : questions.filter((q) => matchQuestionSubject(q, selectedSubject));
    return ["All Topics", ...Array.from(new Set(scoped.map((q) => q.topic).filter(Boolean)))];
  }, [questions, selectedSubject, matchQuestionSubject]);

  const filteredQuestions = useMemo(() => {
    const qText = search.trim().toLowerCase();
    return safeArray(questions).filter((q) => {
      const id = String(q.id);
      if (!matchQuestionSubject(q, selectedSubject)) return false;
      if (selectedTopic !== "All Topics" && (q.topic || "").toLowerCase() !== selectedTopic.toLowerCase()) return false;
      if (selectedYear !== "All Years" && String(q.year) !== selectedYear) return false;
      if (importantOnly && !q.important) return false;
      if (pendingOnly && completedIds.has(id)) return false;
      if (bookmarksOnly && !bookmarkedIds.has(id)) return false;
      if (reviseOnly && !reviseTagIds.has(id)) return false;
      if (qText) {
        const hay = `${q.question} ${q.subject} ${q.topic || ""} ${q.explanation || ""}`.toLowerCase();
        if (!hay.includes(qText)) return false;
      }
      return true;
    });
  }, [
    questions,
    selectedSubject,
    selectedTopic,
    selectedYear,
    importantOnly,
    pendingOnly,
    bookmarksOnly,
    reviseOnly,
    search,
    completedIds,
    bookmarkedIds,
    reviseTagIds,
    matchQuestionSubject,
  ]);

  const visibleQuestions = useMemo(
    () => filteredQuestions.slice(0, visibleLimit),
    [filteredQuestions, visibleLimit]
  );

  // Metrics
  const completedCount = useMemo(
    () => questions.filter((q) => completedIds.has(String(q.id))).length,
    [questions, completedIds]
  );
  const attemptedCount = Object.keys(userAttempts).length;
  const correctAttemptsCount = Object.values(userAttempts).filter((a) => a.isCorrect).length;
  const accuracyRate = attemptedCount > 0 ? Math.round((correctAttemptsCount / attemptedCount) * 100) : 0;
  const progressPercent = questions.length > 0 ? Math.round((completedCount / questions.length) * 100) : 0;

  // Handlers
  const handleSelectSubject = (sub: string) => {
    setSelectedSubject(sub);
    setSelectedTopic("All Topics");
    setSelectedYear("All Years");
    setSearch("");
    setImportantOnly(false);
    setPendingOnly(false);
    setBookmarksOnly(false);
    setReviseOnly(false);
    setVisibleLimit(INITIAL_RENDER_LIMIT);
    setActiveCardIndex(0);
  };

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

  const handleToggleBookmark = useCallback((qId: number | string) => {
    const strId = String(qId);
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(strId)) next.delete(strId);
      else next.add(strId);
      try {
        localStorage.setItem(LOCAL_STORAGE_BOOKMARKS_KEY, JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });
  }, []);

  const handleToggleReviseTag = useCallback((qId: string) => {
    setReviseTagIds((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      try {
        localStorage.setItem(LOCAL_STORAGE_REVISE_TAGS_KEY, JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });
  }, []);

  const handleSavePersonalNote = useCallback((qId: string, note: string) => {
    setPersonalNotes((prev) => {
      const next = { ...prev };
      if (note) next[qId] = note;
      else delete next[qId];
      try {
        localStorage.setItem(LOCAL_STORAGE_PERSONAL_NOTES_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const handleSaveToNotes = async (q: PYQQuestion) => {
    sound.playSelect();
    const strId = String(q.id);
    setNoteSaveStatus((prev) => ({ ...prev, [strId]: "Saving..." }));
    try {
      await addNoteToVault(createNoteFromPrelimsQuestion(q));
      sound.playVictory();
      setNoteSaveStatus((prev) => ({ ...prev, [strId]: "✓ Saved" }));
      setTimeout(() => {
        setNoteSaveStatus((prev) => {
          const next = { ...prev };
          delete next[strId];
          return next;
        });
      }, 3000);
    } catch {
      sound.playWrong();
      setNoteSaveStatus((prev) => ({ ...prev, [strId]: "Error" }));
    }
  };

  const handleSelectOption = useCallback((question: PYQQuestion, optionId: string) => {
    const strId = String(question.id);
    const isCorrect = optionId === question.correctAnswer;
    const activeUser = UserSessionManager.getActiveUser();

    const newAttempt: PYQAttemptState = {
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
      void trackActivityEvent("PYQ_CORRECT", { questionId: question.id, subject: question.subject, topic: question.topic, selectedOption: optionId, year: question.year });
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
          } as never);
        } catch {}
        broadcastSyncChange("pyq");
        void pushStateToCloud();
      }
    } else {
      sound.playWrong();
      void trackActivityEvent("PYQ_INCORRECT", { questionId: question.id, subject: question.subject, topic: question.topic, selectedOption: optionId, correctOption: question.correctAnswer, year: question.year });
      void trackActivityEvent("MISTAKE_LOGGED", { questionId: question.id, subject: question.subject, topic: question.topic, trapType: question.difficulty || "CONCEPT_TRAP", year: question.year });

      // Auto-feed missed PYQ into SM-2 Revision (1-3-7-21 day intervals)
      void syncMockOutcomesToMistakesAndRevision(
        {
          id: `pyq-inline-${strId}`,
          title: `PYQ ${question.year} · ${question.subject}`,
          subject: question.subject || "General Studies",
          description: `Single PYQ retry item (${question.year})`,
          duration: 2,
          questions: 1,
          questionList: [
            {
              id: strId,
              question: question.question,
              options: question.options,
              answer: question.correctAnswer,
              explanation: question.explanation || "",
              subject: question.subject,
              topic: question.topic,
            },
          ],
          marksPerQuestion: 2,
          negativeMarking: 0.66,
          difficulty: "Moderate",
        },
        { [strId]: optionId },
        activeUser?.id || "local-user"
      );
    }

    try {
      localStorage.setItem(LOCAL_STORAGE_ATTEMPTS_KEY, JSON.stringify(nextAttempts));
    } catch {}

    void fetch("/api/pyq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ pyqId: strId, selectedOption: optionId, isCorrect }),
    }).catch(() => {});
  }, [userAttempts, completedIds]);

  const handleTagMistake = (qId: number | string, mType: MistakeType) => {
    const strId = String(qId);
    const existing = userAttempts[strId];
    if (!existing) return;
    const nextAttempts = { ...userAttempts, [strId]: { ...existing, mistakeType: mType } };
    setUserAttempts(nextAttempts);
    try {
      localStorage.setItem(LOCAL_STORAGE_ATTEMPTS_KEY, JSON.stringify(nextAttempts));
    } catch {}
    void fetch("/api/pyq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pyqId: strId, selectedOption: existing.selectedOption, isCorrect: false, mistakeType: mType }),
    }).catch(() => {});
  };

  const handleCacheSubjectOffline = () => {
    if (selectedSubject === "All Subjects") return;
    if (typeof navigator !== "undefined" && navigator.serviceWorker?.controller) {
      setOfflineStatus("Caching...");
      navigator.serviceWorker.controller.postMessage({
        type: "CACHE_SUBJECT_PYQS",
        subject: selectedSubject,
      });
    } else {
      setOfflineStatus("SW Ready After Reload");
      setTimeout(() => setOfflineStatus(""), 3000);
    }
  };

  const handleExportNotebook = () => {
    const entries: ErrorNotebookEntry[] = [];
    const seen = new Set<string>();
    for (const q of questions) {
      const id = String(q.id);
      const attempt = userAttempts[id];
      const isWrong = Boolean(attempt?.isRevealed && !attempt.isCorrect);
      const isBook = bookmarkedIds.has(id);
      const isRev = reviseTagIds.has(id);
      const hasNote = Boolean(personalNotes[id]?.trim());
      if (isWrong || isBook || isRev || hasNote) {
        if (seen.has(id)) continue;
        seen.add(id);
        const reasons: string[] = [];
        if (isWrong) reasons.push("Incorrect Attempt");
        if (isBook) reasons.push("Bookmarked");
        if (hasNote && !isWrong && !isBook) reasons.push("Margin Note");
        entries.push({
          question: q,
          reason: reasons.join(" · ") || "Revision Item",
          selectedOption: isWrong ? attempt?.selectedOption : undefined,
          personalNote: personalNotes[id],
          reviseBeforePrelims: isRev,
        });
      }
    }

    const html = generateErrorNotebookHtml(entries);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 15000);
  };

  const handleUploadJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed)) {
        alert("Invalid format: expected JSON array of questions.");
        return;
      }
      await saveUploadedPYQs(parsed);
      setQuestions((prev) => mergePYQLists(prev, parsed));
      sound.playVictory();
      alert(`Successfully imported ${parsed.length} authentic questions!`);
    } catch (err: unknown) {
      sound.playWrong();
      alert(`Upload failed: ${err instanceof Error ? err.message : "Invalid JSON format"}`);
    }
  };

  // Keyboard shortcuts on main archive list: A/B/C/D answer, N/P next/prev, B bookmark
  useEffect(() => {
    if (viewMode !== "list" || activeMainTab !== "questions" || visibleQuestions.length === 0) return;
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const key = e.key.toLowerCase();
      const activeQ = visibleQuestions[activeCardIndex];
      if (!activeQ) return;

      if (["a", "b", "c", "d"].includes(key)) {
        // B bookmarks when Shift is held OR toggles answer cleanly: follow P3 spec (B = bookmark, A/C/D/Shift+A..D -> let B bookmark if question already answered, else user spec!)
        if (key === "b" && e.shiftKey) {
          e.preventDefault();
          handleToggleBookmark(activeQ.id);
          return;
        }
        if (key === "b" && userAttempts[String(activeQ.id)]?.isRevealed) {
          e.preventDefault();
          handleToggleBookmark(activeQ.id);
          return;
        }
        const match = safeArray(activeQ.options).find(
          (o) => String(o.id).toLowerCase() === key
        );
        if (match && !userAttempts[String(activeQ.id)]?.isRevealed) {
          e.preventDefault();
          handleSelectOption(activeQ, match.id);
        }
      } else if (key === "n") {
        e.preventDefault();
        const nextIdx = Math.min(activeCardIndex + 1, visibleQuestions.length - 1);
        setActiveCardIndex(nextIdx);
        document.querySelector(`[data-pyq-index="${nextIdx}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (key === "p") {
        e.preventDefault();
        const prevIdx = Math.max(activeCardIndex - 1, 0);
        setActiveCardIndex(prevIdx);
        document.querySelector(`[data-pyq-index="${prevIdx}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (key === "m") {
        e.preventDefault();
        handleToggleBookmark(activeQ.id);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [viewMode, activeMainTab, visibleQuestions, activeCardIndex, userAttempts, handleSelectOption, handleToggleBookmark]);

  // VIEW: DAILY 5-MCQ SPRINT
  if (viewMode === "daily_challenge" && dailyQuestions.length > 0) {
    return (
      <AuthGuard allowGuest>
        <PYQDailyChallengeRunner
          questions={dailyQuestions}
          currentIndex={dailyIndex}
          answers={dailyAnswered}
          streak={dailyStreak}
          onExit={() => setViewMode("list")}
          onSelectIndex={setDailyIndex}
          onSelectOption={(q, optId) => {
            setDailyAnswered((prev) => ({ ...prev, [String(q.id)]: optId }));
            if (optId === q.correctAnswer) sound.playCorrect();
            else sound.playWrong();
          }}
          onComplete={() => {
            const newStreak = dailyStreak + 1;
            setDailyStreak(newStreak);
            try {
              localStorage.setItem(LOCAL_STORAGE_STREAK_KEY, String(newStreak));
            } catch {}
            setViewMode("list");
          }}
        />
      </AuthGuard>
    );
  }

  // VIEW: TIMED EXAM SIMULATION
  if (viewMode === "exam_sim") {
    const examQuestions = filteredQuestions.length > 0 ? filteredQuestions.slice(0, 20) : questions.slice(0, 20);
    if (examQuestions.length > 0) {
      return (
        <AuthGuard allowGuest>
          <PYQExamSimRunner
            questions={examQuestions}
            currentIndex={examIndex}
            answers={examAnswers}
            timeRemaining={examTimeRemaining}
            submitted={examSubmitted}
            onExit={() => setViewMode("list")}
            onSelectIndex={setExamIndex}
            onSelectAnswer={(qId, optId) => setExamAnswers((prev) => ({ ...prev, [qId]: optId }))}
            onSubmit={() => setExamSubmitted(true)}
          />
        </AuthGuard>
      );
    }
  }

  // VIEW: MAIN PYQ ARCHIVE COMMAND CENTRE
  return (
    <AuthGuard allowGuest>
      <main className="min-h-screen bg-[#050505] text-[#F5F5F5] font-sans selection:bg-[#D8A63A] selection:text-black">
        <AppUniversalHeader moduleName="Prelims PYQs Archive" moduleBadge="1995–2026 VAULT" />

        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          {/* HERO + STATS DRAWER */}
          <section className="mb-6 grid gap-4 lg:grid-cols-[1fr_390px]">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-[#F4C95D]">
                UPSC HAS BEEN LEAVING CLUES FOR YEARS
              </p>
              <h1 className="mt-1 text-2xl font-black md:text-3xl text-white">
                Civil Services Prelims Master Archive
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed max-w-2xl font-sans">
                {questions.length} authentic UPSC questions mapped to NCERT &amp; official government portals.
                Wrong attempts automatically feed SM-2 Revision (1-3-7-21 day intervals).
              </p>
            </div>

            <PYQStatsDrawer
              totalQuestions={questions.length}
              completedCount={completedCount}
              progressPercent={progressPercent}
              accuracyRate={accuracyRate}
              dailyStreak={dailyStreak}
              bookmarkedCount={bookmarkedIds.size}
              reviseCount={reviseTagIds.size}
              onStartDailyChallenge={() => {
                if (questions.length === 0) return;
                setDailyQuestions([...questions].sort(() => 0.5 - Math.random()).slice(0, 5));
                setDailyIndex(0);
                setDailyAnswered({});
                setViewMode("daily_challenge");
              }}
              onStartExamSim={() => {
                const sampleSet = filteredQuestions.length > 0 ? filteredQuestions.slice(0, 20) : questions.slice(0, 20);
                setExamIndex(0);
                setExamAnswers({});
                setExamSubmitted(false);
                setExamTimeRemaining(Math.max(sampleSet.length, 1) * 60);
                setViewMode("exam_sim");
              }}
              onExportNotebook={handleExportNotebook}
            />
          </section>

          {/* PRIMARY TABS */}
          <section className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8A63A]/30 bg-[#0d0d0d] p-1.5 shadow-xl">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.playHover();
                  setActiveMainTab("questions");
                  setActiveLabId(null);
                }}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-xs font-bold transition cursor-pointer ${
                  activeMainTab === "questions"
                    ? "border border-[#D8A63A] bg-[#D8A63A] text-black font-black shadow-[0_0_15px_rgba(216,166,58,0.4)]"
                    : "text-[#D4D4D8] hover:text-white"
                }`}
              >
                <span>📚</span>
                <span>Questions ({filteredQuestions.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playHover();
                  setActiveMainTab("labs");
                }}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-xs font-bold transition cursor-pointer ${
                  activeMainTab === "labs"
                    ? "border border-[#D8A63A] bg-[#D8A63A] text-black font-black shadow-[0_0_15px_rgba(216,166,58,0.4)]"
                    : "text-[#D4D4D8] hover:text-white"
                }`}
              >
                <span>🧪</span>
                <span>Visual Labs (10)</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.playSelect();
                  setIsIngestionStudioOpen(true);
                }}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D8A63A] to-[#F4C95D] px-3.5 py-1.5 font-mono text-xs font-black text-black shadow-lg cursor-pointer"
              >
                <span>📥</span>
                <span>Import PYQs</span>
              </button>

              {activeMainTab === "labs" && activeLabId && (
                <button
                  type="button"
                  onClick={() => setActiveLabId(null)}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-xs text-[#E4E4E7] hover:bg-white/10 cursor-pointer"
                >
                  ← Back to Labs
                </button>
              )}
            </div>
          </section>

          {/* LABS VIEW */}
          {activeMainTab === "labs" && (
            <div className="mb-8">
              {activeLabId ? (
                <div className="space-y-4">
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
                      <div className="flex items-center justify-between mb-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#D8A63A]/10 border border-[#D8A63A]/30 text-xl">
                          {lab.icon}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-[#D8A63A] uppercase">
                          Launch →
                        </span>
                      </div>
                      <h3 className="font-mono text-sm font-bold text-white group-hover:text-[#F4C95D]">
                        {lab.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#A1A1AA] leading-relaxed">{lab.desc}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MAIN QUESTIONS VIEW */}
          {activeMainTab === "questions" && (
            <div className="space-y-4">
              <PYQFilterBar
                subjectList={SUBJECT_LIST}
                subjectCounts={subjectCounts}
                selectedSubject={selectedSubject}
                onSelectSubject={handleSelectSubject}
                availableTopics={availableTopics}
                selectedTopic={selectedTopic}
                onSelectTopic={setSelectedTopic}
                search={search}
                onSearchChange={(val) => {
                  setSearch(val);
                  setVisibleLimit(INITIAL_RENDER_LIMIT);
                }}
                availableYears={availableYears}
                yearCounts={yearCounts}
                selectedYear={selectedYear}
                onSelectYear={setSelectedYear}
                importantOnly={importantOnly}
                onToggleImportant={() => setImportantOnly((v) => !v)}
                pendingOnly={pendingOnly}
                onTogglePending={() => setPendingOnly((v) => !v)}
                unsolvedCount={filteredQuestions.filter((q) => !completedIds.has(String(q.id))).length}
                bookmarksOnly={bookmarksOnly}
                onToggleBookmarks={() => setBookmarksOnly((v) => !v)}
                bookmarkedCount={bookmarkedIds.size}
                reviseOnly={reviseOnly}
                onToggleReviseOnly={() => setReviseOnly((v) => !v)}
                reviseCount={reviseTagIds.size}
                eliminationMode={eliminationMode}
                onToggleElimination={() => setEliminationMode((v) => !v)}
                offlineStatus={offlineStatus}
                onCacheSubjectOffline={handleCacheSubjectOffline}
                onExportNotebook={handleExportNotebook}
              />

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

              {questions.length === 0 ? (
                <div className="rounded-3xl border-2 border-dashed border-[#D8A63A]/40 bg-[#0d0d0d] p-10 text-center space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D8A63A]/10 text-3xl border border-[#D8A63A]/20">
                    📤
                  </div>
                  <h3 className="text-xl font-bold text-white">Loading Question Bank...</h3>
                  <label className="cursor-pointer rounded-2xl bg-[#D8A63A] hover:bg-[#F4C95D] px-6 py-3 font-mono text-xs font-black text-black shadow-xl transition inline-flex items-center gap-2">
                    <span>📁 Import Custom JSON</span>
                    <input type="file" accept=".json" className="hidden" onChange={handleUploadJson} />
                  </label>
                </div>
              ) : filteredQuestions.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-12 text-center">
                  <span className="text-3xl">🔍</span>
                  <p className="mt-3 text-base font-bold">No questions match these filters</p>
                  <button
                    type="button"
                    onClick={() => handleSelectSubject("All Subjects")}
                    className="mt-4 rounded-xl bg-[#D8A63A] px-4 py-2 text-xs font-bold text-black hover:bg-[#F4C95D] cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {visibleQuestions.map((q, index) => {
                    const strId = String(q.id);
                    const attempt = userAttempts[strId];
                    return (
                      <PYQQuestionCard
                        key={`pyq-card-${strId}-${index}`}
                        q={q}
                        index={index}
                        isActive={activeCardIndex === index}
                        isDone={completedIds.has(strId)}
                        isBookmarked={bookmarkedIds.has(strId)}
                        isReviseTagged={reviseTagIds.has(strId)}
                        personalNote={personalNotes[strId] || ""}
                        attempt={attempt}
                        isExpanded={expandedExplanationIds.has(strId) || Boolean(attempt?.isRevealed)}
                        isTrapExpanded={expandedTraps.has(strId)}
                        eliminatedIds={eliminatedOptions[strId] || []}
                        userVaultNotes={userVaultNotes}
                        noteSaveLabel={noteSaveStatus[strId]}
                        onFocusCard={() => setActiveCardIndex(index)}
                        onOpenNotes={() => router.push("/notes")}
                        onSaveToNotes={handleSaveToNotes}
                        onToggleBookmark={handleToggleBookmark}
                        onToggleCompleted={handleToggleCompleted}
                        onToggleTrap={(qId) => {
                          const id = String(qId);
                          setExpandedTraps((prev) => {
                            const next = new Set(prev);
                            if (next.has(id)) next.delete(id);
                            else next.add(id);
                            return next;
                          });
                        }}
                        onSelectOption={handleSelectOption}
                        onToggleEliminate={(qId, optId) => {
                          const id = String(qId);
                          const curr = eliminatedOptions[id] || [];
                          setEliminatedOptions((prev) => ({
                            ...prev,
                            [id]: curr.includes(optId) ? curr.filter((x) => x !== optId) : [...curr, optId],
                          }));
                        }}
                        onToggleExplanation={(qId) => {
                          const id = String(qId);
                          setExpandedExplanationIds((prev) => {
                            const next = new Set(prev);
                            if (next.has(id)) next.delete(id);
                            else next.add(id);
                            return next;
                          });
                        }}
                        onTagMistake={handleTagMistake}
                        onSavePersonalNote={handleSavePersonalNote}
                        onToggleReviseTag={handleToggleReviseTag}
                      />
                    );
                  })}

                  {filteredQuestions.length > visibleLimit && (
                    <div className="pt-2 text-center">
                      <button
                        type="button"
                        onClick={() => setVisibleLimit((prev) => prev + INITIAL_RENDER_LIMIT)}
                        className="rounded-2xl border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-6 py-3 font-mono text-xs font-black text-[#F4C95D] hover:bg-[#D8A63A]/20 transition cursor-pointer"
                      >
                        Load More Questions ({filteredQuestions.length - visibleLimit} remaining)
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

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
