"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { mergeDeviceSaved, storeSaved } from "@/app/(frontend)/saved/actions";
import { parseSavedIds, SAVED_STORAGE_KEY, toggleSaved } from "@/lib/saved";

type SavedContext = { ids: number[]; ready: boolean; toggle: (id: number) => void; signedIn: boolean };

const Ctx = createContext<SavedContext | null>(null);

const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
}
const readDevice = () => window.localStorage.getItem(SAVED_STORAGE_KEY);
function writeDevice(ids: number[]) {
  if (ids.length) window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(ids));
  else window.localStorage.removeItem(SAVED_STORAGE_KEY);
  listeners.forEach((fn) => fn());
}

/**
 * The saved-designs list for every heart on the page. Signed in (`account`
 * given), it is her account's list, and anything saved on this device as a
 * guest is merged in once. A guest's list lives in this browser only.
 */
export function SavedProvider({ account, children }: { account: number[] | null; children: React.ReactNode }) {
  const signedIn = account !== null;
  const deviceRaw = useSyncExternalStore(subscribe, readDevice, () => null);
  const [accountIds, setAccountIds] = useState<number[]>(account ?? []);
  const [synced, setSynced] = useState(account);
  // A new list from the server (after signing in, or a refresh) replaces ours.
  if (synced !== account) {
    setSynced(account);
    setAccountIds(account ?? []);
  }

  // Signed in with guest saves on this device: merge them into the account once.
  useEffect(() => {
    if (!signedIn) return;
    const device = parseSavedIds(window.localStorage.getItem(SAVED_STORAGE_KEY));
    if (!device.length) return;
    void mergeDeviceSaved(device).then((merged) => {
      if (!merged) return;
      writeDevice([]);
      setAccountIds(merged);
    });
  }, [signedIn]);

  const ids = useMemo(() => (signedIn ? accountIds : parseSavedIds(deviceRaw)), [signedIn, accountIds, deviceRaw]);

  const toggle = useCallback(
    (id: number) => {
      const next = toggleSaved(ids, id);
      if (signedIn) {
        setAccountIds(next);
        void storeSaved(next);
      } else {
        writeDevice(next);
      }
    },
    [ids, signedIn],
  );

  const value = useMemo(() => ({ ids, ready: signedIn || deviceRaw !== undefined, toggle, signedIn }), [ids, signedIn, deviceRaw, toggle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSaved(): SavedContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSaved must be used within <SavedProvider>");
  return ctx;
}
