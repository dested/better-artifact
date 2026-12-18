// Shared by the Pitch root and its sections: section ids and the in-page jump.
import type { MouseEvent } from "react";

/** A section's id: the one given, or its title slugged. Shared by the sections and the bar's links. */
export function pitchSlug(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "section"
  );
}

/** Scroll to a section and put its id in the address bar; a plain anchor jump without JS. */
export function pitchJump(e: MouseEvent<HTMLAnchorElement>, id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  try {
    history.replaceState(null, "", `#${id}`);
  } catch {
    /* sandboxed: the jump still happens */
  }
}

