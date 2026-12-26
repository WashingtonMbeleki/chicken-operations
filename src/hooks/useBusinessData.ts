import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_PRICES,
  FIRESTORE_COLLECTIONS,
  SETTINGS_DOC_ID,
  STORAGE_KEYS,
} from '../constants';
import { DEMO_MODE, db } from '../lib/firebase';
import { getDateKey, getMonthKey } from '../lib/format';
import { HISTORICAL_SALES } from '../lib/historicalSeed';
import type {
  Expense,
  FamilyMember,
  NewExpenseInput,
  NewSaleInput,
  PriceSettings,
  Sale,
} from '../types';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadDemoState(): {
  sales: Sale[];
  expenses: Expense[];
  prices: PriceSettings;
} {
  try {
    const sales = safeParse<Sale[]>(
      window.localStorage.getItem(STORAGE_KEYS.demoSales),
      [],
    )
      .filter((s) => !s.id.startsWith('demo-sale-'))
      .sort((a, b) => b.timestamp - a.timestamp);

    const expenses = safeParse<Expense[]>(
      window.localStorage.getItem(STORAGE_KEYS.demoExpenses),
      [],
    )
      .filter((e) => !e.id.startsWith('demo-exp-'))
      .sort((a, b) => b.timestamp - a.timestamp);

    const storedPrices = safeParse<Partial<PriceSettings>>(
      window.localStorage.getItem(STORAGE_KEYS.demoPrices),
      {},
    );

    return {
      sales,
      expenses,
      prices: {
        broiler: Number(storedPrices.broiler) || DEFAULT_PRICES.broiler,
        chicken: Number(storedPrices.chicken) || DEFAULT_PRICES.chicken,
        egg: Number(storedPrices.egg) || DEFAULT_PRICES.egg,
      },
    };
  } catch {
    return {
      sales: [],
      expenses: [],
      prices: { ...DEFAULT_PRICES },
    };
  }
}

function saveDemoKey(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors.
  }
}

function createLocalId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export interface UseBusinessDataResult {
  sales: Sale[];
  expenses: Expense[];
  prices: PriceSettings;
  loading: boolean;
  error: string | null;
  isDemoMode: boolean;
  isOffline: boolean;
  addSale: (input: NewSaleInput) => Promise<void>;
  markSalePaid: (saleId: string, settledBy: FamilyMember) => Promise<void>;
  markSaleOwing: (saleId: string) => Promise<void>;
  deleteSale: (saleId: string) => Promise<void>;
  addExpense: (input: NewExpenseInput) => Promise<void>;
  deleteExpense: (expenseId: string) => Promise<void>;
  updatePrices: (next: PriceSettings) => Promise<void>;
  importHistoricalSales: () => Promise<{ added: number; skipped: number }>;
  clearDemoData: () => void;
}

export function useBusinessData(): UseBusinessDataResult {
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [prices, setPrices] = useState<PriceSettings>({ ...DEFAULT_PRICES });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    if (DEMO_MODE || !db) {
      const initial = loadDemoState();
      setSales(initial.sales);
      setExpenses(initial.expenses);
      setPrices(initial.prices);
      setLoading(false);
      setError(null);
      return;
    }

    let salesReady = false;
    let expensesReady = false;
    const markReady = () => {
      if (salesReady && expensesReady) {
        setLoading(false);
      }
    };

    const salesQuery = query(
      collection(db, FIRESTORE_COLLECTIONS.sales),
      orderBy('timestamp', 'desc'),
    );
    const unsubSales = onSnapshot(
      salesQuery,
      (snapshot) => {
        const rows: Sale[] = snapshot.docs.map((d) => {
          const data = d.data() as Omit<Sale, 'id'>;
          return { ...data, id: d.id };
        });
        setSales(rows);
        setError(null);
        salesReady = true;
        markReady();
      },
      (err) => {
        setError(`Could not sync sales: ${err.message}`);
        salesReady = true;
        markReady();
      },
    );

    const expensesQuery = query(
      collection(db, FIRESTORE_COLLECTIONS.expenses),
      orderBy('timestamp', 'desc'),
    );
    const unsubExpenses = onSnapshot(
      expensesQuery,
      (snapshot) => {
        const rows: Expense[] = snapshot.docs.map((d) => {
          const data = d.data() as Omit<Expense, 'id'>;
          return { ...data, id: d.id };
        });
        setExpenses(rows);
        setError(null);
        expensesReady = true;
        markReady();
      },
      (err) => {
        setError(`Could not sync expenses: ${err.message}`);
        expensesReady = true;
        markReady();
      },
    );

    const settingsRef = doc(db, FIRESTORE_COLLECTIONS.settings, SETTINGS_DOC_ID);
    const unsubSettings = onSnapshot(
      settingsRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<{ prices: Partial<PriceSettings> }>;
          if (data.prices) {
            setPrices({
              broiler:
                Number(data.prices.broiler) > 0
                  ? Number(data.prices.broiler)
                  : DEFAULT_PRICES.broiler,
              chicken:
                Number(data.prices.chicken) > 0
                  ? Number(data.prices.chicken)
                  : DEFAULT_PRICES.chicken,
              egg:
                Number(data.prices.egg) > 0
                  ? Number(data.prices.egg)
                  : DEFAULT_PRICES.egg,
            });
          }
        }
      },
      () => {
        // Keep default prices if settings doc is missing/unreadable.
      },
    );

    return () => {
      unsubSales();
      unsubExpenses();
      unsubSettings();
    };
  }, []);

  const addSale = useCallback(async (input: NewSaleInput) => {
    const now = new Date();
    const record: Omit<Sale, 'id'> = {
      timestamp: now.getTime(),
      dateKey: getDateKey(now),
      monthKey: getMonthKey(now),
      sellerName: input.sellerName,
      items: input.items,
      totalAmount: input.totalAmount,
      status: input.status,
      customerName: input.customerName.trim(),
      note: input.note.trim(),
    };

    if (DEMO_MODE || !db) {
      const created: Sale = { id: createLocalId('sale'), ...record };
      setSales((prev) => {
        const next = [created, ...prev];
        saveDemoKey(STORAGE_KEYS.demoSales, next);
        return next;
      });
      return;
    }

    await addDoc(collection(db, FIRESTORE_COLLECTIONS.sales), record);
  }, []);

  const markSalePaid = useCallback(
    async (saleId: string, settledBy: FamilyMember) => {
      const settledAt = Date.now();
      if (DEMO_MODE || !db) {
        setSales((prev) => {
          const next = prev.map((s) =>
            s.id === saleId
              ? { ...s, status: 'PAID' as const, settledBy, settledAt }
              : s,
          );
          saveDemoKey(STORAGE_KEYS.demoSales, next);
          return next;
        });
        return;
      }

      await updateDoc(doc(db, FIRESTORE_COLLECTIONS.sales, saleId), {
        status: 'PAID',
        settledBy,
        settledAt,
      });
    },
    [],
  );

  const markSaleOwing = useCallback(async (saleId: string) => {
    if (DEMO_MODE || !db) {
      setSales((prev) => {
        const next = prev.map((s) => {
          if (s.id !== saleId) return s;
          const rest = { ...s, status: 'OWING' as const };
          delete rest.settledBy;
          delete rest.settledAt;
          return rest;
        });
        saveDemoKey(STORAGE_KEYS.demoSales, next);
        return next;
      });
      return;
    }

    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.sales, saleId), {
      status: 'OWING',
      settledBy: null,
      settledAt: null,
    });
  }, []);

  const deleteSale = useCallback(async (saleId: string) => {
    if (DEMO_MODE || !db) {
      setSales((prev) => {
        const next = prev.filter((s) => s.id !== saleId);
        saveDemoKey(STORAGE_KEYS.demoSales, next);
        return next;
      });
      return;
    }

    await deleteDoc(doc(db, FIRESTORE_COLLECTIONS.sales, saleId));
  }, []);

  const addExpense = useCallback(async (input: NewExpenseInput) => {
    const now = new Date();
    const record: Omit<Expense, 'id'> = {
      timestamp: now.getTime(),
      dateKey: getDateKey(now),
      monthKey: getMonthKey(now),
      amount: input.amount,
      category: input.category,
      description: input.description.trim(),
      loggedBy: input.loggedBy,
    };

    if (DEMO_MODE || !db) {
      const created: Expense = { id: createLocalId('exp'), ...record };
      setExpenses((prev) => {
        const next = [created, ...prev];
        saveDemoKey(STORAGE_KEYS.demoExpenses, next);
        return next;
      });
      return;
    }

    await addDoc(collection(db, FIRESTORE_COLLECTIONS.expenses), record);
  }, []);

  const deleteExpense = useCallback(async (expenseId: string) => {
    if (DEMO_MODE || !db) {
      setExpenses((prev) => {
        const next = prev.filter((e) => e.id !== expenseId);
        saveDemoKey(STORAGE_KEYS.demoExpenses, next);
        return next;
      });
      return;
    }

    await deleteDoc(doc(db, FIRESTORE_COLLECTIONS.expenses, expenseId));
  }, []);

  const updatePrices = useCallback(async (next: PriceSettings) => {
    setPrices(next);
    if (DEMO_MODE || !db) {
      saveDemoKey(STORAGE_KEYS.demoPrices, next);
      return;
    }

    await setDoc(
      doc(db, FIRESTORE_COLLECTIONS.settings, SETTINGS_DOC_ID),
      { prices: next, updatedAt: Date.now() },
      { merge: true },
    );
  }, []);

  const importHistoricalSales = useCallback(async (): Promise<{
    added: number;
    skipped: number;
  }> => {
    const existingIds = new Set(sales.map((s) => s.id));
    const toAdd = HISTORICAL_SALES.filter((row) => !existingIds.has(row.id));
    const skipped = HISTORICAL_SALES.length - toAdd.length;

    if (toAdd.length === 0) {
      return { added: 0, skipped };
    }

    if (DEMO_MODE || !db) {
      setSales((prev) => {
        const prevIds = new Set(prev.map((s) => s.id));
        const uniqueNew = HISTORICAL_SALES.filter((row) => !prevIds.has(row.id));
        const next = [...uniqueNew, ...prev].sort(
          (a, b) => b.timestamp - a.timestamp,
        );
        saveDemoKey(STORAGE_KEYS.demoSales, next);
        return next;
      });
      return { added: toAdd.length, skipped };
    }

    // Use deterministic document IDs inside a batch so repeated clicks never duplicate records.
    const batch = writeBatch(db);
    for (const row of toAdd) {
      const { id, ...record } = row;
      batch.set(doc(db, FIRESTORE_COLLECTIONS.sales, id), record);
    }
    await batch.commit();
    return { added: toAdd.length, skipped };
  }, [sales]);

  const clearDemoData = useCallback(() => {
    if (!DEMO_MODE) return;
    setSales([]);
    setExpenses([]);
    saveDemoKey(STORAGE_KEYS.demoSales, []);
    saveDemoKey(STORAGE_KEYS.demoExpenses, []);
  }, []);

  return {
    sales,
    expenses,
    prices,
    loading,
    error,
    isDemoMode: DEMO_MODE,
    isOffline,
    addSale,
    markSalePaid,
    markSaleOwing,
    deleteSale,
    addExpense,
    deleteExpense,
    updatePrices,
    importHistoricalSales,
    clearDemoData,
  };
}
