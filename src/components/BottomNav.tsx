import {
  Activity,
  BarChart3,
  Clock,
  ReceiptText,
  ShoppingBag,
} from 'lucide-react';
import type { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
  owingCount: number;
}

const NAV_ITEMS: {
  id: TabId;
  label: string;
  Icon: typeof ShoppingBag;
}[] = [
  { id: 'sell', label: 'Sell', Icon: ShoppingBag },
  { id: 'live', label: 'Live', Icon: Activity },
  { id: 'owing', label: 'Owing', Icon: Clock },
  { id: 'expenses', label: 'Expenses', Icon: ReceiptText },
  { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
];

export function BottomNav({ activeTab, onSelect, owingCount }: BottomNavProps) {
  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 shadow-nav backdrop-blur safe-bottom"
    >
      <div className="mx-auto grid max-w-2xl grid-cols-5">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-bold transition active:scale-95 ${
                isActive
                  ? 'text-green-700'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-1 w-10 rounded-b-full bg-green-700"
                />
              )}
              <span className="relative">
                <Icon
                  className="h-5 w-5"
                  strokeWidth={isActive ? 2.6 : 2}
                  aria-hidden="true"
                />
                {id === 'owing' && owingCount > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-extrabold text-white">
                    {owingCount > 99 ? '99+' : owingCount}
                  </span>
                )}
              </span>
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
