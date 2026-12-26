import type { SaleItem } from '../types';
import { EGG_TRAY_PRICE, EGG_TRAY_SIZE, PRODUCTS } from '../constants';

export interface EggPricingBreakdown {
  trays: number;
  loose: number;
  trayPrice: number;
  subtotal: number;
}

/** Price eggs with the tray bundle discount (default: 30 eggs for R50). */
export function calculateEggPricing(
  quantity: number,
  unitPrice: number,
): EggPricingBreakdown {
  const safeQty = Math.max(0, Math.floor(quantity));
  const trayPrice = Math.min(EGG_TRAY_PRICE, EGG_TRAY_SIZE * unitPrice);
  const trays = Math.floor(safeQty / EGG_TRAY_SIZE);
  const loose = safeQty % EGG_TRAY_SIZE;
  return {
    trays,
    loose,
    trayPrice,
    subtotal: trays * trayPrice + loose * unitPrice,
  };
}

const WHOLE_RAND = new Intl.NumberFormat('en-ZA', {
  maximumFractionDigits: 0,
});

const DECIMAL_RAND = new Intl.NumberFormat('en-ZA', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format a number as South African Rand (e.g. R130, R1 250, R12.50). */
export function formatRand(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const isWhole = Math.abs(abs - Math.round(abs)) < 0.005;
  const formatted = isWhole
    ? WHOLE_RAND.format(Math.round(abs))
    : DECIMAL_RAND.format(abs);
  return `${sign}R${formatted}`;
}

export function getDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getMonthKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const parts = monthKey.split('-');
  const year = Number(parts[0]) || new Date().getFullYear();
  const monthIndex = (Number(parts[1]) || 1) - 1;
  const next = new Date(year, monthIndex + deltaMonths, 1);
  return getMonthKey(next);
}

export function formatMonthLabel(monthKey: string): string {
  const parts = monthKey.split('-');
  const year = Number(parts[0]);
  const monthIndex = Number(parts[1]) - 1;
  if (!Number.isFinite(year) || !Number.isFinite(monthIndex)) return monthKey;
  return new Date(year, monthIndex, 1).toLocaleDateString('en-ZA', {
    month: 'long',
    year: 'numeric',
  });
}

export function formatShortDate(dateKey: string): string {
  const parts = dateKey.split('-');
  const year = Number(parts[0]);
  const monthIndex = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (!year || monthIndex < 0 || !day) return dateKey;
  return new Date(year, monthIndex, day).toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatRelativeDate(timestamp: number): string {
  const now = new Date();
  const date = new Date(timestamp);
  const todayKey = getDateKey(now);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yesterdayKey = getDateKey(yesterday);
  const key = getDateKey(date);

  const timeStr = date.toLocaleTimeString('en-ZA', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  if (key === todayKey) return `Today ${timeStr}`;
  if (key === yesterdayKey) return `Yesterday ${timeStr}`;
  return `${formatShortDate(key)} ${timeStr}`;
}

export function formatItemsSummary(items: SaleItem[]): string {
  return items
    .filter((item) => item.quantity > 0)
    .map((item) => {
      const meta = PRODUCTS[item.product];
      const name = item.quantity === 1 ? meta.label : meta.pluralLabel;
      return `${item.quantity} ${name}`;
    })
    .join(', ');
}

export function getDaysInMonth(monthKey: string): string[] {
  const parts = monthKey.split('-');
  const year = Number(parts[0]);
  const monthIndex = Number(parts[1]) - 1;
  if (!year || monthIndex < 0 || monthIndex > 11) return [];
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();
  const days: string[] = [];
  for (let d = 1; d <= totalDays; d++) {
    days.push(
      `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(
        2,
        '0',
      )}`,
    );
  }
  return days;
}
