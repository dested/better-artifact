// A font a format inlines into its pages, on top of Geist and Geist Mono.
// `file` is relative to the kit's node_modules, e.g. "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2".
// Use the family name in CSS exactly as written here.
export type FontFile = { family: string; file: string; weight?: string; style?: "normal" | "italic" };

/** The installed menu (latin, variable). Ask the kit's owner before adding a package. */
export const FONT_MENU = {
  inter: { family: "Inter", file: "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", weight: "100 900" },
  interTight: { family: "Inter Tight", file: "@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2", weight: "100 900" },
  bricolage: { family: "Bricolage Grotesque", file: "@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2", weight: "200 800" },
  instrumentSans: { family: "Instrument Sans", file: "@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2", weight: "400 700" },
  spaceGrotesk: { family: "Space Grotesk", file: "@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2", weight: "300 700" },
  manrope: { family: "Manrope", file: "@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2", weight: "200 800" },
  newsreader: { family: "Newsreader", file: "@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2", weight: "200 800" },
  newsreaderItalic: { family: "Newsreader", file: "@fontsource-variable/newsreader/files/newsreader-latin-wght-italic.woff2", weight: "200 800", style: "italic" },
  fraunces: { family: "Fraunces", file: "@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2", weight: "100 900" },
  jetbrainsMono: { family: "JetBrains Mono", file: "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2", weight: "100 800" },
  dmSans: { family: "DM Sans", file: "@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2", weight: "100 1000" },
  figtree: { family: "Figtree", file: "@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2", weight: "300 900" },
  plusJakarta: { family: "Plus Jakarta Sans", file: "@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2", weight: "200 800" },
  sora: { family: "Sora", file: "@fontsource-variable/sora/files/sora-latin-wght-normal.woff2", weight: "100 800" },
  outfit: { family: "Outfit", file: "@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2", weight: "100 900" },
  schibsted: { family: "Schibsted Grotesk", file: "@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2", weight: "400 900" },
  sourceSerif: { family: "Source Serif 4", file: "@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2", weight: "200 900" },
  onest: { family: "Onest", file: "@fontsource-variable/onest/files/onest-latin-wght-normal.woff2", weight: "100 900" },
} as const satisfies Record<string, FontFile>;
