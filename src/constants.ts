import type {
  ExpenseCategory,
  FamilyMember,
  PriceSettings,
  ProductKey,
  ProductMeta,
} from './types';

export const FAMILY_MEMBERS: FamilyMember[] = [
  'Eddie',
  'Mom',
  'Dad',
  'Queen',
  'Nobuhle',
];

export const MEMBER_BADGE_COLORS: Record<
  FamilyMember,
  { bg: string; text: string; ring: string }
> = {
  Eddie: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    ring: 'ring-blue-200',
  },
  Mom: {
    bg: 'bg-rose-100',
    text: 'text-rose-800',
    ring: 'ring-rose-200',
  },
  Dad: {
    bg: 'bg-emerald-100',
    text: 'text-emerald-800',
    ring: 'ring-emerald-200',
  },
  Queen: {
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    ring: 'ring-purple-200',
  },
  Nobuhle: {
    bg: 'bg-amber-100',
    text: 'text-amber-800',
    ring: 'ring-amber-200',
  },
};

export const PRODUCT_ORDER: ProductKey[] = ['broiler', 'chicken', 'egg'];

export const DEFAULT_PRICES: PriceSettings = {
  broiler: 130,
  chicken: 90,
  egg: 2,
};

export const EGG_TRAY_SIZE = 30;
export const EGG_TRAY_PRICE = 50;

export const PRODUCTS: Record<ProductKey, ProductMeta> = {
  broiler: {
    key: 'broiler',
    label: 'Broiler',
    pluralLabel: 'Broilers',
    shortLabel: 'Broiler',
    unit: 'bird',
    defaultPrice: DEFAULT_PRICES.broiler,
    quickAdds: [1, 2, 5, 10],
  },
  chicken: {
    key: 'chicken',
    label: 'Chicken',
    pluralLabel: 'Chickens',
    shortLabel: 'Chicken',
    unit: 'bird',
    defaultPrice: DEFAULT_PRICES.chicken,
    quickAdds: [1, 2, 5, 10],
  },
  egg: {
    key: 'egg',
    label: 'Egg',
    pluralLabel: 'Eggs',
    shortLabel: 'Eggs',
    unit: 'egg',
    defaultPrice: DEFAULT_PRICES.egg,
    quickAdds: [6, 10, 12, 15],
  },
};

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Feed',
  'Chicks',
  'Transport',
  'Electricity / Gas',
  'Packaging / Trays',
  'Other',
];

export const STORAGE_KEYS = {
  activeUser: 'family_poultry_active_user_v1',
  demoSales: 'family_poultry_demo_sales_v1',
  demoExpenses: 'family_poultry_demo_expenses_v1',
  demoPrices: 'family_poultry_demo_prices_v1',
} as const;

export const FIRESTORE_COLLECTIONS = {
  sales: 'sales',
  expenses: 'expenses',
  settings: 'settings',
} as const;

export const SETTINGS_DOC_ID = 'config';
