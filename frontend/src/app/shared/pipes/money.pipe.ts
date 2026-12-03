import { Pipe, type PipeTransform } from '@angular/core';

export const USD_PER_LAKH = 148200 / 12.4;

export function formatMoney(lakhs: number, currency: 'INR' | 'USD', compact = true): string {
  if (currency === 'INR') {
    return `₹${lakhs.toFixed(lakhs >= 10 ? 1 : 2).replace(/\.?0+$/, '')} L`;
  }
  const usd = lakhs * USD_PER_LAKH;
  if (compact) {
    return `$${(usd / 1000).toFixed(1)}k`;
  }
  return `$${(Math.round(usd / 100) * 100).toLocaleString('en-US')}`;
}

@Pipe({
  name: 'money',
  standalone: true,
})
export class MoneyPipe implements PipeTransform {
  transform(lakhs: number, currency: 'INR' | 'USD' = 'INR', compact = true): string {
    return formatMoney(lakhs, currency, compact);
  }
}
