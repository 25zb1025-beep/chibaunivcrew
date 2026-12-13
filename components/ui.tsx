import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------- セクション見出し ---------- */

type HeadingProps = {
  en: string;
  ja: string;
  lead?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  hideLine?: boolean;
  className?: string;
};

export function SectionHeading({ en, ja, lead, align = "left", tone = "light", hideLine, className }: HeadingProps) {
  return (
    <div className={cn(align === "center" && "text-center", className)}>
      <p
        className={cn(
          "flex items-center gap-3 font-display text-xs font-medium tracking-[0.3em] md:text-sm",
          align === "center" && "justify-center",
          tone === "dark" ? "text-enji-light" : "text-enji",
        )}
      >
        {!hideLine && <span className={cn("h-px w-8", tone === "dark" ? "bg-enji-light" : "bg-enji")} aria-hidden />}
        {en}
      </p>
      <h2 className={cn("mt-3 font-serif text-2xl font-bold tracking-wide md:text-4xl", tone === "dark" ? "text-white" : "text-ink")}>
        {ja}
      </h2>
      {lead && (
        <p className={cn("mt-4 max-w-2xl text-sm leading-relaxed md:text-base", align === "center" && "mx-auto", tone === "dark" ? "text-white/70" : "text-nezumi-dark")}>
          {lead}
        </p>
      )}
    </div>
  );
}

/* ---------- ボタンリンク ---------- */

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "white" | "outlineWhite";
  size?: "md" | "lg" | "hero";
  className?: string;
  externalLink?: boolean;
  icon?: ReactNode;
};

export function ButtonLink({ href, children, variant = "primary", size = "md", className, externalLink, icon }: ButtonProps) {
  const styles = {
    primary: "bg-enji text-white shadow-lg shadow-enji/20 hover:bg-enji-dark hover:shadow-enji/30",
    secondary: "border border-nezumi/40 bg-white text-ink hover:border-enji hover:text-enji",
    ghost: "text-enji hover:bg-enji-light",
    white: "bg-white text-enji shadow-lg hover:bg-paper",
    outlineWhite: "border border-white/60 text-white hover:bg-white hover:text-ink",
  }[variant];
  const sizes = {
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base",
    hero: "whitespace-nowrap px-3.5 py-3.5 text-[13px] min-[380px]:text-[14px] sm:px-8 sm:py-4 sm:text-base lg:px-9 lg:py-4 lg:text-[17px] [@media(orientation:landscape)_and_(max-height:520px)]:px-5 [@media(orientation:landscape)_and_(max-height:520px)]:py-2.5 [@media(orientation:landscape)_and_(max-height:520px)]:text-sm",
  }[size];
  const cls = cn(
    "group inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all duration-300 hover:-translate-y-0.5",
    styles,
    sizes,
    className,
  );
  const content = (
    <>
      {icon}
      {children}
      {!icon && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />}
    </>
  );

  if (externalLink || href.startsWith("http") || href.startsWith("mailto:")) {
    const isHttp = href.startsWith("http");
    return (
      <a href={href} className={cls} {...(isHttp ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {content}
    </Link>
  );
}

/* ---------- テキストリンク ---------- */

export function MoreLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2 text-sm font-bold text-enji", className)}>
      <span className="border-b border-enji/30 pb-0.5 transition-colors group-hover:border-enji">{children}</span>
      <span className="grid h-8 w-8 place-items-center rounded-full border border-enji/30 transition-all group-hover:bg-enji group-hover:text-white">
        <ArrowRight className="h-4 w-4" aria-hidden />
      </span>
    </Link>
  );
}

/* ---------- コンテナ ---------- */

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto max-w-7xl px-4 md:px-8", className)}>{children}</div>;
}
