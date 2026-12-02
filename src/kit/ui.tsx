// shadcn-style primitives (new-york look), restyled for the brand tokens.
import { useState, type ComponentProps, type ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, Copy } from "lucide-react";
import { cn, initials, avatarTone, copyText } from "./lib";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,16,20,0.04),0_1px_1px_rgba(16,16,20,0.02)]", className)} {...props} />;
}

const badge = cva("inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset", {
  variants: {
    tone: {
      neutral: "bg-zinc-50 text-zinc-700 ring-zinc-200",
      brand: "bg-brand-50 text-brand-800 ring-brand-200",
      good: "bg-emerald-50 text-emerald-800 ring-emerald-200",
      warn: "bg-amber-50 text-amber-900 ring-amber-200",
      risk: "bg-red-50 text-red-800 ring-red-200",
      solid: "bg-zinc-900 text-white ring-zinc-900",
    },
  },
  defaultVariants: { tone: "neutral" },
});
export type Tone = NonNullable<VariantProps<typeof badge>["tone"]>;

export function Badge({ tone, className, ...props }: ComponentProps<"span"> & VariantProps<typeof badge>) {
  return <span className={cn(badge({ tone }), className)} {...props} />;
}

const button = cva(
  "inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-zinc-900 text-white shadow-sm hover:bg-zinc-800",
        brand: "bg-brand-600 text-white shadow-sm hover:bg-brand-700",
        outline: "border border-zinc-200 bg-white text-zinc-900 shadow-xs hover:bg-zinc-50",
        ghost: "text-zinc-700 hover:bg-zinc-100",
      },
      size: { sm: "h-8 px-3", md: "h-9 px-4", lg: "h-10 px-5" },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

export function Button({ variant, size, className, ...props }: ComponentProps<"button"> & VariantProps<typeof button>) {
  return <button type="button" className={cn(button({ variant, size }), className)} {...props} />;
}

export function Avatar({ name, size = "md", className }: { name: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const s = size === "sm" ? "size-6 text-[10px]" : size === "lg" ? "size-10 text-sm" : "size-8 text-xs";
  return (
    <span aria-hidden className={cn("inline-grid shrink-0 place-items-center rounded-full font-semibold tracking-tight ring-2 ring-white", s, avatarTone(name), className)}>
      {initials(name)}
    </span>
  );
}

/** A row of overlapping avatars with the names after them. */
export function Owners({ names, className }: { names: string[]; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="flex -space-x-1.5">
        {names.map((n) => (
          <Avatar key={n} name={n} size="sm" />
        ))}
      </span>
      <span className="text-sm text-zinc-600">{names.join(", ")}</span>
    </span>
  );
}

export function Separator({ className }: { className?: string }) {
  return <div role="separator" className={cn("h-px w-full bg-zinc-200", className)} />;
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[12px] text-zinc-700 shadow-[inset_0_-1px_0_rgba(0,0,0,0.06)]">{children}</kbd>;
}

export function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.84em] text-zinc-800 [overflow-wrap:anywhere]">{children}</code>;
}

/** A file path or URL the reader can click or copy: mono, breaks anywhere. */
export function Path({ children, href }: { children: string; href?: string }) {
  const link = href ?? (/^[A-Za-z]:\\/.test(children) ? `file:///${children.replace(/\\/g, "/")}` : /^https?:\/\//.test(children) ? children : undefined);
  const cls = "font-mono text-[12.5px] [overflow-wrap:anywhere]";
  return link ? (
    <a href={link} className={cls}>
      {children}
    </a>
  ) : (
    <span className={cn(cls, "text-zinc-700")}>{children}</span>
  );
}

export function CopyButton({ getText, label = "Copy", className }: { getText: () => string; label?: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <Button
      variant="outline"
      size="sm"
      className={className}
      onClick={async () => {
        const ok = await copyText(getText());
        setState(ok ? "copied" : "failed");
        setTimeout(() => setState("idle"), 1600);
      }}
    >
      {state === "copied" ? <Check className="text-emerald-600" /> : <Copy />}
      {state === "copied" ? "Copied" : state === "failed" ? "Select and copy" : label}
    </Button>
  );
}

// Tables: shadcn's table parts.
export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn("w-full caption-bottom border-collapse text-sm", className)} {...props} />
    </div>
  );
}
export function THead(props: ComponentProps<"thead">) {
  return <thead {...props} className={cn("[&_tr]:border-b [&_tr]:border-zinc-200", props.className)} />;
}
export function TBody(props: ComponentProps<"tbody">) {
  return <tbody {...props} className={cn("[&_tr:last-child]:border-0", props.className)} />;
}
export function TR(props: ComponentProps<"tr">) {
  return <tr {...props} className={cn("border-b border-zinc-100 transition-colors hover:bg-zinc-50/60", props.className)} />;
}
export function TH(props: ComponentProps<"th">) {
  return <th {...props} className={cn("h-10 bg-zinc-50/80 px-4 text-left align-middle text-xs font-medium text-zinc-500", props.className)} />;
}
export function TD(props: ComponentProps<"td">) {
  return <td {...props} className={cn("px-4 py-3 align-top text-zinc-700", props.className)} />;
}
