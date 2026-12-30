/**
 * REDROOM Core Constants & Configurations
 */

export const UPSC_SUBJECTS = [
  "Polity",
  "History",
  "Geography",
  "Economy",
  "Environment",
  "Science & Technology",
  "International Relations",
  "Ethics & Integrity",
  "Indian Society",
  "CSAT",
  "Current Affairs",
] as const;

export type UPSCSubject = (typeof UPSC_SUBJECTS)[number];

export const GS_PAPERS = [
  "GS-1",
  "GS-2",
  "GS-3",
  "GS-4",
  "Essay",
  "CSAT",
  "Optional",
] as const;

export const SUBJECT_TO_GS_PAPER: Record<string, string> = {
  History: "GS-1",
  Geography: "GS-1",
  "Indian Society": "GS-1",
  Polity: "GS-2",
  Governance: "GS-2",
  "International Relations": "GS-2",
  Economy: "GS-3",
  Environment: "GS-3",
  "Science & Technology": "GS-3",
  "Internal Security": "GS-3",
  "Disaster Management": "GS-3",
  "Ethics & Integrity": "GS-4",
};

export const SUBJECT_ICONS: Record<string, string> = {
  Polity: "🏛️",
  History: "📜",
  Geography: "🌍",
  Economy: "💰",
  Environment: "🌱",
  "Science & Technology": "🔬",
  "International Relations": "🌐",
  "Ethics & Integrity": "⚖️",
  "Indian Society": "👥",
  CSAT: "📐",
  "Current Affairs": "📰",
  Revision: "🔄",
};

export const DEFAULT_AI_MODELS = [
  {
    id: "groq-llama-3.3-70b",
    name: "Llama 3.3 70B Versatile (Groq)",
    provider: "groq" as const,
    modelParam: "llama-3.3-70b-versatile",
    isPreferred: true,
  },
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash (Google AI Studio)",
    provider: "gemini" as const,
    modelParam: "gemini-2.5-flash",
    isPreferred: false,
  },
  {
    id: "hf-qwen-2.5-72b",
    name: "Qwen 2.5 72B Instruct (Hugging Face)",
    provider: "huggingface" as const,
    modelParam: "Qwen/Qwen2.5-72B-Instruct",
    isPreferred: false,
  },
  {
    id: "hf-llama-3.3-70b",
    name: "Llama 3.3 70B Instruct (Hugging Face)",
    provider: "huggingface" as const,
    modelParam: "meta-llama/Llama-3.3-70B-Instruct",
    isPreferred: false,
  },
];

export interface AppRoute {
  path: string;
  label: string;
  icon: string;
  description: string;
  sector: "core" | "prelims" | "mains" | "routine" | "peer" | "system";
  badge?: string;
}

export const APP_ROUTES: AppRoute[] = [
  // 1. Core Routine & Tactical HUD
  { path: "/dashboard", label: "Command Centre", icon: "⚡", description: "Central tactical HUD, priority missions & readiness radar.", sector: "core", badge: "OS HUB" },
  { path: "/knowledge", label: "Universal Knowledge Vault", icon: "🏛️", description: "Unified UPSC topic notes, source chunks, knowledge graph & flashcards.", sector: "routine", badge: "KNOWLEDGE" },
  { path: "/reference", label: "Reference & Schemes Hub", icon: "📘", description: "45 flagship schemes, 35 committees, Constitution cheat sheet, NCERT tracker & static fact sheets.", sector: "routine", badge: "REFERENCE" },
  { path: "/syllabus", label: "Syllabus Matrix", icon: "📚", description: "GS-1 to GS-4 & CSAT micro-topic tracker with yield analysis & PYQ cross-links.", sector: "routine", badge: "MATRIX" },
  { path: "/current-affairs", label: "Current Affairs & Editorials", icon: "📰", description: "The Hindu, Indian Express, PIB & PRS daily digests with news quizzes.", sector: "routine", badge: "DAILY" },
  { path: "/study-plan", label: "Study Plan & Sanctuary", icon: "📅", description: "Dynamic daily schedule, Pomodoro sprints & active study tracker.", sector: "routine", badge: "ROUTINE" },
  { path: "/notes", label: "Notes & Mindmaps", icon: "✍️", description: "Offline notes vault, Markdown editor & graph mindmap canvas.", sector: "routine", badge: "NOTES" },

  // 2. Prelims Sector
  { path: "/pyqs", label: "Prelims PYQ Arena", icon: "📝", description: "Chapter-wise UPSC Prelims archive with trap diagnostics & elimination lab.", sector: "prelims", badge: "PRELIMS" },
  { path: "/tests", label: "Mock Test Series", icon: "🎯", description: "Timed sectional & yearly mock tests with negative marking analytics.", sector: "prelims", badge: "TESTS" },
  { path: "/csat", label: "CSAT Logic & Math Lab", icon: "📐", description: "Speed Math trainer, Syllogisms Venn Studio & Paper II drills.", sector: "prelims", badge: "CSAT" },
  { path: "/performance", label: "Performance & Mistake Diagnostics", icon: "📊", description: "6-Axis GS Radar, Mistake Anatomy Lab, Cut-off Comparator & Trend Forecaster.", sector: "prelims", badge: "RADAR" },
  { path: "/3d-zone", label: "Interactive Visual Labs", icon: "🌌", description: "Canvas-based interactive atlases: Geography, History, Economy & Polity.", sector: "prelims", badge: "VISUAL LABS" },

  // 3. Mains Sector
  { path: "/mains-pyqs", label: "Mains PYQ Command Center", icon: "🏛️", description: "UPSC Mains workspace with directive breakdowns, rubrics & JSON/PDF import.", sector: "mains", badge: "MAINS PYQ" },
  { path: "/mains-writing", label: "Mains Speed Lab & QCAB", icon: "⏱️", description: "Timed 10 & 15-marker answer lab with WPM tracking, diagram studio & QCAB export.", sector: "mains", badge: "SPEED LAB" },
  { path: "/essay", label: "Essay Studio & Lab", icon: "🖋️", description: "250-mark UPSC Essay frameworks, quotes vault & AI rubric grading.", sector: "mains", badge: "ESSAY" },
  { path: "/ethics", label: "Ethics & Dilemma Simulator", icon: "⚖️", description: "GS-4 Case Studies, stakeholder mapping, ethical dilemmas & Nolan principles.", sector: "mains", badge: "ETHICS" },
  { path: "/optional", label: "Anthropology & Sociology Hub", icon: "🏛️", description: "Complete Paper 1/2 syllabus mapping, PYQs, full model answers & thinkers for Anthropology & Sociology.", sector: "mains", badge: "OPTIONAL" },

  // 4. Recall & Community Sanctuary
  { path: "/revision", label: "SM-2 Spaced Revision", icon: "🔄", description: "Spaced repetition flashcards & forgetting curve memory drills.", sector: "routine", badge: "SM-2 MEMORY" },
  { path: "/study-room", label: "Virtual Peer Study Sanctuary", icon: "👥", description: "Peer accountability study halls with Realtime presence, Pomodoro & ambient sound.", sector: "peer", badge: "PEER HALL" },
  { path: "/voice-notes", label: "Voice Notes & Audio Studio", icon: "🎙️", description: "Speech-to-text dictation for rapid revision and walk-and-learn study.", sector: "routine", badge: "AUDIO" },
  { path: "/leaderboard", label: "National Cadet Leaderboard", icon: "🏆", description: "Cadet rankings, XP badges, streaks, and peer comparison.", sector: "peer", badge: "RANKINGS" },

  // 5. Personality & Mentorship
  { path: "/interview", label: "Personality Test Simulator", icon: "🎙️", description: "DAF Profiler & board viva simulator with AI follow-up questions.", sector: "peer", badge: "INTERVIEW" },
  { path: "/chill-zone", label: "Cognitive Arcade", icon: "🎮", description: "Focus & reaction study-break games with score tracking.", sector: "system", badge: "ARCADE" },
  { path: "/assistant", label: "AI Strategic Mentor", icon: "🤖", description: "Conversational AI mentor for strategy, answers & doubt clearance.", sector: "system", badge: "AI MENTOR" },

  // 6. System & Management
  { path: "/profile", label: "Cadet Dossier & DAF", icon: "👤", description: "Cadet DAF details, optional subject, target year & rank telemetry.", sector: "system", badge: "DOSSIER" },
  { path: "/settings", label: "System Preferences", icon: "⚙️", description: "Audio synthesis toggles, AI model selection & offline sync.", sector: "system", badge: "CONFIG" },
  { path: "/notifications", label: "Notification Center", icon: "🔔", description: "Spaced repetition alerts, streak reminders & Telegram dispatches.", sector: "system", badge: "ALERTS" },
  { path: "/admin", label: "Admin & Telemetry Hub", icon: "👑", description: "Live cadet telemetry, Telegram broadcast dispatch & DB health monitor.", sector: "system", badge: "ADMIN" },
];

