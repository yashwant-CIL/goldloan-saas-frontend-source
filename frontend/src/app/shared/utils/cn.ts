export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

export const INPUT_CLS =
  'h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-subtle hover:border-line-strong focus:border-brand focus:ring-3 focus:ring-brand/15 focus:outline-none disabled:bg-subtle disabled:text-fg-subtle';
