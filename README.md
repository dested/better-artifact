# better-artifact

Pages from Claude you'd actually send. Ask Claude Code for a report, a plan or a catch-up: it draws your title in twelve formats, tells you which one it would pick, and builds the one you click as one HTML file in your project's own colours.

**[better-artifact.dested.com](https://better-artifact.dested.com)** has every format live, and the picker to click through.

![The picker: one title drawn in twelve formats, the recommended one first](docs/picker.png)

## Twelve formats

Click one to open its example.

<table>
<tr>
<td width="33%" valign="top"><a href="https://better-artifact.dested.com/examples/report.html"><img src="docs/decide.png" alt="Report"></a><br><b>Report</b><br>A finding, the calls to make, and the numbers behind them</td>
<td width="33%" valign="top"><a href="https://better-artifact.dested.com/examples/deck.html"><img src="docs/deck.png" alt="Deck"></a><br><b>Deck</b><br>Slides for the meeting, with arrow keys and print</td>
<td width="33%" valign="top"><a href="https://better-artifact.dested.com/examples/dashboard.html"><img src="docs/dashboard.png" alt="Dashboard"></a><br><b>Dashboard</b><br>Numbers and states on one screen</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://better-artifact.dested.com/examples/doc.html"><img src="docs/doc.png" alt="Doc"></a><br><b>Doc</b><br>A long read with a contents rail</td>
<td width="33%" valign="top"><a href="https://better-artifact.dested.com/examples/explorer.html"><img src="docs/explorer.png" alt="Explorer"></a><br><b>Explorer</b><br>Dozens of items to search, filter and open</td>
<td width="33%" valign="top"><a href="https://better-artifact.dested.com/examples/board.html"><img src="docs/board.png" alt="Board"></a><br><b>Board</b><br>Who's on what, in columns</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://better-artifact.dested.com/examples/timeline.html"><img src="docs/timeline.png" alt="Timeline"></a><br><b>Timeline</b><br>What happens when, with a today line</td>
<td width="33%" valign="top"><a href="https://better-artifact.dested.com/examples/compare.html"><img src="docs/compare.png" alt="Compare"></a><br><b>Compare</b><br>Options side by side, the pick marked</td>
<td width="33%" valign="top"><a href="https://better-artifact.dested.com/examples/briefing.html"><img src="docs/briefing.png" alt="Briefing"></a><br><b>Briefing</b><br>A catch-up you read in two minutes</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://better-artifact.dested.com/examples/runbook.html"><img src="docs/runbook.png" alt="Runbook"></a><br><b>Runbook</b><br>Steps you tick off as you go</td>
<td width="33%" valign="top"><a href="https://better-artifact.dested.com/examples/diagram.html"><img src="docs/diagram.png" alt="Diagram"></a><br><b>Diagram</b><br>Boxes and arrows you can click</td>
<td width="33%" valign="top"><a href="https://better-artifact.dested.com/examples/pitch.html"><img src="docs/pitch.png" alt="Pitch"></a><br><b>Pitch</b><br>One page that sells an idea</td>
</tr>
</table>

What you get with every page, whatever the format:

- One file. Fonts, styles, logo and code are all inside, so it opens offline, as an email attachment, or as a claude.ai artifact.
- Your project's colour, name and logo, from the repo the page is about.
- Rendered ahead of time, so it reads with scripts off, and the next agent can read it as plain text.
- Built for a phone too: tables stack, slides scroll, boards switch columns.
- Real blocks in every format: decisions with a recommended answer, stats, steps with owners, tables, checklists, a message with a copy button. Every tab, slide and item links by `#id`.

## Install

Needs [Bun](https://bun.sh).

```sh
git clone https://github.com/dested/better-artifact ~/.claude/skills/better-artifact
cd ~/.claude/skills/better-artifact && bun install && bun link
```

Claude Code picks the skill up in your next session. Ask for a report, a deck, a dashboard or "a page I can send": the picker opens in your browser with Claude's pick first, and it builds the one you click. Where no browser can open, it asks in the chat instead.

## Use it yourself

```sh
better-artifact formats                                     # the twelve formats
better-artifact pick --title "Q3 is ahead of plan" --recommend dashboard --why "it's all numbers"
                                                            # open the picker; prints the format you click
better-artifact new plans/artifacts/q3.tsx --format deck    # start from that format's template
better-artifact build plans/artifacts/q3.tsx                # writes plans/artifacts/q3.html
better-artifact brand add my-app --name "My App" --color "#e4572e" --logo public/icon.png --here
better-artifact --help
```

The brand comes from the repo the page sits in. `brand add --here` saves it in the repo at `.claude/brand.json`; without `--here` it goes to `~/.claude/brands/`. `examples/<format>.tsx` shows each format on sample data, `docs/<format>.md` is its reference, and `SKILL.md` is what Claude reads.

## License

MIT
