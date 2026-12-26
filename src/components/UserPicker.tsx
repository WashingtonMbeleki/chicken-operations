import { Egg, Users } from 'lucide-react';
import { FAMILY_MEMBERS, MEMBER_BADGE_COLORS } from '../constants';
import type { FamilyMember } from '../types';

interface UserPickerProps {
  onSelect: (member: FamilyMember) => void;
  currentUser?: FamilyMember | null;
}

export function UserPicker({ onSelect, currentUser }: UserPickerProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-700 via-green-700 to-green-800 px-4 py-8 safe-top safe-bottom flex flex-col justify-center">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center text-white">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/30 backdrop-blur">
            <Egg className="h-9 w-9 text-amber-300" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Family Poultry
          </h1>
          <p className="mt-2 text-base font-medium text-green-100">
            Who is using the app?
          </p>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-xl">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-600">
            <Users className="h-4 w-4 text-green-700" aria-hidden="true" />
            <span>Tap your name to start recording</span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {FAMILY_MEMBERS.map((member) => {
              const colors = MEMBER_BADGE_COLORS[member];
              const isCurrent = currentUser === member;
              return (
                <button
                  key={member}
                  type="button"
                  onClick={() => onSelect(member)}
                  className={`flex min-h-[60px] w-full items-center justify-between rounded-2xl border-2 px-5 py-3 text-left transition active:scale-[0.98] ${
                    isCurrent
                      ? 'border-green-600 bg-green-50'
                      : 'border-slate-200 bg-slate-50 hover:border-green-500 hover:bg-green-50/60'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full text-lg font-extrabold ring-1 ${colors.bg} ${colors.text} ${colors.ring}`}
                    >
                      {member.charAt(0)}
                    </span>
                    <span className="text-xl font-bold text-slate-900">
                      {member}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-green-700">
                    {isCurrent ? 'Current' : 'Continue →'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-6 text-center text-xs font-medium text-green-100/90">
          Your name is saved on this phone. You can switch anytime from the top
          bar.
        </p>
      </div>
    </div>
  );
}
