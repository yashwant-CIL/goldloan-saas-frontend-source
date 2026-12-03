export interface PageWindowOptions {
  currentPage: number;
  totalPages: number;
  visibleCount: number; // how many page numbers to show at once
}

export function buildPageWindow({
  currentPage,
  totalPages,
  visibleCount,
}: PageWindowOptions): number[] {
  if (totalPages <= 0) return [];

  const size = Math.max(1, Math.min(visibleCount, totalPages));
  const current = clamp(currentPage, 1, totalPages);

  // Keep the window's right edge at the current page, but never let it run
  // past the last page or before page 1.
  const maxWindowStart = totalPages - size + 1;
  const windowStart = clamp(current - size + 1, 1, maxWindowStart);
  const windowEnd = windowStart + size - 1;

  return Array.from({ length: windowEnd - windowStart + 1 }, (_, i) => windowStart + i);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
