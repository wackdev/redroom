"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { sound } from "@/lib/audio/sound-engine";
import { getBrowserClient, isSupabaseConfigured } from "@/lib/db/supabase";
import {
  getLocalPresenceIdentity,
  subscribeToRoomPresence,
} from "@/lib/realtime/presence-channel";

interface PeerOpponent {
  id: string;
  name: string;
  avatar: string;
  rank: string;
  city: string;
  hp: number;
  score: number;
  streak: number;
  currentAnswer: string | null;
  isReady: boolean;
  isBot: boolean;
}

interface RoomPeerPresence {
  userId: string;
  displayName: string;
  joinedAt: string;
}

interface BattleQuestion {
  id?: string;
  subject?: string;
  question: string;
  correctAnswer?: string;
  correct_answer?: string;
  options?: Array<{ id?: string; key?: string; text: string }>;
  option_a?: string;
  option_b?: string;
  option_c?: string;
  option_d?: string;
}

const AI_BOT_POOL: Omit<PeerOpponent, "hp" | "score" | "streak" | "currentAnswer" | "isReady" | "isBot">[] = [
  { id: "bot-1", name: "AI Bot · Polity", avatar: "🤖", rank: "Practice Tier I", city: "Simulated" },
  { id: "bot-2", name: "AI Bot · Economy", avatar: "🤖", rank: "Practice Tier II", city: "Simulated" },
  { id: "bot-3", name: "AI Bot · History", avatar: "🤖", rank: "Practice Tier II", city: "Simulated" },
  { id: "bot-4", name: "AI Bot · Geography", avatar: "🤖", rank: "Practice Tier III", city: "Simulated" },
  { id: "bot-5", name: "AI Bot · Environment", avatar: "🤖", rank: "Practice Tier III", city: "Simulated" },
  { id: "bot-6", name: "AI Bot · Sci & Tech", avatar: "🤖", rank: "Practice Tier IV", city: "Simulated" },
  { id: "bot-7", name: "AI Bot · Ethics", avatar: "🤖", rank: "Practice Tier IV", city: "Simulated" },
];

const ROOM_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function sanitizeBattleCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
}

function generateBattleRoomCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += ROOM_CODE_CHARS.charAt(Math.floor(Math.random() * ROOM_CODE_CHARS.length));
  }
  return code;
}

function getCorrectKey(q: BattleQuestion): string {
  return String(q.correctAnswer || q.correct_answer || "A").toUpperCase();
}

const ARTICLE_SNIPER_BANK = [
  { article: "Article 32", correct: "Right to Constitutional Remedies", options: ["Financial Emergency", "Right to Constitutional Remedies", "Election Commission", "Pardoning Power"] },
  { article: "Article 280", correct: "Finance Commission", options: ["CAG of India", "Finance Commission", "Inter-State Council", "Special Leave Petition"] },
  { article: "Article 324", correct: "Election Commission of India", options: ["UPSC Mandate", "Attorney General", "Election Commission of India", "National Emergency"] },
  { article: "Article 356", correct: "President's Rule in States", options: ["Right to Equality", "President's Rule in States", "Joint Sitting of Parliament", "Ordinance Making"] },
  { article: "Article 368", correct: "Parliamentary Power to Amend Constitution", options: ["Panchayati Raj", "Parliamentary Power to Amend Constitution", "Money Bills", "Delimitation"] },
  { article: "Article 44", correct: "Uniform Civil Code (DPSP)", options: ["Fundamental Duties", "Uniform Civil Code (DPSP)", "High Court Writs", "Judicial Review"] },
  { article: "Article 148", correct: "Comptroller & Auditor General (CAG)", options: ["Finance Commission", "Comptroller & Auditor General (CAG)", "Vice President", "Solicitor General"] },
  { article: "Article 123", correct: "Presidential Ordinance Making Power", options: ["Pardoning Power", "Presidential Ordinance Making Power", "Supreme Court Advisory", "Annual Financial Statement"] },
];

export default function MultiplayerBattleArena({ onExit }: { onExit: () => void }) {
  const identityRef = useRef<{ userId: string; displayName: string } | null>(null);
  if (typeof window !== "undefined" && !identityRef.current) {
    identityRef.current = getLocalPresenceIdentity();
  }
  const userName = identityRef.current?.displayName || "Aspirant";
  const selfUserId = identityRef.current?.userId || "local_user";

  // Game Mode
  const [gameMode, setGameMode] = useState<
    | "lobby"
    | "pvp_waiting"
    | "1v1_battle"
    | "ludo_conquest"
    | "battle_royale"
    | "dm_tycoon"
    | "article_sniper"
    | "game_over"
  >("lobby");
  const [battleType, setBattleType] = useState<"solo_ai" | "room_pvp">("solo_ai");
  const [lobbyLiveCount, setLobbyLiveCount] = useState<number>(0);
  const [realtimeConfigured, setRealtimeConfigured] = useState<boolean>(true);
  const [lastModeSummary, setLastModeSummary] = useState<string>("");

  // 1v1 Battle State
  const [opponent, setOpponent] = useState<PeerOpponent | null>(null);
  const [currentRound, setCurrentRound] = useState(0);
  const [myHp, setMyHp] = useState(100);
  const [myScore, setMyScore] = useState(0);
  const [myStreak, setMyStreak] = useState(0);
  const [roundTimer, setRoundTimer] = useState(15);
  const [myAnswer, setMyAnswer] = useState<string | null>(null);
  const [roundQuestions, setRoundQuestions] = useState<BattleQuestion[]>([]);
  const [roomCode, setRoomCode] = useState("");
  const [customRoomInput, setCustomRoomInput] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);
  const [pvpError, setPvpError] = useState<string | null>(null);
  const [opponentDisconnected, setOpponentDisconnected] = useState(false);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [liveEmote, setLiveEmote] = useState<{ emoji: string; from: string } | null>(null);

  // Ludo Conquest State (Solo vs AI Bot)
  const [ludoPosition, setLudoPosition] = useState(0);
  const [ludoOpponentPos, setLudoOpponentPos] = useState(0);
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [ludoTileEvent, setLudoTileEvent] = useState<string | null>(null);

  // Battle Royale State (Solo vs AI Bots)
  const [brAliveCount, setBrAliveCount] = useState(10);
  const [brWave, setBrWave] = useState(1);
  const [brCadets, setBrCadets] = useState<Array<{ name: string; city: string; alive: boolean }>>([]);

  // DM Tycoon State (Solo Crisis Simulator)
  const [districtBudget, setDistrictBudget] = useState(100);
  const [districtHappiness, setDistrictHappiness] = useState(85);
  const [districtHDI, setDistrictHDI] = useState(0.72);
  const [tycoonTurn, setTycoonTurn] = useState(1);
  const [currentCrisis, setCurrentCrisis] = useState<{
    title: string;
    options: Array<{ label: string; budget: number; happiness: number; hdi: number }>;
  } | null>(null);

  // Article Sniper State (Solo Speed Drill)
  const [sniperIndex, setSniperIndex] = useState(0);
  const [sniperScore, setSniperScore] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const advanceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const botAnswerTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const emoteTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pvpChannelRef = useRef<ReturnType<ReturnType<typeof getBrowserClient>["channel"]> | null>(null);
  const roundResolvedRef = useRef<number>(-1);
  const matchStartedRef = useRef<boolean>(false);
  const myHpRef = useRef(100);
  const oppHpRef = useRef(100);
  const oppAnswerRef = useRef<string | null>(null);

  useEffect(() => {
    myHpRef.current = myHp;
  }, [myHp]);

  useEffect(() => {
    oppHpRef.current = opponent?.hp ?? 100;
    oppAnswerRef.current = opponent?.currentAnswer ?? null;
  }, [opponent]);

  // Subscribe to real ephemeral lobby presence (zero fake online counts, zero Postgres writes)
  useEffect(() => {
    const sub = subscribeToRoomPresence("battle-arena-lobby", { status: "Online" }, (peers) => {
      setLobbyLiveCount(peers.length);
    });
    if (sub) {
      setRealtimeConfigured(true);
      return sub.unsubscribe;
    }
    setRealtimeConfigured(false);
    setLobbyLiveCount(0);
    return undefined;
  }, []);

  const cleanupPvpChannel = useCallback(() => {
    if (pvpChannelRef.current) {
      try {
        const supabase = getBrowserClient();
        void supabase.removeChannel(pvpChannelRef.current);
      } catch {}
      pvpChannelRef.current = null;
    }
    matchStartedRef.current = false;
  }, []);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (advanceTimeoutRef.current) {
      clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }
    if (botAnswerTimeoutRef.current) {
      clearTimeout(botAnswerTimeoutRef.current);
      botAnswerTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      cleanupPvpChannel();
      if (emoteTimeoutRef.current) clearTimeout(emoteTimeoutRef.current);
    };
  }, [clearTimers, cleanupPvpChannel]);

  const showEmote = useCallback((emoji: string, from: string) => {
    setLiveEmote({ emoji, from });
    if (emoteTimeoutRef.current) clearTimeout(emoteTimeoutRef.current);
    emoteTimeoutRef.current = setTimeout(() => setLiveEmote(null), 2500);
  }, []);

  const resetDuelScores = useCallback(() => {
    clearTimers();
    roundResolvedRef.current = -1;
    setMyHp(100);
    myHpRef.current = 100;
    setMyScore(0);
    setMyStreak(0);
    setCurrentRound(0);
    setMyAnswer(null);
    setRoundTimer(15);
    setOpponentDisconnected(false);
    setPvpError(null);
  }, [clearTimers]);

  const fetchDuelQuestions = useCallback(async (): Promise<BattleQuestion[]> => {
    try {
      const res = await fetch("/api/pyq?limit=5&random=true");
      const json = await res.json();
      if (json?.success && Array.isArray(json.data?.questions) && json.data.questions.length > 0) {
        return json.data.questions as BattleQuestion[];
      }
    } catch {}
    return [];
  }, []);

  // Solo vs AI Practice (explicitly transparent simulated opponent — never masquerades as real users)
  const startSoloVsAI = async () => {
    sound.playSelect();
    cleanupPvpChannel();
    resetDuelScores();
    setBattleType("solo_ai");
    setRoomCode("");
    setIsLoadingQuestions(true);

    const questions = await fetchDuelQuestions();
    setIsLoadingQuestions(false);

    if (questions.length === 0) {
      setPvpError("Could not load practice questions right now. Please try again.");
      setGameMode("lobby");
      return;
    }

    const bot = AI_BOT_POOL[Math.floor(Math.random() * AI_BOT_POOL.length)];
    setRoundQuestions(questions);
    setOpponent({
      ...bot,
      hp: 100,
      score: 0,
      streak: 0,
      currentAnswer: null,
      isReady: true,
      isBot: true,
    });
    oppHpRef.current = 100;
    setGameMode("1v1_battle");
    sound.playWarp();
  };

  // Real Room Code PvP via Supabase Realtime (presence + broadcast, zero Postgres writes, zero fake bots)
  const enterPvpRoom = (rawCode?: string) => {
    const code = sanitizeBattleCode(rawCode || "") || generateBattleRoomCode();
    sound.playSelect();
    cleanupPvpChannel();
    resetDuelScores();
    setBattleType("room_pvp");
    setRoomCode(code);
    setCustomRoomInput("");
    setCopiedCode(false);
    setRoundQuestions([]);
    setOpponent(null);
    setGameMode("pvp_waiting");

    if (!isSupabaseConfigured()) {
      setPvpError(
        "Real-time PvP requires live Supabase Realtime configuration. Switch to Solo vs AI Practice to play offline."
      );
      return;
    }

    try {
      const supabase = getBrowserClient();
      const channel = supabase.channel(`battle_room_${code}`, {
        config: {
          presence: { key: selfUserId },
          broadcast: { self: false },
        },
      });
      pvpChannelRef.current = channel;

      channel
        .on("presence", { event: "sync" }, () => {
          const state = channel.presenceState<RoomPeerPresence>();
          const peers: RoomPeerPresence[] = [];
          for (const [key, entries] of Object.entries(state)) {
            const entry = entries[entries.length - 1];
            if (entry) {
              peers.push({
                userId: entry.userId || key,
                displayName: entry.displayName || "Aspirant",
                joinedAt: entry.joinedAt || new Date().toISOString(),
              });
            }
          }

          const rival = peers.find((p) => p.userId !== selfUserId);
          if (!rival) {
            if (matchStartedRef.current) {
              setOpponentDisconnected(true);
            }
            return;
          }

          setOpponentDisconnected(false);
          if (!matchStartedRef.current) {
            matchStartedRef.current = true;
            setOpponent({
              id: rival.userId,
              name: rival.displayName,
              avatar: "🧑‍🎓",
              rank: "Live Room Peer",
              city: `Room ${code}`,
              hp: 100,
              score: 0,
              streak: 0,
              currentAnswer: null,
              isReady: true,
              isBot: false,
            });
            oppHpRef.current = 100;

            // Deterministic host election so both players receive the exact same 5 PYQs
            const isHost = selfUserId.localeCompare(rival.userId) <= 0;
            if (isHost) {
              void fetchDuelQuestions().then((questions) => {
                if (questions.length === 0) {
                  setPvpError("Could not load PYQs for this match. Please try again.");
                  return;
                }
                setRoundQuestions(questions);
                setGameMode("1v1_battle");
                sound.playWarp();
                void channel.send({
                  type: "broadcast",
                  event: "match_start",
                  payload: { questions, hostUserId: selfUserId },
                });
              });
            }
          }
        })
        .on("broadcast", { event: "match_start" }, (msg: { payload?: { questions?: BattleQuestion[] } }) => {
          const questions = msg?.payload?.questions;
          if (Array.isArray(questions) && questions.length > 0) {
            setRoundQuestions(questions);
            setCurrentRound(0);
            setRoundTimer(15);
            setMyAnswer(null);
            setGameMode("1v1_battle");
            sound.playWarp();
          }
        })
        .on(
          "broadcast",
          { event: "round_answer" },
          (msg: {
            payload?: { userId?: string; roundIndex?: number; answerKey?: string; isCorrect?: boolean };
          }) => {
            const payload = msg?.payload;
            if (!payload || payload.userId === selfUserId) return;
            setOpponent((prev) => {
              if (!prev) return null;
              const nextScore = payload.isCorrect ? prev.score + 100 + prev.streak * 25 : prev.score;
              const nextStreak = payload.isCorrect ? prev.streak + 1 : 0;
              return {
                ...prev,
                currentAnswer: payload.answerKey || "?",
                score: nextScore,
                streak: nextStreak,
              };
            });
          }
        )
        .on("broadcast", { event: "emote" }, (msg: { payload?: { userId?: string; emoji?: string; name?: string } }) => {
          const payload = msg?.payload;
          if (payload?.emoji && payload.userId !== selfUserId) {
            showEmote(payload.emoji, payload.name || "Opponent");
          }
        })
        .subscribe((status) => {
          if (status === "SUBSCRIBED") {
            void channel.track({
              userId: selfUserId,
              displayName: userName,
              joinedAt: new Date().toISOString(),
            } satisfies RoomPeerPresence);
          }
        });
    } catch {
      setPvpError("Unable to open real-time battle room. Try Solo vs AI Practice instead.");
    }
  };

  const leaveToLobby = useCallback(() => {
    clearTimers();
    cleanupPvpChannel();
    setPvpError(null);
    setOpponentDisconnected(false);
    setGameMode("lobby");
  }, [clearTimers, cleanupPvpChannel]);

  const handleCopyRoomCode = async () => {
    if (!roomCode) return;
    try {
      await navigator.clipboard.writeText(roomCode);
      sound.playVictory();
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      window.prompt("Share this PvP battle room code:", roomCode);
    }
  };

  // Resolve current round exactly once
  const resolveRound = useCallback(
    (chosenAnswer: string | null) => {
      if (roundResolvedRef.current === currentRound) return;
      const q = roundQuestions[currentRound];
      if (!q) return;
      roundResolvedRef.current = currentRound;

      const correctKey = getCorrectKey(q);
      const isMeCorrect = chosenAnswer === correctKey;

      let nextMyHp = myHpRef.current;
      let nextOppHp = oppHpRef.current;

      if (isMeCorrect) {
        sound.playVictory();
        setMyScore((s) => s + 100 + myStreak * 25);
        setMyStreak((s) => s + 1);
        nextOppHp = Math.max(0, nextOppHp - 25);
        oppHpRef.current = nextOppHp;
        setOpponent((opp) => (opp ? { ...opp, hp: nextOppHp } : null));
      } else {
        sound.playLock();
        setMyStreak(0);
        nextMyHp = Math.max(0, nextMyHp - 20);
        myHpRef.current = nextMyHp;
        setMyHp(nextMyHp);
      }

      if (battleType === "solo_ai" && opponent?.isBot) {
        const botCorrect = Math.random() > 0.4;
        const botChosen =
          oppAnswerRef.current ||
          (botCorrect ? correctKey : ["A", "B", "C", "D"].filter((k) => k !== correctKey)[0]);
        setOpponent((prev) =>
          prev
            ? {
                ...prev,
                currentAnswer: botChosen,
                score: botCorrect ? prev.score + 100 + prev.streak * 25 : prev.score,
                streak: botCorrect ? prev.streak + 1 : 0,
              }
            : null
        );
      }

      advanceTimeoutRef.current = setTimeout(() => {
        if (currentRound + 1 < roundQuestions.length && nextMyHp > 0 && nextOppHp > 0) {
          setCurrentRound((r) => r + 1);
          setMyAnswer(null);
          setRoundTimer(15);
          setOpponent((opp) => (opp ? { ...opp, currentAnswer: null } : null));
        } else {
          sound.playVictory();
          setLastModeSummary(
            battleType === "room_pvp"
              ? `Live PvP Room ${roomCode} complete. Your score: ${myScore + (isMeCorrect ? 100 + myStreak * 25 : 0)}.`
              : `Solo vs AI Practice complete. Your score: ${myScore + (isMeCorrect ? 100 + myStreak * 25 : 0)}.`
          );
          cleanupPvpChannel();
          setGameMode("game_over");
        }
      }, 1800);
    },
    [currentRound, roundQuestions, myStreak, myScore, battleType, opponent?.isBot, roomCode, cleanupPvpChannel]
  );

  // 1v1 Timer Loop
  useEffect(() => {
    if (gameMode !== "1v1_battle" || !roundQuestions[currentRound]) return;

    if (roundTimer > 0 && !myAnswer) {
      timerRef.current = setTimeout(() => {
        setRoundTimer((prev) => prev - 1);
      }, 1000);
    } else if (roundTimer === 0 && roundResolvedRef.current !== currentRound) {
      resolveRound(myAnswer);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [roundTimer, myAnswer, gameMode, currentRound, roundQuestions, resolveRound]);

  // In Live PvP, resolve immediately once both players have answered
  useEffect(() => {
    if (
      gameMode === "1v1_battle" &&
      battleType === "room_pvp" &&
      myAnswer &&
      opponent?.currentAnswer &&
      roundResolvedRef.current !== currentRound
    ) {
      resolveRound(myAnswer);
    }
  }, [gameMode, battleType, myAnswer, opponent?.currentAnswer, currentRound, resolveRound]);

  const handleSelectAnswer = (key: string) => {
    if (myAnswer || roundResolvedRef.current === currentRound) return;
    const q = roundQuestions[currentRound];
    if (!q) return;

    setMyAnswer(key);
    sound.playSelect();

    const isCorrect = key === getCorrectKey(q);
    if (battleType === "room_pvp" && pvpChannelRef.current) {
      void pvpChannelRef.current.send({
        type: "broadcast",
        event: "round_answer",
        payload: {
          userId: selfUserId,
          roundIndex: currentRound,
          answerKey: key,
          isCorrect,
        },
      });
    } else {
      botAnswerTimeoutRef.current = setTimeout(() => {
        resolveRound(key);
      }, 450);
    }
  };

  const triggerEmote = (emoji: string) => {
    sound.playHover();
    showEmote(emoji, "You");
    if (battleType === "room_pvp" && pvpChannelRef.current) {
      void pvpChannelRef.current.send({
        type: "broadcast",
        event: "emote",
        payload: { userId: selfUserId, emoji, name: userName },
      });
    }
  };

  // Start Ludo Conquest (Solo vs AI Bot)
  const startLudoConquest = () => {
    sound.playSelect();
    setLudoPosition(0);
    setLudoOpponentPos(0);
    setDiceValue(null);
    setLudoTileEvent("Solo practice board vs AI Bot · Policy across 24 ministry tiles.");
    setGameMode("ludo_conquest");
  };

  const rollDice = () => {
    if (isRolling) return;
    setIsRolling(true);
    sound.playHover();

    setTimeout(() => {
      const rolled = Math.floor(Math.random() * 6) + 1;
      setDiceValue(rolled);
      const nextPos = (ludoPosition + rolled) % 24;
      setLudoPosition(nextPos);
      setIsRolling(false);
      sound.playVictory();

      const events = [
        "🏛️ NITI Aayog Saturation Tile: Good governance milestone!",
        "⚠️ Fiscal Deficit Trap: Review inflation vs monetary policy!",
        "⚖️ Supreme Court Landmark Verdict Tile: Constitutional recall!",
        "🌾 MSP Procurement Zone: Agriculture policy review!",
        "🚀 ISRO Space Station Hub: Sci & Tech boost!",
        "🛡️ National Security Audit: Passed zero-defect inspection!",
      ];
      setLudoTileEvent(`Rolled ${rolled}! ${events[nextPos % events.length]}`);

      setTimeout(() => {
        const oppRoll = Math.floor(Math.random() * 6) + 1;
        setLudoOpponentPos((p) => (p + oppRoll) % 24);
      }, 800);
    }, 600);
  };

  // Start Battle Royale (Solo vs AI Bots)
  const startBattleRoyale = () => {
    sound.playSelect();
    const soloRoster = [
      { name: userName, city: "You", alive: true },
      { name: "AI Bot · GS-1", city: "Simulated", alive: true },
      { name: "AI Bot · Polity", city: "Simulated", alive: true },
      { name: "AI Bot · History", city: "Simulated", alive: true },
      { name: "AI Bot · Geography", city: "Simulated", alive: true },
      { name: "AI Bot · Economy", city: "Simulated", alive: true },
      { name: "AI Bot · Env & Eco", city: "Simulated", alive: true },
      { name: "AI Bot · Sci & Tech", city: "Simulated", alive: true },
      { name: "AI Bot · IR", city: "Simulated", alive: true },
      { name: "AI Bot · Ethics", city: "Simulated", alive: true },
    ];
    setBrCadets(soloRoster);
    setBrAliveCount(10);
    setBrWave(1);
    setGameMode("battle_royale");
    sound.playWarp();
  };

  // Start DM Tycoon (Solo)
  const startDMTycoon = () => {
    sound.playSelect();
    setDistrictBudget(100);
    setDistrictHappiness(85);
    setDistrictHDI(0.72);
    setTycoonTurn(1);
    setCurrentCrisis({
      title: "🌊 River Embankment Breach Threatening 14 Gram Panchayats",
      options: [
        { label: "Deploy SDRF & construct sandbag spurs (Cost: ₹15 Cr)", budget: -15, happiness: +10, hdi: +0.02 },
        { label: "Evacuate villagers to cyclone shelters & issue DBT relief (Cost: ₹25 Cr)", budget: -25, happiness: +15, hdi: +0.03 },
        { label: "Wait for Central Flood Relief Commission advisory (Cost: ₹0 Cr)", budget: 0, happiness: -20, hdi: -0.05 },
      ],
    });
    setGameMode("dm_tycoon");
  };

  const handleDMOption = (opt: { budget: number; happiness: number; hdi: number }) => {
    sound.playVictory();
    const nextBudget = Math.max(0, districtBudget + opt.budget);
    const nextHappiness = Math.min(100, Math.max(0, districtHappiness + opt.happiness));
    const nextHDI = +(districtHDI + opt.hdi).toFixed(2);
    setDistrictBudget(nextBudget);
    setDistrictHappiness(nextHappiness);
    setDistrictHDI(nextHDI);

    if (tycoonTurn < 3) {
      setTycoonTurn((t) => t + 1);
      setCurrentCrisis({
        title: "🌾 Seasonal Crop Failure & Agri-Market Glut Crisis",
        options: [
          { label: "Set up 10 direct PM-AASHA procurement centres (Cost: ₹20 Cr)", budget: -20, happiness: +12, hdi: +0.02 },
          { label: "Provide interest subvention on Kisan Credit Cards (Cost: ₹10 Cr)", budget: -10, happiness: +8, hdi: +0.01 },
          { label: "Advise farmers to hold inventory in private warehouses", budget: 0, happiness: -15, hdi: -0.02 },
        ],
      });
    } else {
      sound.playVictory();
      setLastModeSummary(
        `Solo DM Crisis simulation complete. Final Budget: ₹${nextBudget} Cr · Happiness: ${nextHappiness}% · HDI: ${nextHDI}.`
      );
      setGameMode("game_over");
    }
  };

  // Start Article Sniper (Solo)
  const startArticleSniper = () => {
    sound.playSelect();
    setSniperIndex(0);
    setSniperScore(0);
    setGameMode("article_sniper");
  };

  const handleSniperChoice = (opt: string) => {
    const curr = ARTICLE_SNIPER_BANK[sniperIndex];
    const nextScore = opt === curr.correct ? sniperScore + 50 : sniperScore;
    if (opt === curr.correct) {
      sound.playVictory();
    } else {
      sound.playLock();
    }
    setSniperScore(nextScore);

    if (sniperIndex + 1 < ARTICLE_SNIPER_BANK.length) {
      setSniperIndex((i) => i + 1);
    } else {
      sound.playVictory();
      setLastModeSummary(`Solo Article Lightning Sniper complete. Score: ${nextScore} / ${ARTICLE_SNIPER_BANK.length * 50}.`);
      setGameMode("game_over");
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Top Breadcrumb & Live Lobby Presence */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              cleanupPvpChannel();
              clearTimers();
              onExit();
            }}
            className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 font-mono text-xs font-bold text-gray-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            ← Exit to Arcade
          </button>
          <span className="h-4 w-[1px] bg-white/10" />
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                realtimeConfigured ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
              }`}
            />
            <span className="font-mono text-xs font-bold text-emerald-400 uppercase">
              Practice &amp; Live Room Code Arena
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-gray-400">
          {realtimeConfigured ? (
            <>
              <span>Live in Arena Lobby:</span>
              <span className="text-amber-400 font-bold">{lobbyLiveCount}</span>
            </>
          ) : (
            <span className="text-amber-300">Offline Mode (Solo vs AI Practice)</span>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. LOBBY VIEW                                                             */}
      {/* ========================================================================= */}
      {gameMode === "lobby" && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-amber-500/30 bg-gradient-to-r from-[#1c1305] via-[#120c03] to-[#070709] p-6 sm:p-8 space-y-4">
            <span className="font-mono text-[10px] font-black tracking-widest text-amber-400 uppercase">
              TRANSPARENT MULTIPLAYER &amp; SOLO PRACTICE
            </span>
            <h2 className="font-mono text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">
              UPSC Battle &amp; Drill Arena
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 max-w-2xl leading-relaxed">
              Play instant <strong>Solo vs AI Practice</strong> duels against simulated bots, or create a{" "}
              <strong>Real Room Code (PvP)</strong> to challenge a real friend live via ephemeral Realtime channels.
            </p>

            {pvpError && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
                {pvpError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
              <button
                onClick={() => void startSoloVsAI()}
                disabled={isLoadingQuestions}
                className="p-4 rounded-2xl text-left bg-gradient-to-r from-amber-500/20 to-yellow-500/10 border border-amber-500/40 hover:border-amber-400 transition shadow-lg space-y-1 cursor-pointer disabled:opacity-60"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">⚡</span>
                  <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 uppercase font-bold">
                    Solo vs AI
                  </span>
                </div>
                <span className="text-xs font-bold text-amber-300 block">
                  {isLoadingQuestions ? "Loading PYQs..." : "1v1 Solo vs AI Practice"}
                </span>
                <span className="text-[11px] text-gray-400 block">
                  5-round Prelims duel vs simulated AI Bot
                </span>
              </button>

              <button
                onClick={() => enterPvpRoom()}
                className="p-4 rounded-2xl text-left bg-emerald-500/15 border border-emerald-500/40 hover:border-emerald-400 transition shadow-lg space-y-1 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">👥</span>
                  <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 uppercase font-bold">
                    Real PvP
                  </span>
                </div>
                <span className="text-xs font-bold text-emerald-300 block">
                  Create Real Room Code (PvP)
                </span>
                <span className="text-[11px] text-gray-400 block">
                  Wait for a real friend — zero fake bots
                </span>
              </button>

              <button
                onClick={startDMTycoon}
                className="p-4 rounded-2xl text-left bg-blue-500/10 border border-blue-500/30 hover:border-blue-400 transition shadow-lg space-y-1 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">🏛️</span>
                  <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-blue-400/20 text-blue-200 uppercase font-bold">
                    Solo
                  </span>
                </div>
                <span className="text-xs font-bold text-blue-300 block">District Magistrate Tycoon</span>
                <span className="text-[11px] text-gray-400 block">
                  Manage ₹100 Cr budget &amp; solve flash crises
                </span>
              </button>

              <button
                onClick={startArticleSniper}
                className="p-4 rounded-2xl text-left bg-teal-500/10 border border-teal-500/30 hover:border-teal-400 transition shadow-lg space-y-1 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">🎯</span>
                  <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-teal-400/20 text-teal-200 uppercase font-bold">
                    Solo
                  </span>
                </div>
                <span className="text-xs font-bold text-teal-300 block">Article Lightning Sniper</span>
                <span className="text-[11px] text-gray-400 block">
                  Fast recall matching for Polity articles
                </span>
              </button>

              <button
                onClick={startLudoConquest}
                className="p-4 rounded-2xl text-left bg-white/5 border border-white/10 hover:border-white/20 transition shadow-lg space-y-1 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">🎲</span>
                  <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-white/10 text-gray-300 uppercase font-bold">
                    vs AI Bot
                  </span>
                </div>
                <span className="text-xs font-bold text-white block">Ludo Policy Grand Conquest</span>
                <span className="text-[11px] text-gray-400 block">
                  24-tile ministry board practice vs AI Bot
                </span>
              </button>

              <button
                onClick={startBattleRoyale}
                className="p-4 rounded-2xl text-left bg-purple-500/10 border border-purple-500/30 hover:border-purple-400 transition shadow-lg space-y-1 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">👑</span>
                  <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-purple-400/20 text-purple-200 uppercase font-bold">
                    vs AI Bots
                  </span>
                </div>
                <span className="text-xs font-bold text-purple-300 block">10-Slot Practice Bracket</span>
                <span className="text-[11px] text-gray-400 block">
                  Simulated bracket preview with AI Bots
                </span>
              </button>
            </div>
          </div>

          {/* Join Real PvP Room by Code */}
          <div className="p-6 rounded-3xl bg-[#0c0c0f] border border-white/10 space-y-3">
            <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span>🔑</span> Join Real Room Code (PvP)
            </h3>
            <p className="text-xs text-gray-400">
              Enter a friend&apos;s room code to connect directly over Supabase Realtime. No AI bot is ever silently substituted.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (sanitizeBattleCode(customRoomInput).length >= 3) {
                  enterPvpRoom(customRoomInput);
                } else {
                  setPvpError("Enter a room code of at least 3 letters/numbers.");
                }
              }}
              className="flex flex-wrap items-center gap-3 max-w-md"
            >
              <input
                type="text"
                placeholder="Enter Room Code (e.g. AB12CD)..."
                value={customRoomInput}
                onChange={(e) => {
                  setCustomRoomInput(sanitizeBattleCode(e.target.value));
                  if (pvpError) setPvpError(null);
                }}
                maxLength={12}
                className="flex-1 min-w-[180px] px-4 py-2.5 rounded-xl text-xs text-white placeholder-gray-500 bg-black/50 border border-white/10 focus:border-emerald-400 focus:outline-none uppercase font-mono"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-black bg-emerald-400 hover:bg-emerald-300 transition cursor-pointer"
              >
                Join PvP Room →
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. REAL PVP WAITING ROOM (ZERO FAKE BOTS)                                 */}
      {/* ========================================================================= */}
      {gameMode === "pvp_waiting" && (
        <div className="p-8 sm:p-12 rounded-3xl bg-[#09090c] border border-emerald-500/30 text-center space-y-6 shadow-2xl">
          <div className="w-14 h-14 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <div className="space-y-2">
            <span className="inline-block font-mono text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Real Room Code (PvP) · Zero Bots
            </span>
            <h3 className="font-mono text-xl font-bold text-white">
              {pvpError ? "Unable to Start PvP Room" : "Waiting for opponent..."}
            </h3>
            <p className="text-xs text-gray-400 max-w-md mx-auto">
              {pvpError ||
                "Share this room code with a friend. The match begins automatically the moment a second real player joins the same code."}
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center justify-center gap-3 px-5 py-3 rounded-2xl bg-black/60 border border-white/10">
            <span className="font-mono text-xs text-gray-400">Room Code:</span>
            <span className="font-mono text-xl font-black tracking-widest text-amber-400">
              {roomCode}
            </span>
            <button
              onClick={handleCopyRoomCode}
              className="px-3 py-1.5 rounded-xl font-mono text-xs font-bold text-black bg-[#D8A63A] hover:bg-[#F4C95D] transition cursor-pointer"
            >
              {copiedCode ? "✔ Copied" : "Copy Code"}
            </button>
          </div>

          <div className="flex items-center justify-center gap-6 pt-2">
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-2xl mx-auto mb-2">
                🧑‍🎓
              </div>
              <span className="text-xs font-bold text-white block">{userName}</span>
              <span className="text-[10px] text-emerald-400">Ready</span>
            </div>

            <span className="font-mono text-2xl font-black text-amber-400">VS</span>

            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl mx-auto mb-2 animate-pulse">
                ⏳
              </div>
              <span className="text-xs font-bold text-gray-400 block">Waiting for opponent...</span>
              <span className="text-[10px] text-gray-500">Real peer required</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => void startSoloVsAI()}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-black bg-[#D8A63A] hover:bg-[#F4C95D] transition cursor-pointer"
            >
              Switch to Solo vs AI Practice
            </button>
            <button
              onClick={leaveToLobby}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-gray-300 bg-white/5 border border-white/10 hover:bg-white/10 transition cursor-pointer"
            >
              Cancel &amp; Back to Lobby
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. 1v1 DUEL ARENA (SOLO VS AI OR REAL PVP ROOM)                           */}
      {/* ========================================================================= */}
      {gameMode === "1v1_battle" && opponent && roundQuestions[currentRound] && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-2xl bg-white/[0.03] border border-white/10 font-mono text-[11px]">
            <span className={battleType === "room_pvp" ? "text-emerald-400 font-bold" : "text-amber-300 font-bold"}>
              {battleType === "room_pvp"
                ? `👥 Real Room Code (PvP) · Code: ${roomCode}`
                : "🤖 Solo vs AI Practice (Simulated Opponent)"}
            </span>
            <button
              onClick={leaveToLobby}
              className="text-gray-400 hover:text-white underline cursor-pointer"
            >
              Leave Match
            </button>
          </div>

          {opponentDisconnected && (
            <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-xs text-amber-200 flex items-center justify-between gap-3">
              <span>⚠️ Opponent disconnected from room {roomCode}.</span>
              <button
                onClick={leaveToLobby}
                className="px-3 py-1 rounded-lg bg-amber-400 text-black font-bold text-[11px] cursor-pointer"
              >
                Return to Lobby
              </button>
            </div>
          )}

          {/* Duel Health & HUD Bar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6 rounded-3xl bg-[#0a0a0d] border border-white/10">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-white flex items-center gap-2">
                  <span>🧑‍🎓</span> {userName} (You)
                </span>
                <span className="font-mono text-xs font-bold text-amber-400">Score: {myScore}</span>
              </div>
              <div className="w-full h-3 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-green-400 transition-all duration-300"
                  style={{ width: `${myHp}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                <span>HP: {myHp} / 100</span>
                <span>Streak: {myStreak}x 🔥</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-white flex items-center gap-2">
                  <span>{opponent.avatar}</span> {opponent.name} ({opponent.city})
                </span>
                <span className="font-mono text-xs font-bold text-amber-400">Score: {opponent.score}</span>
              </div>
              <div className="w-full h-3 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-500 to-orange-400 transition-all duration-300"
                  style={{ width: `${opponent.hp}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                <span>HP: {opponent.hp} / 100</span>
                <span>
                  {opponent.currentAnswer
                    ? `Answered: ${opponent.currentAnswer}`
                    : opponent.rank}
                </span>
              </div>
            </div>
          </div>

          {/* Round Question */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0c0c10] border border-amber-500/30 space-y-6 shadow-2xl relative">
            {liveEmote && (
              <div className="absolute top-4 right-6 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 border border-white/15 animate-bounce">
                <span className="text-2xl">{liveEmote.emoji}</span>
                <span className="font-mono text-[10px] text-gray-300">{liveEmote.from}</span>
              </div>
            )}

            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="font-mono text-xs font-bold text-amber-400 uppercase">
                Round {currentRound + 1} / {roundQuestions.length} —{" "}
                {roundQuestions[currentRound].subject || "Prelims GS"}
              </span>
              <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs font-black">
                <span>⏱️</span>
                <span>{roundTimer}s</span>
              </div>
            </div>

            <h3 className="text-sm sm:text-base font-bold text-white leading-relaxed whitespace-pre-line">
              {roundQuestions[currentRound].question}
            </h3>

            {/* Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(
                roundQuestions[currentRound].options || [
                  { id: "A", text: roundQuestions[currentRound].option_a || "Option A" },
                  { id: "B", text: roundQuestions[currentRound].option_b || "Option B" },
                  { id: "C", text: roundQuestions[currentRound].option_c || "Option C" },
                  { id: "D", text: roundQuestions[currentRound].option_d || "Option D" },
                ]
              ).map((opt) => {
                const optKey = String(opt.id || opt.key || "A");
                const isSelected = myAnswer === optKey;
                const showResult = roundResolvedRef.current === currentRound;
                const isCorrect = optKey === getCorrectKey(roundQuestions[currentRound]);
                return (
                  <button
                    key={optKey}
                    onClick={() => handleSelectAnswer(optKey)}
                    disabled={myAnswer !== null}
                    className="p-4 rounded-2xl text-left text-xs font-semibold transition-all border flex items-start gap-3 cursor-pointer disabled:cursor-default"
                    style={{
                      background: showResult
                        ? isCorrect
                          ? "rgba(16,185,129,0.2)"
                          : isSelected
                          ? "rgba(239,68,68,0.2)"
                          : "rgba(255,255,255,0.02)"
                        : isSelected
                        ? "rgba(216,166,58,0.25)"
                        : "rgba(255,255,255,0.03)",
                      borderColor: showResult
                        ? isCorrect
                          ? "#10b981"
                          : isSelected
                          ? "#ef4444"
                          : "rgba(255,255,255,0.08)"
                        : isSelected
                        ? "#D8A63A"
                        : "rgba(255,255,255,0.08)",
                      color: isSelected || (showResult && isCorrect) ? "#F5F5F5" : "#e5e7eb",
                    }}
                  >
                    <span className="font-mono font-black text-amber-400">{optKey}.</span>
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {battleType === "room_pvp" && myAnswer && !opponent.currentAnswer && (
              <p className="font-mono text-[11px] text-emerald-300 text-center">
                Answer locked — waiting for {opponent.name} to answer (or timer end)...
              </p>
            )}

            {/* Quick Emote Wheel */}
            <div className="flex items-center justify-between border-t border-white/5 pt-4">
              <span className="text-[10px] font-mono text-gray-400">
                {battleType === "room_pvp" ? "Send Live Emote:" : "Quick Emote:"}
              </span>
              <div className="flex items-center gap-2">
                {["🔥", "🧠", "⚡", "🛡️", "🎯", "👏"].map((em) => (
                  <button
                    key={em}
                    onClick={() => triggerEmote(em)}
                    className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-sm transition cursor-pointer"
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. DISTRICT MAGISTRATE TYCOON (SOLO)                                      */}
      {/* ========================================================================= */}
      {gameMode === "dm_tycoon" && currentCrisis && (
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0c0c10] border border-blue-500/30 space-y-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <span className="font-mono text-[10px] font-bold text-blue-400 uppercase">
                SOLO PRACTICE // STAGE {tycoonTurn} / 3
              </span>
              <h3 className="font-mono text-xl font-bold text-white">District Disaster &amp; Resource Matrix</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="px-3 py-1 rounded-xl bg-blue-500/10 text-blue-300 font-bold">
                Budget: ₹{districtBudget} Cr
              </span>
              <span className="px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-300 font-bold">
                Happiness: {districtHappiness}%
              </span>
              <span className="px-3 py-1 rounded-xl bg-amber-500/10 text-amber-300 font-bold">
                HDI: {districtHDI}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-sm font-semibold text-blue-200">
            {currentCrisis.title}
          </div>

          <div className="space-y-3">
            {currentCrisis.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleDMOption(opt)}
                className="w-full p-4 rounded-2xl text-left text-xs font-semibold text-white bg-white/[0.02] border border-white/10 hover:border-blue-400 hover:bg-blue-500/10 transition cursor-pointer"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. ARTICLE LIGHTNING SNIPER (SOLO)                                        */}
      {/* ========================================================================= */}
      {gameMode === "article_sniper" && ARTICLE_SNIPER_BANK[sniperIndex] && (
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0c0c10] border border-emerald-500/30 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <span className="font-mono text-[10px] font-bold text-emerald-400 uppercase">
                SOLO SPEED DRILL {sniperIndex + 1} / {ARTICLE_SNIPER_BANK.length}
              </span>
              <h3 className="font-mono text-2xl font-black text-white">
                {ARTICLE_SNIPER_BANK[sniperIndex].article}
              </h3>
            </div>
            <span className="font-mono text-sm font-bold text-emerald-400">Score: {sniperScore}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ARTICLE_SNIPER_BANK[sniperIndex].options.map((opt) => (
              <button
                key={opt}
                onClick={() => handleSniperChoice(opt)}
                className="p-4 rounded-2xl text-left text-xs font-bold text-white bg-white/[0.02] border border-white/10 hover:border-emerald-400 hover:bg-emerald-500/10 transition cursor-pointer"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. LUDO POLICY GRAND CONQUEST (SOLO VS AI BOT)                            */}
      {/* ========================================================================= */}
      {gameMode === "ludo_conquest" && (
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0c0c10] border border-white/10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <span className="font-mono text-[10px] font-bold text-amber-400 uppercase">
                SOLO VS AI BOT · STRATEGY BOARD
              </span>
              <h3 className="font-mono text-xl font-bold text-white">Ludo Policy Grand Conquest</h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={rollDice}
                disabled={isRolling}
                className="px-6 py-2.5 rounded-xl text-xs font-black text-black bg-gradient-to-r from-amber-400 to-yellow-300 hover:scale-105 transition shadow-lg cursor-pointer disabled:opacity-60"
              >
                {isRolling
                  ? "🎲 Rolling..."
                  : `🎲 Roll Dice${diceValue ? ` (${diceValue})` : ""} · Pos ${ludoPosition + 1}/24`}
              </button>
              <button
                onClick={leaveToLobby}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-300 bg-white/5 hover:bg-white/10 transition cursor-pointer"
              >
                Back
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {Array.from({ length: 24 }).map((_, idx) => {
              const isMeHere = ludoPosition === idx;
              const isOppHere = ludoOpponentPos === idx;
              return (
                <div
                  key={idx}
                  className="p-3 rounded-2xl border text-center space-y-1 transition-all"
                  style={{
                    background: isMeHere
                      ? "rgba(216,166,58,0.2)"
                      : isOppHere
                      ? "rgba(239,68,68,0.2)"
                      : "rgba(255,255,255,0.02)",
                    borderColor: isMeHere
                      ? "#D8A63A"
                      : isOppHere
                      ? "#ef4444"
                      : "rgba(255,255,255,0.06)",
                  }}
                >
                  <span className="font-mono text-[10px] text-gray-400 block">Tile #{idx + 1}</span>
                  <span className="text-base block">
                    {idx % 4 === 0 ? "🏛️" : idx % 3 === 0 ? "⚖️" : idx % 2 === 0 ? "🌾" : "🚀"}
                  </span>
                  <div className="flex items-center justify-center gap-1">
                    {isMeHere && <span className="text-xs" title="You">🧑‍🎓</span>}
                    {isOppHere && <span className="text-xs" title="AI Bot">🤖</span>}
                  </div>
                </div>
              );
            })}
          </div>

          {ludoTileEvent && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs font-semibold text-amber-300 text-center">
              {ludoTileEvent}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. 10-SLOT PRACTICE BRACKET (SIMULATED AI BOTS)                           */}
      {/* ========================================================================= */}
      {gameMode === "battle_royale" && (
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0c0c10] border border-purple-500/30 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <span className="font-mono text-[10px] font-bold text-purple-400 uppercase">
                WAVE #{brWave} · SIMULATED AI BOT BRACKET
              </span>
              <h3 className="font-mono text-xl font-bold text-white">10-Slot Practice Bracket</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-xl bg-purple-500/20 text-purple-300 text-xs font-mono font-bold">
                {brAliveCount} Slots Active
              </span>
              <button
                onClick={leaveToLobby}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold text-gray-300 bg-white/5 hover:bg-white/10 transition cursor-pointer"
              >
                Back
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {brCadets.map((c, idx) => (
              <div
                key={idx}
                className="p-3 rounded-2xl border text-center space-y-1"
                style={{
                  background: c.alive ? "rgba(168,85,247,0.1)" : "rgba(255,255,255,0.02)",
                  borderColor: c.alive ? "rgba(168,85,247,0.4)" : "rgba(255,255,255,0.05)",
                  opacity: c.alive ? 1 : 0.4,
                }}
              >
                <span className="text-xl block">{c.city === "You" ? "🧑‍🎓" : "🤖"}</span>
                <span className="text-xs font-bold text-white block truncate">{c.name}</span>
                <span className="text-[10px] text-gray-400 block">{c.city}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. GAME OVER VIEW                                                         */}
      {/* ========================================================================= */}
      {gameMode === "game_over" && (
        <div className="p-12 rounded-3xl bg-[#0c0c10] border border-amber-500/40 text-center space-y-6 shadow-2xl">
          <span className="text-5xl">🏆</span>
          <h2 className="font-mono text-2xl sm:text-3xl font-black text-white uppercase">
            Practice Session Complete
          </h2>
          <p className="text-xs text-gray-300 max-w-md mx-auto">
            {lastModeSummary || "Drill finished. Review your accuracy in the PYQ archive to lock in weak topics."}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={leaveToLobby}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-black bg-[#D8A63A] hover:bg-[#F4C95D] transition shadow-lg cursor-pointer"
            >
              Play Another Drill →
            </button>
            <button
              onClick={() => {
                cleanupPvpChannel();
                clearTimers();
                onExit();
              }}
              className="px-6 py-2.5 rounded-xl text-xs font-semibold text-gray-300 bg-white/5 hover:bg-white/10 transition cursor-pointer"
            >
              Back to Arcade
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
