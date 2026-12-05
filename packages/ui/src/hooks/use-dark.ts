"use client";

import { useEffect, useState } from "react";

/**
 * Tracks the manual `.dark` class on <html> (toggled by ThemeToggle / the layout
 * inline script). MutationObserver keeps it in sync with later toggles.
 */
export function useDark(): boolean {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const update = () => setDark(root.classList.contains("dark"));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return dark;
}
