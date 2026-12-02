# better-artifact

A Claude Code skill that turns one `.tsx` file into a polished, branded report page: a single self-contained HTML file you can publish as a claude.ai artifact, attach to an email or open from disk.

- React, Tailwind and shadcn-style components: decision cards with recommendations, stats, tables, timelines, checklists, callouts, a phone frame for mock screens, a ready-to-send message with a copy button.
- Tabs, linkable by `#id`.
- Each project's own colour, name and logo on a full-bleed hero band.
- Server-rendered, then hydrated: the page reads fine without JavaScript, and the fonts, logo, CSS and JS are all inline.

![Decide tab](docs/decide.png)
![Plan tab](docs/plan.png)

## Install

Needs [Bun](https://bun.sh).

```sh
git clone https://github.com/dested/better-artifact ~/.claude/skills/better-artifact
cd ~/.claude/skills/better-artifact && bun install && bun link
```

Claude Code picks the skill up in your next session. Ask for a report, a status page or "a page I can send", and it builds one.

## Use it yourself

```sh
better-artifact new plans/artifacts/launch.tsx      # start from the template
better-artifact build plans/artifacts/launch.tsx    # writes plans/artifacts/launch.html
better-artifact brand add my-app --name "My App" --color "#e4572e" --logo public/icon.png --here
better-artifact --help
```

The brand comes from the repo the page sits in. `brand add --here` saves it in the repo at `.claude/brand.json`; without `--here` it goes to `~/.claude/brands/`. `examples/launch.tsx` shows every block; `SKILL.md` is what Claude reads.

## License

MIT
