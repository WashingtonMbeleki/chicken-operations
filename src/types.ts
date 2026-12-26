export type FamilyMember = 'Eddie' | 'Mom' | 'Dad' | 'Queen' | 'Nobuhle';

export type ProductKey = 'broiler' | 'chicken' | 'egg';

export type PaymentStatus = 'PAID' | 'OWING';

export type ExpenseCategory =
  | 'Feed'
  | 'Chicks'
  | 'Transport'
  | 'Electricity / Gas'
  | 'Packaging / Trays'
  | 'Other';

export type TabId = 'sell' | 'live' | 'owing' | 'expenses' | 'analytics';

export interface SaleItem {
  product: ProductKey;
  label: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  timestamp: number;
  dateKey: string; // YYYY-MM-DD
  monthKey: string; // YYYY-MM
  sellerName: FamilyMember;
  items: SaleItem[];
  totalAmount: number;
  status: PaymentStatus;
  customerName: string;
  note: string;
  settledBy?: FamilyMember;
  settledAt?: number;
}

export interface NewSaleInput {
  sellerName: FamilyMember;
  items: SaleItem[];
  totalAmount: number;
  status: PaymentStatus;
  customerName: string;
  note: string;
}

export interface Expense {
  id: string;
  timestamp: number;
  dateKey: string; // YYYY-MM-DD
  monthKey: string; // YYYY-MM
  amount: number;
  category: ExpenseCategory;
  description: string;
  loggedBy: FamilyMember;
}

export interface NewExpenseInput {
  amount: number;
  category: ExpenseCategory;
  description: string;
  loggedBy: FamilyMember;
}

export type PriceSettings = Record<ProductKey, number>;

export interface ProductMeta {
  key: ProductKey;
  label: string;
  pluralLabel: string;
  shortLabel: string;
  unit: string;
  defaultPrice: number;
  quickAdds: number[];
}

export interface DailyBreakdown {
  dateKey: string;
  dayLabel: string; // e.g. "26"
  shortDate: string; // e.g. "26 Dec"
  broilers: number;
  chickens: number;
  eggs: number;
  paidRevenue: number;
  owingRevenue: number;
  totalRevenue: number;
  expenses: number;
  netProfit: number;
  saleCount: number;
}

export interface MemberSummary {
  member: FamilyMember;
  saleCount: number;
  paidCount: number;
  owingCount: number;
  paidAmount: number;
  owingAmount: number;
  totalSold: number;
  broilers: number;
  chickens: number;
  eggs: number;
  expensesLogged: number;
}

export interface MonthlySummary {
  monthKey: string;
  paidRevenue: number;
  owingRevenue: number;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  potentialProfit: number;
  totalBroilers: number;
  totalChickens: number;
  totalEggs: number;
  totalSalesCount: number;
  totalOwingCount: number;
  totalExpensesCount: number;
  dailyBreakdown: DailyBreakdown[];
  memberBreakdown: MemberSummary[];
}

export type FeedEntry =
  | { kind: 'sale'; id: string; timestamp: number; dateKey: string; sale: Sale }
  | {
      kind: 'expense';
      id: string;
      timestamp: number;
      dateKey: string;
      expense: Expense;
    };
