import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Minus, Package, Plus, Send } from 'lucide-react';
import { EGG_TRAY_SIZE, PRODUCT_ORDER, PRODUCTS } from '../constants';
import { calculateEggPricing, formatRand } from '../lib/format';
import type {
  FamilyMember,
  NewSaleInput,
  PaymentStatus,
  PriceSettings,
  ProductKey,
  SaleItem,
} from '../types';

interface SellScreenProps {
  user: FamilyMember;
  prices: PriceSettings;
  onAddSale: (input: NewSaleInput) => Promise<void>;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

const EMPTY_QTY: Record<ProductKey, number> = {
  broiler: 0,
  chicken: 0,
  egg: 0,
};

export function SellScreen({
  user,
  prices,
  onAddSale,
  onSuccess,
  onError,
}: SellScreenProps) {
  const [quantities, setQuantities] = useState<Record<ProductKey, number>>({
    ...EMPTY_QTY,
  });
  const [status, setStatus] = useState<PaymentStatus>('PAID');
  const [customerName, setCustomerName] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const lineItems: SaleItem[] = useMemo(() => {
    return PRODUCT_ORDER.filter((key) => quantities[key] > 0).map((key) => {
      const qty = quantities[key];
      const unitPrice = prices[key];
      if (key === 'egg') {
        const eggPricing = calculateEggPricing(qty, unitPrice);
        const isOnlyTrays = eggPricing.trays > 0 && eggPricing.loose === 0;
        return {
          product: key,
          label: isOnlyTrays ? 'Tray of 30 Eggs' : PRODUCTS[key].label,
          quantity: qty,
          unitPrice: isOnlyTrays
            ? Number((eggPricing.trayPrice / EGG_TRAY_SIZE).toFixed(2))
            : unitPrice,
          subtotal: eggPricing.subtotal,
        };
      }
      return {
        product: key,
        label: PRODUCTS[key].label,
        quantity: qty,
        unitPrice,
        subtotal: qty * unitPrice,
      };
    });
  }, [quantities, prices]);

  const totalAmount = useMemo(
    () => lineItems.reduce((sum, item) => sum + item.subtotal, 0),
    [lineItems],
  );

  const totalUnits = useMemo(
    () => lineItems.reduce((sum, item) => sum + item.quantity, 0),
    [lineItems],
  );

  const setQty = (product: ProductKey, nextQty: number) => {
    const safe = Number.isFinite(nextQty)
      ? Math.max(0, Math.min(9999, Math.floor(nextQty)))
      : 0;
    setQuantities((prev) => ({ ...prev, [product]: safe }));
  };

  const adjustQty = (product: ProductKey, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [product]: Math.max(0, Math.min(9999, prev[product] + delta)),
    }));
  };

  const handleReset = () => {
    setQuantities({ ...EMPTY_QTY });
    setCustomerName('');
    setNote('');
    setStatus('PAID');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lineItems.length === 0 || totalAmount <= 0) {
      onError('Add at least one Broiler, Chicken, or Egg first.');
      return;
    }

    setSubmitting(true);
    try {
      await onAddSale({
        sellerName: user,
        items: lineItems,
        totalAmount,
        status,
        customerName,
        note,
      });
      const label = status === 'PAID' ? 'PAID' : 'OWING';
      onSuccess(`Saved ${formatRand(totalAmount)} (${label}) for ${user}`);
      handleReset();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not save sale.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Quick Sale</h2>
          <p className="text-xs font-semibold text-slate-500">
            Recording as <span className="text-green-700">{user}</span>
          </p>
        </div>
        {totalUnits > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[44px] rounded-xl px-3 text-sm font-bold text-slate-600 hover:bg-slate-200/70"
          >
            Clear
          </button>
        )}
      </div>

      {/* Product cards */}
      <div className="space-y-3">
        {PRODUCT_ORDER.map((key) => {
          const meta = PRODUCTS[key];
          const qty = quantities[key];
          const unitPrice = prices[key];
          const eggPricing =
            key === 'egg' ? calculateEggPricing(qty, unitPrice) : null;
          const subtotal = eggPricing ? eggPricing.subtotal : qty * unitPrice;
          const active = qty > 0;
          const effectiveTrayPrice =
            key === 'egg'
              ? calculateEggPricing(EGG_TRAY_SIZE, unitPrice).trayPrice
              : 0;

          return (
            <section
              key={key}
              className={`rounded-2xl border-2 bg-white p-4 shadow-card transition ${
                active ? 'border-green-600 bg-green-50/30' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {meta.pluralLabel}
                    </h3>
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-sm font-extrabold text-green-800">
                      {formatRand(unitPrice)} each
                    </span>
                  </div>
                  {active && (
                    <p className="mt-0.5 text-sm font-bold text-green-700">
                      Subtotal: {formatRand(subtotal)}
                      {eggPricing && eggPricing.trays > 0 && (
                        <span className="ml-1 text-xs font-semibold text-amber-800">
                          ({eggPricing.trays}{' '}
                          {eggPricing.trays === 1 ? 'tray' : 'trays'} @{' '}
                          {formatRand(eggPricing.trayPrice)}
                          {eggPricing.loose > 0
                            ? ` + ${eggPricing.loose} × ${formatRand(unitPrice)}`
                            : ''}
                          )
                        </span>
                      )}
                    </p>
                  )}
                </div>

                {/* Big stepper */}
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => adjustQty(key, -1)}
                    disabled={qty === 0}
                    aria-label={`Remove 1 ${meta.label}`}
                    className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-slate-300 bg-white text-slate-800 transition hover:bg-slate-100 active:scale-95 disabled:opacity-40"
                  >
                    <Minus className="h-5 w-5" strokeWidth={2.75} />
                  </button>

                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={9999}
                    aria-label={`${meta.pluralLabel} quantity`}
                    value={qty === 0 ? '' : qty}
                    placeholder="0"
                    onChange={(e) => {
                      const val = e.target.value;
                      setQty(key, val === '' ? 0 : Number(val));
                    }}
                    className="h-12 w-16 rounded-xl border-2 border-slate-300 bg-white text-center text-xl font-extrabold text-slate-900 focus:border-green-600 focus:outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => adjustQty(key, 1)}
                    aria-label={`Add 1 ${meta.label}`}
                    className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-700 text-white shadow-sm transition hover:bg-green-800 active:scale-95"
                  >
                    <Plus className="h-5 w-5" strokeWidth={2.75} />
                  </button>
                </div>
              </div>

              {/* Quick-add pills */}
              <div className="mt-3 grid grid-cols-4 gap-2">
                {meta.quickAdds.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => adjustQty(key, amt)}
                    className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-800 transition hover:border-green-500 hover:bg-green-50 active:scale-95"
                  >
                    +{amt}
                  </button>
                ))}
              </div>

              {key === 'egg' && (
                <button
                  type="button"
                  onClick={() => adjustQty('egg', EGG_TRAY_SIZE)}
                  className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border-2 border-amber-400 bg-amber-50 px-3 text-sm font-extrabold text-amber-900 transition hover:bg-amber-100 active:scale-[0.98]"
                >
                  <Package className="h-4 w-4 text-amber-700" />
                  <span>
                    Tray of {EGG_TRAY_SIZE} Eggs ({formatRand(effectiveTrayPrice)})
                  </span>
                </button>
              )}
            </section>
          );
        })}
      </div>

      {/* Payment status toggle */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
        <p className="mb-2.5 text-sm font-extrabold text-slate-800">
          Payment Status
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setStatus('PAID')}
            aria-pressed={status === 'PAID'}
            className={`flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 px-3 text-base font-extrabold transition active:scale-[0.98] ${
              status === 'PAID'
                ? 'border-green-700 bg-green-700 text-white shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-green-400'
            }`}
          >
            <CheckCircle2 className="h-5 w-5" />
            <span>PAID</span>
          </button>

          <button
            type="button"
            onClick={() => setStatus('OWING')}
            aria-pressed={status === 'OWING'}
            className={`flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 px-3 text-base font-extrabold transition active:scale-[0.98] ${
              status === 'OWING'
                ? 'border-amber-600 bg-amber-500 text-white shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400'
            }`}
          >
            <Clock className="h-5 w-5" />
            <span>OWING</span>
          </button>
        </div>

        {/* Customer & Note */}
        <div className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="customer-name"
              className="mb-1 flex items-center justify-between text-xs font-bold text-slate-600"
            >
              <span>Customer Name</span>
              <span className={status === 'OWING' ? 'text-amber-700' : 'text-slate-400'}>
                {status === 'OWING' ? 'Recommended for On Hand' : 'Optional'}
              </span>
            </label>
            <input
              id="customer-name"
              type="text"
              maxLength={100}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Aunt Thandi, Sipho"
              className={`h-12 w-full rounded-xl border-2 px-3.5 text-base font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                status === 'OWING' && !customerName.trim()
                  ? 'border-amber-400 bg-amber-50/40 focus:border-amber-600'
                  : 'border-slate-200 bg-slate-50 focus:border-green-600 focus:bg-white'
              }`}
            />
          </div>

          <div>
            <label
              htmlFor="sale-note"
              className="mb-1 flex items-center justify-between text-xs font-bold text-slate-600"
            >
              <span>Note</span>
              <span className="text-slate-400">Optional</span>
            </label>
            <input
              id="sale-note"
              type="text"
              maxLength={300}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder='e.g. "Will pay Friday" or "Paid cash to Mom"'
              className="h-12 w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3.5 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-green-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Total & Submit */}
      <section className="rounded-2xl border-2 border-slate-900 bg-slate-900 p-4 text-white shadow-lg">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Total Amount
            </p>
            <p className="text-4xl font-extrabold tracking-tight">
              {formatRand(totalAmount)}
            </p>
          </div>
          <div className="text-right">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold ${
                status === 'PAID'
                  ? 'bg-green-500/20 text-green-300'
                  : 'bg-amber-500/25 text-amber-300'
              }`}
            >
              {status === 'PAID' ? 'PAID NOW' : 'ON HAND / OWING'}
            </span>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || totalAmount <= 0}
          className={`flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-lg font-extrabold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${
            status === 'PAID'
              ? 'bg-green-500 text-slate-950 hover:bg-green-400'
              : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
          }`}
        >
          <Send className="h-5 w-5" />
          <span>
            {submitting
              ? 'Saving...'
              : totalAmount > 0
                ? `Record Sale · ${formatRand(totalAmount)}`
                : 'Select Items to Record'}
          </span>
        </button>
      </section>
    </form>
  );
}
