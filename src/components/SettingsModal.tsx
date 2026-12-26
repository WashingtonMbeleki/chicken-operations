import { useEffect, useState } from 'react';
import { Database, RotateCcw, Save, Trash2, X } from 'lucide-react';
import { DEFAULT_PRICES, PRODUCT_ORDER, PRODUCTS } from '../constants';
import { HISTORICAL_SALES } from '../lib/historicalSeed';
import type { PriceSettings, ProductKey } from '../types';

interface SettingsModalProps {
  open: boolean;
  prices: PriceSettings;
  isDemoMode: boolean;
  onClose: () => void;
  onSavePrices: (next: PriceSettings) => Promise<void>;
  onImportHistoricalSales: () => Promise<{ added: number; skipped: number }>;
  onClearDemoData: () => void;
}

export function SettingsModal({
  open,
  prices,
  isDemoMode,
  onClose,
  onSavePrices,
  onImportHistoricalSales,
  onClearDemoData,
}: SettingsModalProps) {
  const [draft, setDraft] = useState<Record<ProductKey, string>>({
    broiler: String(prices.broiler),
    chicken: String(prices.chicken),
    egg: String(prices.egg),
  });
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDraft({
        broiler: String(prices.broiler),
        chicken: String(prices.chicken),
        egg: String(prices.egg),
      });
      setValidationError(null);
      setImportMessage(null);
    }
  }, [open, prices]);

  if (!open) return null;

  const handleSave = async () => {
    const parsed: PriceSettings = {
      broiler: Number(draft.broiler),
      chicken: Number(draft.chicken),
      egg: Number(draft.egg),
    };

    if (
      !Number.isFinite(parsed.broiler) ||
      parsed.broiler <= 0 ||
      !Number.isFinite(parsed.chicken) ||
      parsed.chicken <= 0 ||
      !Number.isFinite(parsed.egg) ||
      parsed.egg <= 0
    ) {
      setValidationError('Please enter a positive price (greater than R0) for every item.');
      return;
    }

    setSaving(true);
    setValidationError(null);
    try {
      await onSavePrices(parsed);
      onClose();
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : 'Failed to save prices.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreDefaults = () => {
    setDraft({
      broiler: String(DEFAULT_PRICES.broiler),
      chicken: String(DEFAULT_PRICES.chicken),
      egg: String(DEFAULT_PRICES.egg),
    });
    setValidationError(null);
  };

  const handleImportHistorical = async () => {
    setImporting(true);
    setValidationError(null);
    setImportMessage(null);
    try {
      const { added, skipped } = await onImportHistoricalSales();
      if (added === 0) {
        setImportMessage(
          `All ${skipped} historical sales are already imported (0 duplicates added).`,
        );
      } else if (skipped > 0) {
        setImportMessage(
          `Imported ${added} historical sales (${skipped} already present, skipped).`,
        );
      } else {
        setImportMessage(`Imported all ${added} historical sales (Oct–Dec 2026).`);
      }
    } catch (err) {
      setValidationError(
        err instanceof Error
          ? err.message
          : 'Failed to import historical sales.',
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 id="settings-title" className="text-xl font-extrabold text-slate-900">
              Unit Prices (ZAR)
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Only affects new sales. Past sales keep their recorded price.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3">
          {PRODUCT_ORDER.map((key) => {
            const meta = PRODUCTS[key];
            return (
              <label
                key={key}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
              >
                <div>
                  <div className="text-base font-bold text-slate-900">
                    {meta.label}
                  </div>
                  <div className="text-xs font-medium text-slate-500">
                    Default: R{meta.defaultPrice} / {meta.unit}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-extrabold text-slate-500">R</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0.5"
                    step="0.5"
                    value={draft[key]}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    className="h-12 w-24 rounded-xl border-2 border-slate-300 bg-white px-3 text-right text-lg font-extrabold text-slate-900 focus:border-green-600 focus:outline-none"
                  />
                </div>
              </label>
            );
          })}
        </div>

        {validationError && (
          <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
            {validationError}
          </p>
        )}

        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-green-700 px-4 text-base font-extrabold text-white shadow-sm transition hover:bg-green-800 active:scale-[0.98] disabled:opacity-60"
          >
            <Save className="h-5 w-5" />
            <span>{saving ? 'Saving...' : 'Save Prices'}</span>
          </button>

          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset to R130 / R90 / R2</span>
          </button>
        </div>

        <div className="mt-5 border-t border-slate-200 pt-4">
          <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">
            Historical Sales Import
          </p>
          <p className="mb-2.5 text-xs font-medium text-slate-500">
            Loads {HISTORICAL_SALES.length} past sales from Eddie&apos;s ledger
            (Oct–Dec 2026: 44 PAID / R3 914, 7 OWING / R890). Safe to tap more
            than once—duplicates are skipped.
          </p>
          <button
            type="button"
            disabled={importing}
            onClick={() => void handleImportHistorical()}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border-2 border-emerald-600 bg-emerald-50 px-3 text-sm font-extrabold text-emerald-800 transition hover:bg-emerald-100 active:scale-[0.98] disabled:opacity-60"
          >
            <Database className="h-4 w-4" />
            <span>
              {importing ? 'Importing...' : 'Import Historical Data'}
            </span>
          </button>
          {importMessage && (
            <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              {importMessage}
            </p>
          )}
        </div>

        {isDemoMode && (
          <div className="mt-5 border-t border-slate-200 pt-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              Local Storage Controls
            </p>
            <button
              type="button"
              onClick={() => {
                onClearDemoData();
                onClose();
              }}
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-red-100 px-3 text-xs font-bold text-red-800 hover:bg-red-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear All Local Data</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
