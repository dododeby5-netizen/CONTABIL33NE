/**
 * Shared numeric parsing and pt-BR currency/number formatting utilities.
 */

export function parseFlexNumber(val: string | number | boolean | null | undefined): number {
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : 0;
  }
  if (val === null || val === undefined || typeof val === 'boolean') return 0;

  const trimmed = String(val).trim();
  if (!trimmed || trimmed === '-' || trimmed === '—' || /^#/.test(trimmed)) {
    return 0;
  }

  let s = trimmed
    .replace(/^R\$\s*/i, '')
    .replace(/\s+/g, '')
    .replace(/%$/, '');

  // Accounting negatives in parentheses: (1.234,56)
  let negative = false;
  if (s.startsWith('(') && s.endsWith(')')) {
    negative = true;
    s = s.slice(1, -1);
  }
  if (s.startsWith('-')) {
    negative = true;
    s = s.slice(1);
  } else if (s.startsWith('+')) {
    s = s.slice(1);
  }

  // Handle both pt-BR (1.234,56) and US (1,234.56) cleanly
  if (s.includes(',') && s.includes('.')) {
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else if (s.includes(',')) {
    const parts = s.split(',');
    if (parts.length === 2 && parts[1].length <= 2) {
      s = `${parts[0].replace(/\./g, '')}.${parts[1]}`;
    } else if (/^\d{1,3}(,\d{3})+$/.test(s)) {
      s = s.replace(/,/g, '');
    } else {
      s = s.replace(',', '.');
    }
  } else if ((s.match(/\./g) || []).length > 1) {
    s = s.replace(/\./g, '');
  }

  const parsed = Number.parseFloat(s);
  if (!Number.isFinite(parsed)) return 0;
  return negative ? -parsed : parsed;
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatPtBrNumber(value: number, decimals = 2): string {
  const safe = Math.abs(value) < 0.0005 ? 0 : value;
  return safe.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatBrl(value: number): string {
  const rounded = round2(value);
  if (Math.abs(rounded) < 0.005) return 'R$ 0,00';
  const sign = rounded < 0 ? '-' : '';
  return `${sign}R$ ${formatPtBrNumber(Math.abs(rounded), 2)}`;
}

export function formatPercentPtBr(ratioOrPercent: number, isRatio = false, decimals = 1): string {
  const pct = isRatio ? ratioOrPercent * 100 : ratioOrPercent;
  return `${formatPtBrNumber(pct, decimals)}%`;
}

export function isClose(a: number, b: number, tolerance = 0.02): boolean {
  return Math.abs(round2(a) - round2(b)) <= tolerance;
}
