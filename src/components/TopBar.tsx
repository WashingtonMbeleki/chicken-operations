import { ArrowLeftRight, Egg, Settings, WifiOff } from 'lucide-react';
import { MEMBER_BADGE_COLORS } from '../constants';
import type { FamilyMember } from '../types';

interface TopBarProps {
  user: FamilyMember;
  isDemoMode: boolean;
  isOffline: boolean;
  onSwitchUser: () => void;
  onOpenSettings: () => void;
}

export function TopBar({
  user,
  isDemoMode,
  isOffline,
  onSwitchUser,
  onOpenSettings,
}: TopBarProps) {
  const colors = MEMBER_BADGE_COLORS[user];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur safe-top">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-700 text-white shadow-sm">
            <Egg className="h-5 w-5 text-amber-300" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-extrabold leading-tight text-slate-900">
              Family Poultry
            </h1>
            <p className="truncate text-[11px] font-semibold text-slate-500">
              Sales &amp; Egg Tracker
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onSwitchUser}
            aria-label="Switch user"
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-bold ring-1 transition active:scale-95 ${colors.bg} ${colors.text} ${colors.ring}`}
          >
            <span>{user}</span>
            <ArrowLeftRight className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings and prices"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 active:scale-95"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {isDemoMode && (
        <div className="border-t border-amber-200 bg-amber-50 px-4 py-1.5 text-center text-xs font-semibold text-amber-900">
          DEMO_MODE: Data is saved only on this phone until Firebase keys are
          added.
        </div>
      )}

      {!isDemoMode && isOffline && (
        <div className="flex items-center justify-center gap-1.5 border-t border-slate-200 bg-slate-800 px-4 py-1.5 text-xs font-semibold text-white">
          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Offline — changes will sync when back online</span>
        </div>
      )}
    </header>
  );
}
