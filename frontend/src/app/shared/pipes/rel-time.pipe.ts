import { Pipe, type PipeTransform } from '@angular/core';

const REFERENCE_NOW_MS = new Date('2026-03-10T12:28:00+05:30').getTime();

export function parseDateString(d: string): Date {
  return new Date(d.length === 10 ? `${d}T00:00:00+05:30` : d);
}

export function formatRelativeTime(iso: string): string {
  const ms = parseDateString(iso).getTime() - REFERENCE_NOW_MS;
  const m = Math.abs(ms) / 60000;
  let s: string;
  if (m < 60) {
    s = `${Math.max(1, Math.round(m))} min`;
  } else if (m < 1440) {
    s = `${Math.round(m / 60)} h`;
  } else if (m < 1440 * 60) {
    const n = Math.round(m / 1440);
    s = `${n} day${n > 1 ? 's' : ''}`;
  } else {
    const n = Math.round(m / (1440 * 30.4));
    s = n < 24 ? `${n} months` : `${Math.round(n / 12)} years`;
  }
  return ms < 0 ? `${s} ago` : `in ${s}`;
}

@Pipe({
  name: 'relTime',
  standalone: true,
})
export class RelTimePipe implements PipeTransform {
  transform(iso: string | null | undefined): string {
    if (!iso) return '—';
    return formatRelativeTime(iso);
  }
}
