// The `pick` command's input: flags and `--spec <file|->` fill the same fields. Kept apart from pick.ts so the
// CLI can validate it without loading React.
import { z } from "zod";
import { FORMAT_IDS, isFormatId } from "./formats";

export const PICK_PORT = 7461;

const FormatIdSchema = z.string().refine(isFormatId, { message: `one of ${FORMAT_IDS.join(", ")}` });

/** What `--spec <file|->` holds; flags fill the same fields. */
export const PickSpec = z.object({
  title: z.string().min(1),
  summary: z.string().optional(),
  date: z.string().optional(),
  recommend: FormatIdSchema,
  why: z.string().optional(),
  /** Per format: what this page would be in it. */
  pitches: z.record(z.string(), z.string()).optional(),
  /** Only these formats (the recommended one is always shown). Default: all. */
  only: z.array(FormatIdSchema).optional(),
});
export type PickSpec = z.infer<typeof PickSpec>;
