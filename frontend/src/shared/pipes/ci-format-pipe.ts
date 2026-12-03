import { Pipe, PipeTransform } from '@angular/core';

export type CiFormatType = 'currency' | 'number' | 'mask' | 'pan';

export interface CiFormatConfig {
  type: CiFormatType;
  locale?: string;
  currency?: string;
  decimals?: number;
  minDecimals?: number;
  maxDecimals?: number;
  currencyDisplay?: 'symbol' | 'code' | 'name' | 'narrowSymbol';
  visibleDigits?: number; // used for masking
  format?: 'aadhaar' | 'account' | 'card' | 'phone' | 'txn' | 'generic';
}

@Pipe({
  name: 'ciFormat',
  standalone: true,
  pure: false, // re-run on every change detection
})
export class CiFormatPipe implements PipeTransform {
  transform(
    value: string | number | null | undefined,
    config?: CiFormatConfig,
  ): string | number | null | undefined {
    if (value == null || !config?.type) return value;

    const strValue = value.toString().trim();
    const num = Number(strValue);

    switch (config.type) {
      case 'currency':
        if (isNaN(num)) return value;

        return new Intl.NumberFormat(config.locale ?? 'en-IN', {
          style: 'currency',
          currency: config.currency ?? 'INR',
          currencyDisplay: config.currencyDisplay ?? 'symbol',
          minimumFractionDigits: config.minDecimals ?? 0,
          maximumFractionDigits: config.maxDecimals ?? 2,
        }).format(num);
      case 'number':
        if (isNaN(num)) return value;
        return new Intl.NumberFormat(config.locale ?? 'en-IN', {
          minimumFractionDigits: config.decimals ?? 0,
          maximumFractionDigits: config.decimals ?? 2,
        }).format(num);

      // Separate PAN case
      case 'pan': {
        const visible = config.visibleDigits ?? 4;
        if (strValue.length <= visible) return strValue;
        return '*'.repeat(strValue.length - visible) + strValue.slice(-visible);
      }

      case 'mask':
        if (!strValue) return '';

        switch (config.format) {
          case 'aadhaar':
            return strValue
              .replace(/\d(?=\d{4})/g, '*')
              .replace(/(.{4})/g, '$1 ')
              .trim();

          case 'account': {
            const visible = config.visibleDigits ?? 4;
            return strValue.slice(0, -visible).replace(/./g, '*') + strValue.slice(-visible);
          }

          case 'card':
            return strValue
              .replace(/\d(?=\d{4})/g, '*')
              .replace(/(.{4})/g, '$1 ')
              .trim();

          case 'phone': {
            const visible = config.visibleDigits ?? 2;
            return strValue.length >= visible * 2
              ? strValue.slice(0, visible) +
                  '*'.repeat(strValue.length - visible * 2) +
                  strValue.slice(-visible)
              : strValue;
          }

          case 'txn': {
            const visible = config.visibleDigits ?? 4;
            return strValue.slice(0, -visible).replace(/./g, '*') + strValue.slice(-visible);
          }

          default: {
            const visible = config.visibleDigits ?? 4;
            if (strValue.length <= visible) return strValue;
            return '*'.repeat(strValue.length - visible) + strValue.slice(-visible);
          }
        }

      default:
        return value;
    }
  }
}
