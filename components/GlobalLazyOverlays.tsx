"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const CommandPalette = dynamic(() => import("./CommandPalette"), { ssr: false });
const FocusSanctuaryModal = dynamic(() => import("./FocusSanctuaryModal"), { ssr: false });

/**
 * Defers downloading CommandPalette (which imports static PYQ/Mains/Syllabus datasets)
 * and FocusSanctuaryModal until the user actually invokes them via shortcut or button.
 */
export default function GlobalLazyOverlays() {
  const [mountPalette, setMountPalette] = useState(false);
  const [mountFocus, setMountFocus] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMountPalette(true);
      }
    };
    const handleOpenPalette = () => setMountPalette(true);
    const handleOpenFocus = () => setMountFocus(true);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("redroom_open_command_palette", handleOpenPalette);
    window.addEventListener("redroom_open_focus_modal", handleOpenFocus);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("redroom_open_command_palette", handleOpenPalette);
      window.removeEventListener("redroom_open_focus_modal", handleOpenFocus);
    };
  }, []);

  return (
    <>
      {mountPalette ? <CommandPalette defaultOpen /> : null}
      {mountFocus ? <FocusSanctuaryModal defaultOpen /> : null}
    </>
  );
}
