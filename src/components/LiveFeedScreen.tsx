import { useMemo, useState } from 'react';
import {
  CheckCheck,
  CheckCircle2,
  Clock,
  ReceiptText,
  Search,
  Trash2,
  Undo2,
  User,
} from 'lucide-react';
import { MEMBER_BADGE_COLORS } from '../constants';
import {
  formatItemsSummary,
  formatRand,
  formatRelativeDate,
} from '../lib/format';
import type {
  Expense,
  FamilyMember,
  FeedEntry,
  Sale,
} from '../types';
import { ConfirmDialog } from './ConfirmDialog';

type FeedFilter = 'all' | 'sales' | 'owing' | 'expenses';

interface LiveFeedScreenProps {
  user: FamilyMember;
  sales: Sale[];
  expenses: Expense[];
  onMarkPaid: (saleId: string) => Promise<void>;
  onMarkOwing: (saleId: string) => Promise<void>;
  onDeleteSale: (saleId: string) => Promise<void>;
  onDeleteExpense: (expenseId: string) => Promise<void>;
}

const FILTER_OPTIONS: { id: FeedFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'sales', label: 'Sales' },
  { id: 'owing', label: 'Owing' },
  { id: 'expenses', label: 'Expenses' },
];

export function LiveFeedScreen({
  user,
  sales,
  expenses,
  onMarkPaid,
  onMarkOwing,
  onDeleteSale,
  onDeleteExpense,
}: LiveFeedScreenProps) {
  const [filter, setFilter] = useState<FeedFilter>('all');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<FeedEntry | null>(null);

  const entries = useMemo<FeedEntry[]>(() => {
    const q = search.trim().toLowerCase();
    const list: FeedEntry[] = [];

    if (filter === 'all' || filter === 'sales' || filter === 'owing') {
      for (const sale of sales) {
        if (filter === 'owing' && sale.status !== 'OWING') continue;
        if (q) {
          const hay = [
            sale.sellerName,
            sale.customerName,
            sale.note,
            sale.status,
            sale.dateKey,
            formatItemsSummary(sale.items),
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) continue;
        }
        list.push({
          kind: 'sale',
          id: `sale-${sale.id}`,
          timestamp: sale.timestamp,
          dateKey: sale.dateKey,
          sale,
        });
      }
    }

    if (filter === 'all' || filter === 'expenses') {
      for (const expense of expenses) {
        if (q) {
          const hay = [
            expense.loggedBy,
            expense.category,
            expense.description,
            expense.dateKey,
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) continue;
        }
        list.push({
          kind: 'expense',
          id: `exp-${expense.id}`,
          timestamp: expense.timestamp,
          dateKey: expense.dateKey,
          expense,
        });
      }
    }

    return list.sort((a, b) => b.timestamp - a.timestamp);
  }, [sales, expenses, filter, search]);

  const handleMarkPaid = async (saleId: string) => {
    setBusyId(saleId);
    try {
      await onMarkPaid(saleId);
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkOwing = async (saleId: string) => {
    setBusyId(saleId);
    try {
      await onMarkOwing(saleId);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    if (target.kind === 'sale') {
      await onDeleteSale(target.sale.id);
    } else {
      await onDeleteExpense(target.expense.id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Live Feed</h2>
          <p className="text-xs font-semibold text-slate-500">
            Real-time family activity ({entries.length} shown)
          </p>
        </div>
      </div>

      {/* Filter pills */}
      <div className="grid grid-cols-4 gap-2">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setFilter(opt.id)}
            className={`min-h-[44px] rounded-xl border text-sm font-bold transition active:scale-95 ${
              filter === opt.id
                ? 'border-green-700 bg-green-700 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer, name, item, note..."
          className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-green-600 focus:outline-none"
        />
      </div>

      {/* Feed list */}
      {entries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
          <p className="text-base font-bold text-slate-700">No entries yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Record a sale or expense and it will appear live here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => {
            if (entry.kind === 'sale') {
              const { sale } = entry;
              const isPaid = sale.status === 'PAID';
              const wasOnCredit = isPaid && Boolean(sale.settledBy);
              const memberColors = MEMBER_BADGE_COLORS[sale.sellerName];
              const summary = formatItemsSummary(sale.items);
              const isBusy = busyId === sale.id;

              return (
                <article
                  key={entry.id}
                  className={`rounded-2xl border-2 bg-white p-4 shadow-card ${
                    isPaid ? 'border-slate-200' : 'border-amber-400 bg-amber-50/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-extrabold ring-1 ${memberColors.bg} ${memberColors.text} ${memberColors.ring}`}
                        >
                          {sale.sellerName}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-extrabold ${
                            isPaid
                              ? 'bg-green-100 text-green-800'
                              : 'bg-amber-200 text-amber-950'
                          }`}
                        >
                          {wasOnCredit ? (
                            <CheckCheck className="h-3.5 w-3.5" />
                          ) : isPaid ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                          {isPaid ? 'PAID' : 'OWING'}
                        </span>
                        {wasOnCredit && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-0.5 text-[11px] font-extrabold text-amber-900 ring-1 ring-amber-300">
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-amber-500"
                            />
                            Paid off (was on credit)
                          </span>
                        )}
                        <span className="text-xs font-medium text-slate-500">
                          {formatRelativeDate(sale.timestamp)}
                        </span>
                      </div>

                      <p className="mt-2 text-base font-extrabold text-slate-900">
                        {sale.sellerName} sold {summary}
                      </p>

                      {sale.customerName && (
                        <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                          <User className="h-3.5 w-3.5 text-slate-400" />
                          <span>{sale.customerName}</span>
                        </p>
                      )}

                      {sale.note && (
                        <p className="mt-1 text-sm text-slate-600">
                          “{sale.note}”
                        </p>
                      )}

                      {wasOnCredit && sale.settledBy && (
                        <p className="mt-1.5 text-xs font-semibold text-green-700">
                          {sale.settledAt
                            ? `Paid off by ${sale.settledBy} • ${formatRelativeDate(sale.settledAt)}`
                            : `Paid off (was on credit) • Recorded by ${sale.settledBy}`}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 text-right">
                      <p
                        className={`text-xl font-extrabold ${
                          isPaid ? 'text-green-700' : 'text-amber-700'
                        }`}
                      >
                        {formatRand(sale.totalAmount)}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
                    {!isPaid ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleMarkPaid(sale.id)}
                        className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-green-700 px-3 text-sm font-extrabold text-white transition hover:bg-green-800 active:scale-[0.98] disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>
                          {isBusy ? 'Updating...' : `Mark as Paid (${user})`}
                        </span>
                      </button>
                    ) : (
                      sale.settledBy && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleMarkOwing(sale.id)}
                          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 hover:bg-slate-100 active:scale-95"
                        >
                          <Undo2 className="h-3.5 w-3.5" />
                          <span>Undo Paid</span>
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      onClick={() => setPendingDelete(entry)}
                      aria-label="Delete sale"
                      className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 active:scale-95"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            }

            const { expense } = entry;
            const memberColors = MEMBER_BADGE_COLORS[expense.loggedBy];
            return (
              <article
                key={entry.id}
                className="rounded-2xl border border-red-200 bg-white p-4 shadow-card"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-extrabold ring-1 ${memberColors.bg} ${memberColors.text} ${memberColors.ring}`}
                      >
                        {expense.loggedBy}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-red-100 px-2 py-0.5 text-xs font-extrabold text-red-800">
                        <ReceiptText className="h-3.5 w-3.5" />
                        Expense
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {formatRelativeDate(expense.timestamp)}
                      </span>
                    </div>
                    <p className="mt-2 text-base font-extrabold text-slate-900">
                      {expense.category}
                    </p>
                    {expense.description && (
                      <p className="mt-0.5 text-sm text-slate-600">
                        {expense.description}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <p className="text-xl font-extrabold text-red-700">
                      -{formatRand(expense.amount)}
                    </p>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(entry)}
                      aria-label="Delete expense"
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 active:scale-95"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={
          pendingDelete?.kind === 'sale' ? 'Delete this sale?' : 'Delete this expense?'
        }
        message={
          pendingDelete?.kind === 'sale'
            ? `Remove ${formatRand(pendingDelete.sale.totalAmount)} (${formatItemsSummary(pendingDelete.sale.items)}) logged by ${pendingDelete.sale.sellerName}? This updates everyone's phones.`
            : pendingDelete?.kind === 'expense'
              ? `Remove ${formatRand(pendingDelete.expense.amount)} (${pendingDelete.expense.category}) logged by ${pendingDelete.expense.loggedBy}?`
              : ''
        }
        confirmLabel="Yes, Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
