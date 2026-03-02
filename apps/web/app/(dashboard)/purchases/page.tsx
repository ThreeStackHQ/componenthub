"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

interface Purchase {
  id: string;
  amountCents: number;
  createdAt: string;
  componentId: string | null;
  componentTitle: string | null;
  componentSlug: string | null;
  componentDescription: string | null;
  componentPreviewImageUrl: string | null;
  componentFramework: string | null;
}

function formatFramework(fw: string | null): string {
  if (!fw) return "";
  const map: Record<string, string> = {
    react: "React",
    nextjs: "Next.js",
    vue: "Vue",
    svelte: "Svelte",
  };
  return map[fw] ?? fw;
}

function formatAmount(cents: number): string {
  if (cents === 0) return "Free";
  return `$${(cents / 100).toFixed(2)}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function PurchasesPage(): React.JSX.Element {
  const { data: session, status } = useSession();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPurchases = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/purchases");
      if (res.status === 401) {
        setError("You must be signed in to view purchases.");
        return;
      }
      if (!res.ok) throw new Error("Failed to fetch purchases");
      const json = (await res.json()) as { data: Purchase[] };
      setPurchases(json.data ?? []);
    } catch {
      setError("Failed to load purchases. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") {
      void fetchPurchases();
    } else if (status === "unauthenticated") {
      setLoading(false);
    }
  }, [status, fetchPurchases]);

  const totalSpent = purchases.reduce((sum, p) => sum + p.amountCents, 0);

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Purchases</h1>
          <p className="mt-1 text-gray-400">
            {loading
              ? "Loading your purchase history..."
              : `${purchases.length} purchase${purchases.length !== 1 ? "s" : ""} · ${formatAmount(totalSpent)} spent total`}
          </p>
        </div>
        <Link
          href="/marketplace"
          className="rounded-xl border border-violet-700/50 bg-violet-600/10 px-5 py-2.5 text-sm font-semibold text-violet-400 hover:bg-violet-600/20 transition-colors"
        >
          Browse Marketplace →
        </Link>
      </div>

      {/* Success / canceled banners from Stripe redirect */}
      {typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("success") === "1" && (
          <div className="mb-6 rounded-xl border border-emerald-700/50 bg-emerald-900/20 px-4 py-3 text-sm text-emerald-400">
            ✅ Payment successful! Your component is now available below.
          </div>
        )}

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="h-10 w-10 rounded-full border-2 border-violet-600 border-t-transparent animate-spin mb-4" />
          <p className="text-gray-400 text-sm">Loading your purchases...</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-900/50 bg-red-900/10 py-16 text-center">
          <span className="text-4xl mb-4">⚠️</span>
          <h3 className="text-lg font-semibold text-white mb-2">Something went wrong</h3>
          <p className="text-gray-400 text-sm mb-6">{error}</p>
          <button
            onClick={() => void fetchPurchases()}
            className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && purchases.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-700 py-24 text-center">
          <span className="text-5xl mb-4">🛒</span>
          <h3 className="text-lg font-semibold text-white mb-2">No purchases yet</h3>
          <p className="text-gray-400 text-sm mb-6">
            Browse the marketplace to find components you love.
          </p>
          <Link
            href="/marketplace"
            className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-700 transition-colors"
          >
            Browse the marketplace
          </Link>
        </div>
      )}

      {/* Purchases table */}
      {!loading && !error && purchases.length > 0 && (
        <div className="rounded-xl border border-gray-800 bg-gray-900 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Component
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                  Framework
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price Paid
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                  Date
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {purchases.map((purchase) => (
                <tr key={purchase.id} className="hover:bg-gray-800/40 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-sm text-white">
                      {purchase.componentTitle ?? "Deleted component"}
                    </div>
                    {purchase.componentDescription && (
                      <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                        {purchase.componentDescription}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400 hidden md:table-cell">
                    {formatFramework(purchase.componentFramework) || "—"}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-sm font-semibold ${
                        purchase.amountCents === 0 ? "text-emerald-400" : "text-white"
                      }`}
                    >
                      {formatAmount(purchase.amountCents)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400 hidden sm:table-cell">
                    {formatDate(purchase.createdAt)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {purchase.componentId ? (
                      <Link
                        href={`/marketplace/${purchase.componentSlug ?? purchase.componentId}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-violet-700/50 bg-violet-600/10 px-3 py-1.5 text-xs font-medium text-violet-400 hover:bg-violet-600/20 transition-colors"
                      >
                        ⬇ Download
                      </Link>
                    ) : (
                      <span className="text-xs text-gray-600">Unavailable</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Summary footer */}
          <div className="border-t border-gray-800 px-6 py-4 flex items-center justify-between">
            <span className="text-sm text-gray-500">
              {purchases.length} purchase{purchases.length !== 1 ? "s" : ""}
            </span>
            <span className="text-sm font-semibold text-white">
              Total: {formatAmount(totalSpent)}
            </span>
          </div>
        </div>
      )}

      {/* Upsell */}
      {!loading && !error && (
        <div className="mt-6 rounded-xl border border-dashed border-gray-700 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-white">Want unlimited access?</p>
            <p className="text-xs text-gray-500 mt-0.5">
              Upgrade to Pro and download all free components instantly.
            </p>
          </div>
          <Link
            href="/dashboard/billing"
            className="shrink-0 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 transition-colors shadow-lg shadow-violet-900/30"
          >
            View Plans →
          </Link>
        </div>
      )}
    </div>
  );
}
