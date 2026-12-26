import { FAMILY_MEMBERS } from '../constants';
import type {
  DailyBreakdown,
  Expense,
  FamilyMember,
  MemberSummary,
  MonthlySummary,
  Sale,
} from '../types';
import { formatShortDate, getDaysInMonth } from './format';

export function computeMonthlySummary(
  sales: Sale[],
  expenses: Expense[],
  monthKey: string,
): MonthlySummary {
  const monthSales = sales.filter((s) => s.monthKey === monthKey);
  const monthExpenses = expenses.filter((e) => e.monthKey === monthKey);

  let paidRevenue = 0;
  let owingRevenue = 0;
  let totalBroilers = 0;
  let totalChickens = 0;
  let totalEggs = 0;
  let totalOwingCount = 0;

  const dailyMap = new Map<string, DailyBreakdown>();
  for (const dateKey of getDaysInMonth(monthKey)) {
    dailyMap.set(dateKey, {
      dateKey,
      dayLabel: String(Number(dateKey.slice(8, 10))),
      shortDate: formatShortDate(dateKey),
      broilers: 0,
      chickens: 0,
      eggs: 0,
      paidRevenue: 0,
      owingRevenue: 0,
      totalRevenue: 0,
      expenses: 0,
      netProfit: 0,
      saleCount: 0,
    });
  }

  const memberMap = new Map<FamilyMember, MemberSummary>();
  for (const member of FAMILY_MEMBERS) {
    memberMap.set(member, {
      member,
      saleCount: 0,
      paidCount: 0,
      owingCount: 0,
      paidAmount: 0,
      owingAmount: 0,
      totalSold: 0,
      broilers: 0,
      chickens: 0,
      eggs: 0,
      expensesLogged: 0,
    });
  }

  for (const sale of monthSales) {
    const isPaid = sale.status === 'PAID';
    if (isPaid) {
      paidRevenue += sale.totalAmount;
    } else {
      owingRevenue += sale.totalAmount;
      totalOwingCount += 1;
    }

    const day = dailyMap.get(sale.dateKey) ?? {
      dateKey: sale.dateKey,
      dayLabel: String(Number(sale.dateKey.slice(8, 10)) || 1),
      shortDate: formatShortDate(sale.dateKey),
      broilers: 0,
      chickens: 0,
      eggs: 0,
      paidRevenue: 0,
      owingRevenue: 0,
      totalRevenue: 0,
      expenses: 0,
      netProfit: 0,
      saleCount: 0,
    };

    day.saleCount += 1;
    if (isPaid) day.paidRevenue += sale.totalAmount;
    else day.owingRevenue += sale.totalAmount;
    day.totalRevenue += sale.totalAmount;

    const memberStats = memberMap.get(sale.sellerName);
    if (memberStats) {
      memberStats.saleCount += 1;
      memberStats.totalSold += sale.totalAmount;
      if (isPaid) {
        memberStats.paidCount += 1;
        memberStats.paidAmount += sale.totalAmount;
      } else {
        memberStats.owingCount += 1;
        memberStats.owingAmount += sale.totalAmount;
      }
    }

    for (const item of sale.items) {
      if (item.product === 'broiler') {
        totalBroilers += item.quantity;
        day.broilers += item.quantity;
        if (memberStats) memberStats.broilers += item.quantity;
      } else if (item.product === 'chicken') {
        totalChickens += item.quantity;
        day.chickens += item.quantity;
        if (memberStats) memberStats.chickens += item.quantity;
      } else if (item.product === 'egg') {
        totalEggs += item.quantity;
        day.eggs += item.quantity;
        if (memberStats) memberStats.eggs += item.quantity;
      }
    }

    dailyMap.set(sale.dateKey, day);
  }

  let totalExpenses = 0;
  for (const expense of monthExpenses) {
    totalExpenses += expense.amount;
    const day = dailyMap.get(expense.dateKey);
    if (day) {
      day.expenses += expense.amount;
    }
    const memberStats = memberMap.get(expense.loggedBy);
    if (memberStats) {
      memberStats.expensesLogged += expense.amount;
    }
  }

  const dailyBreakdown = Array.from(dailyMap.values())
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    .map((d) => ({
      ...d,
      netProfit: d.paidRevenue - d.expenses,
    }));

  const memberBreakdown = FAMILY_MEMBERS.map((member) => memberMap.get(member)!);

  return {
    monthKey,
    paidRevenue,
    owingRevenue,
    totalRevenue: paidRevenue + owingRevenue,
    totalExpenses,
    netProfit: paidRevenue - totalExpenses,
    potentialProfit: paidRevenue + owingRevenue - totalExpenses,
    totalBroilers,
    totalChickens,
    totalEggs,
    totalSalesCount: monthSales.length,
    totalOwingCount,
    totalExpensesCount: monthExpenses.length,
    dailyBreakdown,
    memberBreakdown,
  };
}

export function getAvailableMonths(
  sales: Sale[],
  expenses: Expense[],
  currentMonthKey: string,
): string[] {
  const set = new Set<string>([currentMonthKey]);
  for (const s of sales) if (s.monthKey) set.add(s.monthKey);
  for (const e of expenses) if (e.monthKey) set.add(e.monthKey);
  return Array.from(set).sort((a, b) => b.localeCompare(a));
}
