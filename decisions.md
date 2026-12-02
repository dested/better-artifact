# Decisions

- **2026-12-01: one file, built, not a CDN page.** React, Tailwind and the fonts are bundled and inlined at build time, so a page works in the claude.ai artifact sandbox (which blocks most remote loads), offline and as an attachment.
- **2026-12-01: server-render, then hydrate.** The HTML holds every tab's content, so a page reads without JavaScript and the next agent can read it as text.
- **2026-12-01: brands live outside the skill.** The public repo ships only a demo brand; a project's brand lives in its repo (`.claude/brand.json`) or a personal registry (`~/.claude/brands`).
