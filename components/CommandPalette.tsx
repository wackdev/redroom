"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { APP_ROUTES } from "@/lib/core/constants";
import { STATIC_MAINS_PYQ_DATASET } from "@/lib/mains-pyq/static-dataset";
import { UPSC_FULL_SYLLABUS } from "@/lib/syllabus/upsc-syllabus";
import { sound } from "@/lib/audio/sound-engine";
import { safeArray } from "@/lib/core/utils";
import { PYQQuestion, SyllabusTopic } from "@/lib/core/types";


interface CommandItem {
  id: string;
  title: string;
  category: "Navigation" | "Action" | "Syllabus" | "Knowledge" | "Current Affairs" | "Notes" | "Prelims PYQ" | "Mains PYQ";
  subtitle?: string;
  icon: string;
  onSelect: () => void;
}

export default function CommandPalette({ defaultOpen = false }: { defaultOpen?: boolean } = {}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [search, setSearch] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentPYQs, setRecentPYQs] = useState<PYQQuestion[]>([]);
  const [remoteItems, setRemoteItems] = useState<CommandItem[]>([]);
  const [isSearchingRemote, setIsSearchingRemote] = useState(false);
  const pyqFetchedRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global Keyboard Listener for Ctrl+K / Cmd+K & Custom Event
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => {
          if (!prev) sound.playLock();
          return !prev;
        });
      } else if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        setIsOpen(false);
      }
    };

    const handleCustomOpen = () => {
      sound.playLock();
      setIsOpen(true);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("redroom_open_command_palette", handleCustomOpen);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("redroom_open_command_palette", handleCustomOpen);
    };
  }, [isOpen]);

  // Focus input and lazily load PYQ sample when opened
  useEffect(() => {
    if (isOpen) {
      setSearch("");
      setRemoteItems([]);
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
      if (!pyqFetchedRef.current) {
        pyqFetchedRef.current = true;
        fetch("/api/pyq?limit=30")
          .then((res) => res.json())
          .then((json) => {
            if (json?.success && Array.isArray(json.data?.questions)) {
              setRecentPYQs(json.data.questions);
            }
          })
          .catch(() => {
            pyqFetchedRef.current = false;
          });
      }
    }
  }, [isOpen]);

  // Debounced full-text global search backed by Postgres tsvector + pg_trgm RPC
  useEffect(() => {
    const q = search.trim();
    if (!isOpen || q.length < 2) {
      setRemoteItems([]);
      setIsSearchingRemote(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearchingRemote(true);
      try {
        const res = await fetch(`/api/knowledge/search?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        const json = await res.json();
        const next: CommandItem[] = [];
        if (json?.success && json.data?.categories) {
          const cats = json.data.categories;
          for (const topic of safeArray<{ id: string; title: string; subject?: string; sourceName?: string }>(cats.topics).slice(0, 4)) {
            next.push({
              id: `fts-topic-${topic.id}`,
              title: topic.title,
              category: "Knowledge",
              subtitle: `${topic.subject || "General Studies"} · ${topic.sourceName || "Knowledge Vault"}`,
              icon: "🏛️",
              onSelect: () => {
                setIsOpen(false);
                router.push(`/knowledge?q=${encodeURIComponent(topic.title)}`);
              },
            });
          }
          for (const pyq of safeArray<{ id: string; title: string; subject?: string; sourceName?: string }>(cats.pyqs).slice(0, 5)) {
            next.push({
              id: `fts-pyq-${pyq.id}`,
              title: pyq.title.slice(0, 80) + (pyq.title.length > 80 ? "..." : ""),
              category: "Prelims PYQ",
              subtitle: `${pyq.subject || "GS"} · ${pyq.sourceName || "FTS Search"}`,
              icon: "🎯",
              onSelect: () => {
                setIsOpen(false);
                router.push(`/pyqs?search=${encodeURIComponent(q)}`);
              },
            });
          }
          for (const ca of safeArray<{ id: string; title: string; subject?: string }>(cats.currentAffairs).slice(0, 3)) {
            next.push({
              id: `fts-ca-${ca.id}`,
              title: ca.title,
              category: "Current Affairs",
              subtitle: `${ca.subject || "Daily Brief"}`,
              icon: "📰",
              onSelect: () => {
                setIsOpen(false);
                router.push(`/current-affairs`);
              },
            });
          }
          for (const note of safeArray<{ id: string; title: string; subject?: string }>(cats.notes).slice(0, 3)) {
            next.push({
              id: `fts-note-${note.id}`,
              title: note.title,
              category: "Notes",
              subtitle: `${note.subject || "Personal Notes"}`,
              icon: "✍️",
              onSelect: () => {
                setIsOpen(false);
                router.push(`/notes`);
              },
            });
          }
        }
        setRemoteItems(next);
      } catch {
        // Ignore abort errors
      } finally {
        setIsSearchingRemote(false);
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, isOpen, router]);

  // Pre-compiled Searchable Dataset
  const allCommands = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [];

    // 1. Navigation Routes
    APP_ROUTES.forEach((route) => {
      items.push({
        id: `nav-${route.path}`,
        title: route.label,
        category: "Navigation",
        subtitle: `Jump to ${route.path}`,
        icon: route.icon,
        onSelect: () => {
          sound.playWarp();
          setIsOpen(false);
          router.push(route.path);
        },
      });
    });

    // 2. High-Yield Actions
    items.push({
      id: "action-focus",
      title: "Deep Work Focus Sanctuary",
      category: "Action",
      subtitle: "Launch Pomodoro timer with ambient soundscapes",
      icon: "🧘",
      onSelect: () => {
        setIsOpen(false);
        window.dispatchEvent(new CustomEvent("redroom_open_focus_modal"));
      },
    });

    items.push({
      id: "action-pyq-challenge",
      title: "Daily 5-MCQ Prelims Challenge",
      category: "Action",
      subtitle: "Fast streak builder with 5 high-yield MCQs",
      icon: "🔥",
      onSelect: () => {
        sound.playWarp();
        setIsOpen(false);
        router.push("/pyqs");
      },
    });

    items.push({
      id: "action-csat-lab",
      title: "CSAT Speed & Logic Matrix Lab",
      category: "Action",
      subtitle: "Qualifying Paper-II math, reasoning & RC practice",
      icon: "📐",
      onSelect: () => {
        sound.playWarp();
        setIsOpen(false);
        router.push("/csat");
      },
    });

    items.push({
      id: "action-personality-viva",
      title: "DAF Voice Personality Test Simulator",
      category: "Action",
      subtitle: "Live verbal interview board cross-examination",
      icon: "🎙️",
      onSelect: () => {
        sound.playWarp();
        setIsOpen(false);
        router.push("/interview");
      },
    });

    items.push({
      id: "action-mains-writing",
      title: "Mains Answer Writing & Diagram Studio",
      category: "Action",
      subtitle: "Write timed answers, scan handwritten sheets & build stencils",
      icon: "🏛️",
      onSelect: () => {
        sound.playWarp();
        setIsOpen(false);
        router.push("/mains-pyqs");
      },
    });

    items.push({
      id: "action-chill-zone",
      title: "Chill Zone · Cognitive Break Lounge",
      category: "Action",
      subtitle: "6 lightweight speed, memory, and reaction games to reset momentum",
      icon: "🎮",
      onSelect: () => {
        sound.playWarp();
        setIsOpen(false);
        router.push("/chill-zone");
      },
    });

    items.push({
      id: "action-3d-globe",
      title: "3D Earth Globe · Geographical Belts & Straits",
      category: "Action",
      subtitle: "Interactive 3D planetary GIS globe with trenches and fault lines",
      icon: "🌍",
      onSelect: () => {
        sound.playWarp();
        setIsOpen(false);
        router.push("/3d-zone?lab=geo_globe");
      },
    });

    items.push({
      id: "action-3d-history",
      title: "History 3D Time Tunnel · IVC to 1947",
      category: "Action",
      subtitle: "Chronological immersive timeline from Ancient to Modern India",
      icon: "⏳",
      onSelect: () => {
        sound.playWarp();
        setIsOpen(false);
        router.push("/3d-zone?lab=history_tunnel");
      },
    });

    items.push({
      id: "action-3d-constitution",
      title: "Constitutional 3D Matrix · Articles & Landmark Judgments",
      category: "Action",
      subtitle: "Articles 1-395, Schedules 1-12 & Supreme Court judgments",
      icon: "📜",
      onSelect: () => {
        sound.playWarp();
        setIsOpen(false);
        router.push("/3d-zone?lab=polity_3d");
      },
    });

    items.push({
      id: "action-3d-spatial",
      title: "Spatial GIS Map Trainer · Parks, Rivers & Passes",
      category: "Action",
      subtitle: "Interactive Indian GIS cartography trainer",
      icon: "🗺️",
      onSelect: () => {
        sound.playWarp();
        setIsOpen(false);
        router.push("/3d-zone?lab=spatial_map");
      },
    });

    items.push({
      id: "action-possibility-core",
      title: "The Possibility Core · 3D Kinetic Universe Orbit",
      category: "Action",
      subtitle: "Interactive 3D kinetic system linking all 10 preparation sectors",
      icon: "🌌",
      onSelect: () => {
        sound.playWarp();
        setIsOpen(false);
        router.push("/3d-zone?lab=universe_core");
      },
    });

    // 3. Syllabus Topics
    UPSC_FULL_SYLLABUS.forEach((subj) => {
      safeArray<SyllabusTopic>(subj.topics).slice(0, 8).forEach((item: SyllabusTopic) => {
        items.push({
          id: `syl-${item.id}`,
          title: item.name,

          category: "Syllabus",
          subtitle: `${subj.name} · ${item.paper} · High Yield: ${item.importance}`,
          icon: subj.icon || "🗺️",
          onSelect: () => {
            sound.playWarp();
            setIsOpen(false);
            router.push(`/syllabus?topic=${encodeURIComponent(item.name)}`);
          },
        });
      });
    });


    // 4. Prelims PYQs (lazily fetched when palette opens)
    recentPYQs.forEach((q) => {
      items.push({
        id: `pyq-${q.id}`,
        title: q.question.slice(0, 75) + (q.question.length > 75 ? "..." : ""),
        category: "Prelims PYQ",
        subtitle: `UPSC ${q.year} · ${q.subject}`,
        icon: "🎯",
        onSelect: () => {
          sound.playWarp();
          setIsOpen(false);
          router.push(`/pyqs?search=${encodeURIComponent(q.question.slice(0, 30))}`);
        },
      });
    });

    // 5. Mains PYQs
    STATIC_MAINS_PYQ_DATASET.slice(0, 20).forEach((mq) => {
      items.push({
        id: `mains-${mq.id}`,
        title: mq.question.slice(0, 75) + (mq.question.length > 75 ? "..." : ""),
        category: "Mains PYQ",
        subtitle: `UPSC Mains ${mq.year} · ${mq.paper} (${mq.marks}M)`,
        icon: "✍️",
        onSelect: () => {
          sound.playWarp();
          setIsOpen(false);
          router.push(`/mains-pyqs?search=${encodeURIComponent(mq.question.slice(0, 30))}`);
        },
      });
    });

    return items;
  }, [router, recentPYQs]);

  // Filter items based on user search + merge remote Postgres FTS results
  const filteredItems = useMemo(() => {
    if (!search.trim()) return allCommands.slice(0, 10);

    const q = search.toLowerCase();
    const localMatches = allCommands
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          (item.subtitle && item.subtitle.toLowerCase().includes(q))
      )
      .slice(0, 10);
    return [...remoteItems, ...localMatches].slice(0, 16);
  }, [allCommands, remoteItems, search]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      sound.playHover();
      setSelectedIndex((prev) => (prev + 1 < filteredItems.length ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      sound.playHover();
      setSelectedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : filteredItems.length - 1));
    } else if (e.key === "Enter" && filteredItems[selectedIndex]) {
      e.preventDefault();
      filteredItems[selectedIndex].onSelect();
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => {
          sound.playLock();
          setIsOpen(true);
        }}
        data-cursor="SEARCH"
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 flex items-center gap-2 rounded-full border border-[#D8A63A]/40 bg-[#0d0d0d]/95 px-3.5 py-2.5 font-mono text-xs font-black text-[#F4C95D] shadow-[0_0_20px_rgba(216,166,58,0.3)] backdrop-blur-xl transition-all hover:scale-105 hover:border-[#D8A63A] hover:bg-[#1a1405]"
        title="WHYNOTUPSC Global Search & Command Palette (Ctrl + K)"
      >
        <span>⚡</span>
        <span className="hidden sm:inline">SEARCH</span>
        <kbd className="hidden sm:inline rounded-md bg-black/60 px-1.5 py-0.5 font-mono text-[10px] text-[#E4E4E7]">
          Ctrl K
        </kbd>
      </button>
    );
  }

  return (
    <div
      onClick={() => setIsOpen(false)}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/85 p-4 pt-16 backdrop-blur-md transition-all sm:pt-24 font-mono select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#D8A63A]/50 bg-[#0d0d0d] shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_30px_rgba(216,166,58,0.2)] transition-all"
      >
        {/* INPUT FIELD */}
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <span className="text-lg text-[#F4C95D]">⚡</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search PYQs, notes, current affairs, knowledge topics... (e.g. 'Basic Structure', 'Monsoon')"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#A1A1AA] font-sans"
          />
          {isSearchingRemote && (
            <span className="text-[10px] font-mono text-[#F4C95D] animate-pulse">FTS...</span>
          )}
          <kbd className="hidden rounded-lg border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-bold text-[#A1A1AA] sm:inline-block">
            ESC to close
          </kbd>
        </div>

        {/* RESULTS LIST */}
        <div className="max-h-[380px] overflow-y-auto p-2">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#A1A1AA]">
              No matching modules, PYQs, notes, or knowledge topics found for &ldquo;{search}&rdquo;.
            </div>
          ) : (
            <div className="space-y-1">
              {filteredItems.map((item, idx) => {
                const isSelected = selectedIndex === idx;
                return (
                  <div
                    key={item.id}
                    onClick={item.onSelect}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex cursor-pointer items-center justify-between rounded-2xl px-4 py-3 transition-all ${
                      isSelected
                        ? "border border-[#D8A63A] bg-[#D8A63A]/15 text-white shadow-[0_0_15px_rgba(216,166,58,0.25)]"
                        : "border border-transparent hover:bg-white/[0.04] text-white/80"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/5 text-base">
                        {item.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold truncate text-white">{item.title}</p>
                        {item.subtitle && (
                          <p className="text-[11px] text-[#8C8C8C] truncate mt-0.5">{item.subtitle}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[10px] font-bold text-[#F4C95D]">
                        {item.category}
                      </span>
                      {isSelected && <span className="text-xs text-[#F4C95D]">↵</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* FOOTER SHORTCUTS */}
        <div className="flex items-center justify-between border-t border-white/10 bg-black/40 px-5 py-2.5 text-[11px] text-white/40">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>Esc Exit</span>
          </div>
          <span className="text-[#F4C95D] font-bold">WHYNOTUPSC Command Matrix</span>
        </div>
      </div>
    </div>
  );
}

