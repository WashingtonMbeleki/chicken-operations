import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MEMBER_BADGE_COLORS } from '../constants';
import { computeMonthlySummary } from '../lib/analytics';
import {
  formatMonthLabel,
  formatRand,
  getMonthKey,
  shiftMonthKey,
} from '../lib/format';
import type { Expense, Sale } from '../types';

type ChartMode = 'cash' | 'birds' | 'eggs';

interface AnalyticsScreenProps {
  sales: Sale[];
  expenses: Expense[];
}

export function AnalyticsScreen({ sales, expenses }: AnalyticsScreenProps) {
  const currentMonth = getMonthKey();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [chartMode, setChartMode] = useState<ChartMode>('cash');
  const [showAllDays, setShowAllDays] = useState(false);

  const summary = useMemo(
    () => computeMonthlySummary(sales, expenses, selectedMonth),
    [sales, expenses, selectedMonth],
  );

  const activeDays = useMemo(
    () =>
      summary.dailyBreakdown.filter(
        (d) => d.saleCount > 0 || d.expenses > 0,
      ),
    [summary.dailyBreakdown],
  );

  const chartData = showAllDays ? summary.dailyBreakdown : activeDays;
  const isProfitPositive = summary.netProfit >= 0;

  return (
    <div className="space-y-4">
      {/* Month selector */}
      <section className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-card">
        <button
          type="button"
          onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
          aria-label="Previous month"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800 hover:bg-slate-200 active:scale-95"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="flex flex-1 flex-col items-center">
          <span className="text-base font-extrabold text-slate-900">
            {formatMonthLabel(selectedMonth)}
          </span>
          <input
            type="month"
            aria-label="Select month"
            value={selectedMonth}
            onChange={(e) => {
              if (e.target.value) setSelectedMonth(e.target.value);
            }}
            className="mt-0.5 cursor-pointer bg-transparent text-center text-xs font-semibold text-slate-500 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
          aria-label="Next month"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800 hover:bg-slate-200 active:scale-95"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </section>

      {/* Net Profit Hero Card */}
      <section
        className={`rounded-3xl p-5 text-white shadow-lg ${
          isProfitPositive
            ? 'bg-gradient-to-br from-green-700 to-emerald-800'
            : 'bg-gradient-to-br from-red-600 to-rose-700'
        }`}
      >
        <div className="flex items-center gap-2 text-white/85">
          {isProfitPositive ? (
            <TrendingUp className="h-5 w-5" />
          ) : (
            <TrendingDown className="h-5 w-5" />
          )}
          <span className="text-xs font-extrabold uppercase tracking-wider">
            Net Profit (Paid − Expenses)
          </span>
        </div>
        <p className="mt-1 text-4xl font-extrabold tracking-tight">
          {formatRand(summary.netProfit)}
        </p>
        <p className="mt-1.5 text-sm font-semibold text-white/90">
          Potential if all Owing collected:{' '}
          <span className="font-extrabold underline decoration-white/40 underline-offset-2">
            {formatRand(summary.potentialProfit)}
          </span>
        </p>
      </section>

      {/* KPI Grid */}
      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-green-200 bg-white p-3.5 shadow-card">
          <p className="text-xs font-bold text-slate-500">Revenue (Paid)</p>
          <p className="mt-1 text-2xl font-extrabold text-green-700">
            {formatRand(summary.paidRevenue)}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
            {summary.totalSalesCount - summary.totalOwingCount} paid sales
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-white p-3.5 shadow-card">
          <p className="text-xs font-bold text-slate-500">Pending Credit</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-600">
            {formatRand(summary.owingRevenue)}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
            {summary.totalOwingCount} owing
          </p>
        </div>

        <div className="col-span-2 flex items-center justify-between rounded-2xl border border-red-200 bg-white px-4 py-3.5 shadow-card">
          <div>
            <p className="text-xs font-bold text-slate-500">Total Expenses</p>
            <p className="text-[11px] font-semibold text-slate-500">
              {summary.totalExpensesCount}{' '}
              {summary.totalExpensesCount === 1 ? 'entry' : 'entries'} logged
            </p>
          </div>
          <p className="text-2xl font-extrabold text-red-700">
            {formatRand(summary.totalExpenses)}
          </p>
        </div>
      </section>

      {/* Units Sold This Month */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
        <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-slate-600">
          Units Sold This Month
        </h3>
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl bg-emerald-50 p-3">
            <p className="text-2xl font-extrabold text-emerald-800">
              {summary.totalBroilers}
            </p>
            <p className="text-xs font-bold text-emerald-700">Broilers</p>
          </div>
          <div className="rounded-xl bg-blue-50 p-3">
            <p className="text-2xl font-extrabold text-blue-800">
              {summary.totalChickens}
            </p>
            <p className="text-xs font-bold text-blue-700">Chickens</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-3">
            <p className="text-2xl font-extrabold text-amber-800">
              {summary.totalEggs}
            </p>
            <p className="text-xs font-bold text-amber-700">Eggs</p>
          </div>
        </div>
      </section>

      {/* Daily Breakdown Chart */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-600">
            Daily Chart
          </h3>
          <button
            type="button"
            onClick={() => setShowAllDays((v) => !v)}
            className="min-h-[36px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-700"
          >
            {showAllDays ? 'Active days' : 'Full month'}
          </button>
        </div>

        <div className="mb-4 grid grid-cols-3 gap-2">
          {(
            [
              { id: 'cash', label: 'Cash (R)' },
              { id: 'birds', label: 'Birds' },
              { id: 'eggs', label: 'Eggs' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setChartMode(tab.id)}
              className={`min-h-[44px] rounded-xl text-sm font-bold transition ${
                chartMode === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {chartData.length === 0 ? (
          <div className="py-10 text-center text-sm font-semibold text-slate-500">
            No sales or expenses recorded for {formatMonthLabel(selectedMonth)}.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartMode === 'cash' ? (
                <BarChart
                  data={chartData}
                  margin={{ top: 6, right: 6, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="dayLabel"
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip
                    formatter={(value: number) => formatRand(Number(value))}
                    labelFormatter={(label) => `Day ${label}`}
                    contentStyle={{
                      borderRadius: 12,
                      borderColor: '#cbd5e1',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
                  <Bar dataKey="paidRevenue" name="Paid" fill="#15803d" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="owingRevenue" name="Owing" fill="#d97706" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses" fill="#dc2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : chartMode === 'birds' ? (
                <BarChart
                  data={chartData}
                  margin={{ top: 6, right: 6, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="dayLabel"
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <Tooltip
                    labelFormatter={(label) => `Day ${label}`}
                    contentStyle={{
                      borderRadius: 12,
                      borderColor: '#cbd5e1',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
                  <Bar dataKey="broilers" name="Broilers" fill="#047857" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="chickens" name="Chickens" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : (
                <BarChart
                  data={chartData}
                  margin={{ top: 6, right: 6, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="dayLabel"
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <Tooltip
                    labelFormatter={(label) => `Day ${label}`}
                    contentStyle={{
                      borderRadius: 12,
                      borderColor: '#cbd5e1',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
                  <Bar dataKey="eggs" name="Eggs" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Daily Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
        <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-slate-600">
          Daily Breakdown Table
        </h3>
        {activeDays.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-500">
            No daily activity yet this month.
          </p>
        ) : (
          <div className="overflow-x-auto -mx-1 px-1">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-500">
                  <th className="py-2 pr-2">Day</th>
                  <th className="px-2 py-2 text-right">Broil</th>
                  <th className="px-2 py-2 text-right">Chick</th>
                  <th className="px-2 py-2 text-right">Eggs</th>
                  <th className="px-2 py-2 text-right text-green-700">Paid</th>
                  <th className="px-2 py-2 text-right text-amber-700">Owing</th>
                  <th className="py-2 pl-2 text-right text-red-700">Exp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold">
                {[...activeDays].reverse().map((day) => (
                  <tr key={day.dateKey} className="text-slate-800">
                    <td className="py-2.5 pr-2 font-bold">{day.shortDate}</td>
                    <td className="px-2 py-2.5 text-right">{day.broilers}</td>
                    <td className="px-2 py-2.5 text-right">{day.chickens}</td>
                    <td className="px-2 py-2.5 text-right">{day.eggs}</td>
                    <td className="px-2 py-2.5 text-right font-bold text-green-700">
                      {formatRand(day.paidRevenue)}
                    </td>
                    <td className="px-2 py-2.5 text-right font-bold text-amber-700">
                      {day.owingRevenue > 0 ? formatRand(day.owingRevenue) : '—'}
                    </td>
                    <td className="py-2.5 pl-2 text-right font-bold text-red-700">
                      {day.expenses > 0 ? formatRand(day.expenses) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Family Member Breakdown */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
        <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-slate-600">
          Family Breakdown
        </h3>
        <div className="space-y-2.5">
          {summary.memberBreakdown.map((m) => {
            const colors = MEMBER_BADGE_COLORS[m.member];
            return (
              <div
                key={m.member}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-extrabold ring-1 ${colors.bg} ${colors.text} ${colors.ring}`}
                    >
                      {m.member.charAt(0)}
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-slate-900">
                        {m.member}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500">
                        {m.saleCount} {m.saleCount === 1 ? 'sale' : 'sales'} •{' '}
                        {m.broilers}B / {m.chickens}C / {m.eggs}E
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-green-700">
                      {formatRand(m.paidAmount)} paid
                    </p>
                    {m.owingAmount > 0 && (
                      <p className="text-[11px] font-bold text-amber-700">
                        {formatRand(m.owingAmount)} owing
                      </p>
                    )}
                    {m.expensesLogged > 0 && (
                      <p className="text-[11px] font-bold text-red-700">
                        -{formatRand(m.expensesLogged)} exp
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
