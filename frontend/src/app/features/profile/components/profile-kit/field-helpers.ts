import { ENUMS, enumLabel, type FieldSpec, type ProfileRecord } from '../../models/profile.models';
import { COUNTRIES, CURRENCIES, LANGS, STATES, TIMEZONES } from '../../data/profile.mock';
import { cn } from '../../../../shared/utils/cn';

export function isFieldEmpty(v: unknown): boolean {
  return v === null || v === undefined || v === '';
}

export function gridCls(cols: 2 | 3): string {
  return cn(
    'grid grid-cols-1 gap-x-6 gap-y-5 @md/card:grid-cols-2',
    cols === 3 && '@2xl/card:grid-cols-3',
  );
}

export function validateField(spec: FieldSpec, rec: ProfileRecord): string | undefined {
  if (spec.readonly || (spec.showIf && !spec.showIf(rec))) return undefined;
  const v = rec[spec.key];
  if (spec.kind === 'bool') return undefined;
  if (isFieldEmpty(v) || (typeof v === 'string' && !v.trim())) {
    return spec.required ? `${spec.label} is required.` : undefined;
  }
  const str = String(v);
  if (spec.kind === 'url' && !/^https:\/\/[^\s/]+\.[^\s/]+/.test(str)) {
    return 'Enter a full https:// address.';
  }
  if (spec.pattern && !spec.pattern.test(str)) {
    return spec.patternMsg ?? `${spec.label} is not in the expected format.`;
  }
  if (spec.maxLength && str.length > spec.maxLength) {
    return `Use at most ${spec.maxLength} characters.`;
  }
  return spec.validate?.(v, rec);
}

export function validateAll(specs: readonly FieldSpec[], rec: ProfileRecord): Record<string, string> {
  const out: Record<string, string> = {};
  for (const s of specs) {
    const err = validateField(s, rec);
    if (err) out[s.key] = err;
  }
  return out;
}

export function optionsForField(spec: FieldSpec): { value: string; label: string }[] {
  switch (spec.kind) {
    case 'enum':
      return spec.enumName
        ? ENUMS[spec.enumName].map((k) => ({ value: k, label: enumLabel(k) }))
        : [];
    case 'country':
      return Object.entries(COUNTRIES).map(([value, label]) => ({
        value,
        label: `${label} (${value})`,
      }));
    case 'state':
      return Object.entries(STATES).map(([value, label]) => ({
        value,
        label: `${label} (${value})`,
      }));
    case 'currency':
      return Object.entries(CURRENCIES).map(([value, sym]) => ({
        value,
        label: `${value} (${sym})`,
      }));
    case 'language':
      return Object.entries(LANGS).map(([value, label]) => ({
        value,
        label: `${value} · ${label}`,
      }));
    case 'timezone':
      return Object.entries(TIMEZONES).map(([value, off]) => ({
        value,
        label: `${value} (${off})`,
      }));
    default:
      return [];
  }
}
