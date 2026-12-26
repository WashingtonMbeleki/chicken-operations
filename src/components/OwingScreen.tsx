import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Search, User } from 'lucide-react';
import { MEMBER_BADGE_COLORS } from '../constants';
import {
  formatItemsSummary,
  formatRand,
  formatShortDate,
} from '../lib/format';
import type { FamilyMember, Sale } from '../types';

interface OwingScreenProps {
  user: FamilyMember;
  sales: Sale[];
  onMarkPaid: (saleId: string) => Promise<void>;
}

interface CustomerGroup {
  key: string;
  label: string;
  totalOwed: number;
  sales: Sale[];
}

export function OwingScreen({ user, sales, onMarkPaid }: OwingScreenProps) {
  const [grouped, setGrouped] = useState(true);
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const owingSales = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales
      .filter((s) => s.status === 'OWING')
      .filter((s) => {
        if (!q) return true;
        return [
          s.customerName,
          s.sellerName,
          s.note,
          formatItemsSummary(s.items),
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => a.timestamp - b.timestamp); // Oldest debt first
  }, [sales, search]);

  const totalOutstanding = useMemo(
    () =>
      sales
        .filter((s) => s.status === 'OWING')
        .reduce((sum, s) => sum + s.totalAmount, 0),
    [sales],
  );

  const totalOwingCount = useMemo(
    () => sales.filter((s) => s.status === 'OWING').length,
    [sales],
  );

  const groups = useMemo<CustomerGroup[]>(() => {
    const map = new Map<string, CustomerGroup>();
    for (const sale of owingSales) {
      const display = sale.customerName.trim() || 'Unnamed customer';
      const key = display.toLowerCase();
      const existing = map.get(key) ?? {
        key,
        label: display,
        totalOwed: 0,
        sales: [],
      };
      existing.totalOwed += sale.totalAmount;
      existing.sales.push(sale);
      map.set(key, existing);
    }
    return Array.from(map.values()).sort((a, b) => b.totalOwed - a.totalOwed);
  }, [owingSales]);

  const handleMarkPaid = async (saleId: string) => {
    setBusyId(saleId);
    try {
      await onMarkPaid(saleId);
    } finally {
      setBusyId(null);
    }
  };

  const renderSaleCard = (sale: Sale) => {
    const isBusy = busyId === sale.id;
    const colors = MEMBER_BADGE_COLORS[sale.sellerName];
    return (
      <article
        key={sale.id}
        className="rounded-2xl border-2 border-amber-300 bg-white p-4 shadow-card"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            {!grouped && (
              <p className="mb-1 flex items-center gap-1.5 text-base font-extrabold text-slate-900">
                <User className="h-4 w-4 text-amber-600" />
                <span>{sale.customerName.trim() || 'Unnamed customer'}</span>
              </p>
            )}
            <p className="text-base font-extrabold text-slate-900">
              {formatItemsSummary(sale.items)}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-600">
              <span
                className={`rounded-md px-2 py-0.5 font-extrabold ring-1 ${colors.bg} ${colors.text} ${colors.ring}`}
              >
                {sale.sellerName}
              </span>
              <span>• {formatShortDate(sale.dateKey)}</span>
            </div>
            {sale.note && (
              <p className="mt-1.5 text-sm font-medium text-slate-600">
                “{sale.note}”
              </p>
            )}
          </div>

          <p className="shrink-0 text-2xl font-extrabold text-amber-700">
            {formatRand(sale.totalAmount)}
          </p>
        </div>

        <button
          type="button"
          disabled={isBusy}
          onClick={() => void handleMarkPaid(sale.id)}
          className="mt-3 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 text-base font-extrabold text-white shadow-sm transition hover:bg-green-800 active:scale-[0.98] disabled:opacity-60"
        >
          <CheckCircle2 className="h-5 w-5" />
          <span>{isBusy ? 'Updating...' : `Mark Paid · ${user}`}</span>
        </button>
      </article>
    );
  };

  return (
    <div className="space-y-4">
      {/* Hero Outstanding Card */}
      <section className="rounded-3xl bg-gradient-to-br from-amber-500 to-orange-600 p-5 text-white shadow-lg">
        <div className="flex items-center gap-2 text-amber-100">
          <Clock className="h-5 w-5" />
          <span className="text-xs font-extrabold uppercase tracking-wider">
            Total Outstanding Credit
          </span>
        </div>
        <p className="mt-1 text-4xl font-extrabold tracking-tight">
          {formatRand(totalOutstanding)}
        </p>
        <p className="mt-1 text-sm font-semibold text-amber-100">
          {totalOwingCount === 0
            ? 'All customers are paid up!'
            : `${totalOwingCount} unpaid ${totalOwingCount === 1 ? 'entry' : 'entries'} across ${groups.length} ${groups.length === 1 ? 'customer' : 'customers'}`}
        </p>
      </section>

      {totalOwingCount > 0 && (
        <>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer..."
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setGrouped((g) => !g)}
              className="min-h-[48px] shrink-0 rounded-xl border border-slate-200 bg-white px-3 text-xs font-extrabold text-slate-700 hover:bg-slate-50 active:scale-95"
            >
              {grouped ? 'List View' : 'By Name'}
            </button>
          </div>

          {owingSales.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="font-bold text-slate-700">No matching customers</p>
            </div>
          ) : grouped ? (
            <div className="space-y-4">
              {groups.map((group) => (
                <section key={group.key} className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="flex items-center gap-1.5 text-base font-extrabold text-slate-900">
                      <User className="h-4 w-4 text-amber-600" />
                      <span>{group.label}</span>
                      <span className="text-xs font-semibold text-slate-500">
                        ({group.sales.length})
                      </span>
                    </h3>
                    <span className="text-base font-extrabold text-amber-700">
                      {formatRand(group.totalOwed)}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {group.sales.map((sale) => renderSaleCard(sale))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {owingSales.map((sale) => renderSaleCard(sale))}
            </div>
          )}
        </>
      )}

      {totalOwingCount === 0 && (
        <div className="rounded-2xl border border-green-200 bg-green-50 p-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-green-600" />
          <p className="mt-2 text-lg font-extrabold text-green-900">
            Zero On Hand Balance
          </p>
          <p className="mt-1 text-sm font-medium text-green-800">
            When someone takes chickens or eggs on credit, toggle OWING on the
            Sell tab and it will show up here.
          </p>
        </div>
      )}
    </div>
  );
}
