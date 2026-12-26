import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { AnalyticsScreen } from './components/AnalyticsScreen';
import { BottomNav } from './components/BottomNav';
import { ExpensesScreen } from './components/ExpensesScreen';
import { LiveFeedScreen } from './components/LiveFeedScreen';
import { OwingScreen } from './components/OwingScreen';
import { SellScreen } from './components/SellScreen';
import { SettingsModal } from './components/SettingsModal';
import { Toast, type ToastMessage } from './components/Toast';
import { TopBar } from './components/TopBar';
import { UserPicker } from './components/UserPicker';
import { useBusinessData } from './hooks/useBusinessData';
import { useUser } from './hooks/useUser';
import type { PriceSettings, TabId } from './types';

export default function App() {
  const { user, selectUser } = useUser();
  const [showUserPicker, setShowUserPicker] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('sell');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const data = useBusinessData();

  const showToast = useCallback(
    (text: string, tone: 'success' | 'error' = 'success') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), text, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 2800);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const owingCount = useMemo(
    () => data.sales.filter((s) => s.status === 'OWING').length,
    [data.sales],
  );

  if (!user || showUserPicker) {
    return (
      <UserPicker
        currentUser={user}
        onSelect={(member) => {
          selectUser(member);
          setShowUserPicker(false);
        }}
      />
    );
  }

  const handleMarkPaid = async (saleId: string) => {
    try {
      await data.markSalePaid(saleId, user);
      showToast(`Marked as PAID by ${user}`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to update payment status.',
        'error',
      );
    }
  };

  const handleMarkOwing = async (saleId: string) => {
    try {
      await data.markSaleOwing(saleId);
      showToast('Moved back to OWING');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to update payment status.',
        'error',
      );
    }
  };

  const handleDeleteSale = async (saleId: string) => {
    try {
      await data.deleteSale(saleId);
      showToast('Sale deleted');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to delete sale.',
        'error',
      );
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    try {
      await data.deleteExpense(expenseId);
      showToast('Expense deleted');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to delete expense.',
        'error',
      );
    }
  };

  const handleSavePrices = async (next: PriceSettings) => {
    await data.updatePrices(next);
    showToast('Prices updated for new sales');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar
        user={user}
        isDemoMode={data.isDemoMode}
        isOffline={data.isOffline}
        onSwitchUser={() => setShowUserPicker(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <Toast toast={toast} />

      <main className="mx-auto w-full max-w-2xl px-3 pb-28 pt-4 sm:px-4">
        {data.error && (
          <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{data.error}</span>
          </div>
        )}

        {data.loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <Loader2 className="h-8 w-8 animate-spin text-green-700" />
            <p className="mt-3 text-sm font-bold">Loading family records...</p>
          </div>
        ) : activeTab === 'sell' ? (
          <SellScreen
            user={user}
            prices={data.prices}
            onAddSale={data.addSale}
            onSuccess={(msg) => showToast(msg, 'success')}
            onError={(msg) => showToast(msg, 'error')}
          />
        ) : activeTab === 'live' ? (
          <LiveFeedScreen
            user={user}
            sales={data.sales}
            expenses={data.expenses}
            onMarkPaid={handleMarkPaid}
            onMarkOwing={handleMarkOwing}
            onDeleteSale={handleDeleteSale}
            onDeleteExpense={handleDeleteExpense}
          />
        ) : activeTab === 'owing' ? (
          <OwingScreen
            user={user}
            sales={data.sales}
            onMarkPaid={handleMarkPaid}
          />
        ) : activeTab === 'expenses' ? (
          <ExpensesScreen
            user={user}
            expenses={data.expenses}
            onAddExpense={data.addExpense}
            onDeleteExpense={handleDeleteExpense}
            onSuccess={(msg) => showToast(msg, 'success')}
            onError={(msg) => showToast(msg, 'error')}
          />
        ) : (
          <AnalyticsScreen sales={data.sales} expenses={data.expenses} />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelect={setActiveTab}
        owingCount={owingCount}
      />

      <SettingsModal
        open={settingsOpen}
        prices={data.prices}
        isDemoMode={data.isDemoMode}
        onClose={() => setSettingsOpen(false)}
        onSavePrices={handleSavePrices}
        onImportHistoricalSales={async () => {
          const result = await data.importHistoricalSales();
          showToast(
            result.added === 0
              ? `All ${result.skipped} historical sales already imported`
              : `Imported ${result.added} historical sales`,
          );
          return result;
        }}
        onClearDemoData={() => {
          data.clearDemoData();
          showToast('Local data cleared');
        }}
      />
    </div>
  );
}
