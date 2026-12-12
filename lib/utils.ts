export function formatDate(date: string): string {
  return date.replaceAll("-", ".");
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

/** 外部リンク用の共通属性 */
export const external = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;
