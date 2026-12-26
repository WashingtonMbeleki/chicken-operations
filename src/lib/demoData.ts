import { DEFAULT_PRICES, PRODUCTS } from '../constants';
import type { Expense, PriceSettings, Sale, SaleItem } from '../types';
import { getDateKey, getMonthKey } from './format';

function item(product: 'broiler' | 'chicken' | 'egg', quantity: number): SaleItem {
  const unitPrice = DEFAULT_PRICES[product];
  return {
    product,
    label: PRODUCTS[product].label,
    quantity,
    unitPrice,
    subtotal: quantity * unitPrice,
  };
}

function makeDate(daysAgo: number, hour: number, minute: number): Date {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hour, minute, 0, 0);
  // Keep sample records inside the current month so Analytics looks populated immediately.
  if (d.getMonth() !== now.getMonth()) {
    return new Date(now.getFullYear(), now.getMonth(), 1, hour, minute, 0, 0);
  }
  return d;
}

export function buildDemoSeedData(): {
  sales: Sale[];
  expenses: Expense[];
  prices: PriceSettings;
} {
  const d0 = makeDate(0, 10, 15);
  const d0b = makeDate(0, 13, 40);
  const d1 = makeDate(1, 9, 20);
  const d1b = makeDate(1, 16, 5);
  const d2 = makeDate(2, 11, 30);
  const d3 = makeDate(3, 14, 10);
  const d4 = makeDate(4, 8, 50);

  const s1Items = [item('broiler', 2)];
  const s2Items = [item('egg', 30)];
  const s3Items = [item('chicken', 3), item('egg', 12)];
  const s4Items = [item('broiler', 4)];
  const s5Items = [item('egg', 60)];
  const s6Items = [item('chicken', 2)];

  const sales: Sale[] = [
    {
      id: 'demo-sale-1',
      timestamp: d0b.getTime(),
      dateKey: getDateKey(d0b),
      monthKey: getMonthKey(d0b),
      sellerName: 'Eddie',
      items: s1Items,
      totalAmount: 260,
      status: 'PAID',
      customerName: 'Sipho',
      note: 'Cash received',
    },
    {
      id: 'demo-sale-2',
      timestamp: d0.getTime(),
      dateKey: getDateKey(d0),
      monthKey: getMonthKey(d0),
      sellerName: 'Mom',
      items: s2Items,
      totalAmount: 60,
      status: 'OWING',
      customerName: 'Aunt Thandi',
      note: 'Will pay Friday',
    },
    {
      id: 'demo-sale-3',
      timestamp: d1b.getTime(),
      dateKey: getDateKey(d1b),
      monthKey: getMonthKey(d1b),
      sellerName: 'Queen',
      items: s3Items,
      totalAmount: 294,
      status: 'OWING',
      customerName: 'Bongani',
      note: 'Took on hand after church',
    },
    {
      id: 'demo-sale-4',
      timestamp: d1.getTime(),
      dateKey: getDateKey(d1),
      monthKey: getMonthKey(d1),
      sellerName: 'Dad',
      items: s4Items,
      totalAmount: 520,
      status: 'PAID',
      customerName: 'Gogo Zanele',
      note: 'EFT confirmed',
    },
    {
      id: 'demo-sale-5',
      timestamp: d2.getTime(),
      dateKey: getDateKey(d2),
      monthKey: getMonthKey(d2),
      sellerName: 'Nobuhle',
      items: s5Items,
      totalAmount: 120,
      status: 'PAID',
      customerName: 'Walk-in',
      note: '2 full trays',
    },
    {
      id: 'demo-sale-6',
      timestamp: d3.getTime(),
      dateKey: getDateKey(d3),
      monthKey: getMonthKey(d3),
      sellerName: 'Mom',
      items: s6Items,
      totalAmount: 180,
      status: 'PAID',
      customerName: 'Nomsa',
      note: 'Paid cash to Mom',
    },
  ];

  const expenses: Expense[] = [
    {
      id: 'demo-exp-1',
      timestamp: d0.getTime() - 3600_000,
      dateKey: getDateKey(d0),
      monthKey: getMonthKey(d0),
      amount: 380,
      category: 'Feed',
      description: '50kg finisher mash bag',
      loggedBy: 'Dad',
    },
    {
      id: 'demo-exp-2',
      timestamp: d4.getTime(),
      dateKey: getDateKey(d4),
      monthKey: getMonthKey(d4),
      amount: 140,
      category: 'Packaging / Trays',
      description: 'Egg trays (bundle)',
      loggedBy: 'Queen',
    },
    {
      id: 'demo-exp-3',
      timestamp: d2.getTime() - 7200_000,
      dateKey: getDateKey(d2),
      monthKey: getMonthKey(d2),
      amount: 95,
      category: 'Transport',
      description: 'Petrol for feed pickup',
      loggedBy: 'Eddie',
    },
  ];

  return {
    sales,
    expenses,
    prices: { ...DEFAULT_PRICES },
  };
}
