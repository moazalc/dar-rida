"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** While Stripe's confirmation is still on its way, look again every few seconds (for about a minute). */
export function RefreshWhilePending({ every = 3000, times = 20 }: { every?: number; times?: number }) {
  const router = useRouter();
  useEffect(() => {
    let n = 0;
    const timer = setInterval(() => {
      n += 1;
      if (n > times) return clearInterval(timer);
      router.refresh();
    }, every);
    return () => clearInterval(timer);
  }, [router, every, times]);
  return null;
}
