import { useCallback, useState } from 'react';
import { FAMILY_MEMBERS, STORAGE_KEYS } from '../constants';
import type { FamilyMember } from '../types';

function readStoredUser(): FamilyMember | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.activeUser);
    if (raw && (FAMILY_MEMBERS as string[]).includes(raw)) {
      return raw as FamilyMember;
    }
  } catch {
    // Ignore storage errors (private mode, disabled storage).
  }
  return null;
}

export function useUser() {
  const [user, setUserState] = useState<FamilyMember | null>(readStoredUser);

  const selectUser = useCallback((member: FamilyMember) => {
    setUserState(member);
    try {
      window.localStorage.setItem(STORAGE_KEYS.activeUser, member);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const clearUser = useCallback(() => {
    setUserState(null);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.activeUser);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  return { user, selectUser, clearUser };
}
