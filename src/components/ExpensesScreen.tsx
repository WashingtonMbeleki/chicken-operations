import { useMemo, useState } from 'react';
import { PlusCircle, Trash2 } from 'lucide-react';
import { EXPENSE_CATEGORIES, MEMBER_BADGE_COLORS } from '../constants';
import {
  formatRand,
  formatRelativeDate,
  getMonthKey,
} from '../lib/format';
import type {
  Expense,
  ExpenseCategory,
  FamilyMember,
  NewExpenseInput,
} from '../types';
import { ConfirmDialog } from './ConfirmDialog';

interface ExpensesScreenProps {
  user: FamilyMember;
  expenses: Expense[];
  onAddExpense: (input: NewExpenseInput) => Promise<void>;
  onDeleteExpense: (expenseId: string) => Promise<void>;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export function ExpensesScreen({
  user,
  expenses,
  onAddExpense,
  onDeleteExpense,
  onSuccess,
  onError,
}: ExpensesScreenProps) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Feed');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);

  const currentMonthKey = getMonthKey();
  const thisMonthTotal = useMemo(
    () =>
      expenses
        .filter((e) => e.monthKey === currentMonthKey)
        .reduce((sum, e) => sum + e.amount, 0),
    [expenses, currentMonthKey],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      onError('Please enter a valid expense amount greater than R0.');
      return;
    }

    setSubmitting(true);
    try {
      await onAddExpense({
        amount: numeric,
        category,
        description,
        loggedBy: user,
      });
      onSuccess(`Logged ${formatRand(numeric)} expense (${category})`);
      setAmount('');
      setDescription('');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not save expense.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Expenses</h2>
          <p className="text-xs font-semibold text-slate-500">
            Deducted automatically from monthly profit
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-bold uppercase text-slate-500">
            This Month
          </p>
          <p className="text-lg font-extrabold text-red-700">
            {formatRand(thisMonthTotal)}
          </p>
        </div>
      </div>

      {/* Add expense form */}
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-card"
      >
        <div>
          <label
            htmlFor="expense-amount"
            className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600"
          >
            Amount (ZAR)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-extrabold text-slate-400">
              R
            </span>
            <input
              id="expense-amount"
              type="number"
              inputMode="decimal"
              min="0.5"
              step="any"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="h-14 w-full rounded-xl border-2 border-slate-300 bg-slate-50 pl-11 pr-4 text-2xl font-extrabold text-slate-900 placeholder:text-slate-300 focus:border-red-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            Category
          </p>
          <div className="grid grid-cols-2 gap-2">
            {EXPENSE_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[46px] rounded-xl border-2 px-3 text-sm font-bold transition active:scale-95 ${
                    active
                      ? 'border-red-600 bg-red-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-red-300'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="expense-desc"
            className="mb-1 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-600"
          >
            <span>Description</span>
            <span className="normal-case text-slate-400">Optional</span>
          </label>
          <input
            id="expense-desc"
            type="text"
            maxLength={200}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. 50kg grower mash bag"
            className="h-12 w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3.5 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-red-600 focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || !amount || Number(amount) <= 0}
          className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-red-600 px-4 text-base font-extrabold text-white shadow-sm transition hover:bg-red-700 active:scale-[0.98] disabled:opacity-45"
        >
          <PlusCircle className="h-5 w-5" />
          <span>
            {submitting
              ? 'Saving...'
              : `Log Expense as ${user}`}
          </span>
        </button>
      </form>

      {/* Expense history */}
      <section className="space-y-2.5">
        <h3 className="px-1 text-sm font-extrabold uppercase tracking-wide text-slate-600">
          Recent Expenses ({expenses.length})
        </h3>
        {expenses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="font-bold text-slate-700">No expenses logged yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Track feed, chicks, transport, gas, or egg trays above.
            </p>
          </div>
        ) : (
          expenses.map((expense) => {
            const colors = MEMBER_BADGE_COLORS[expense.loggedBy];
            return (
              <article
                key={expense.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-lg bg-red-50 px-2 py-0.5 text-xs font-extrabold text-red-700">
                      {expense.category}
                    </span>
                    <span
                      className={`rounded-lg px-2 py-0.5 text-xs font-extrabold ring-1 ${colors.bg} ${colors.text} ${colors.ring}`}
                    >
                      {expense.loggedBy}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {formatRelativeDate(expense.timestamp)}
                    </span>
                  </div>
                  {expense.description && (
                    <p className="mt-1.5 text-sm font-semibold text-slate-800">
                      {expense.description}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <p className="text-lg font-extrabold text-red-700">
                    -{formatRand(expense.amount)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(expense)}
                    aria-label="Delete expense"
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this expense?"
        message={
          pendingDelete
            ? `Remove ${formatRand(pendingDelete.amount)} (${pendingDelete.category}) logged by ${pendingDelete.loggedBy}?`
            : ''
        }
        confirmLabel="Yes, Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            const id = pendingDelete.id;
            setPendingDelete(null);
            void onDeleteExpense(id);
          }
        }}
      />
    </div>
  );
}
