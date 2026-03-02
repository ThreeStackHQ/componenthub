"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Badge } from "@/components/ui/badge";

interface ApiComponent {
  id: string;
  title: string;
  slug: string;
  description: string;
  priceCents: number;
  isFree: boolean;
  framework: string;
  tags: string[];
  purchasesCount: number;
  downloadsCount: number;
  createdAt: string;
  categoryName: string | null;
}

interface SellerComponent {
  id: string;
  name: string;
  category: string;
  framework: string;
  price: string;
  sales: number;
  status: "Published" | "Draft" | "Under Review";
  createdAt: string;
}

function mapApiToSeller(comp: ApiComponent): SellerComponent {
  return {
    id: comp.id,
    name: comp.title,
    category: comp.categoryName ?? "Uncategorized",
    framework: formatFramework(comp.framework),
    price: comp.isFree || comp.priceCents === 0 ? "Free" : `$${Math.round(comp.priceCents / 100)}`,
    sales: comp.purchasesCount,
    status: "Published",
    createdAt: new Date(comp.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  };
}

function formatFramework(fw: string): string {
  const map: Record<string, string> = {
    react: "React",
    nextjs: "Next.js",
    vue: "Vue",
    svelte: "Svelte",
  };
  return map[fw] ?? fw;
}

const statusVariant = {
  Published: "success",
  Draft: "secondary",
  "Under Review": "default",
} as const;

type StatusType = "Published" | "Draft" | "Under Review";

export default function MyComponentsPage(): React.JSX.Element {
  const { data: session } = useSession();
  const [components, setComponents] = useState<SellerComponent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const fetchComponents = useCallback(async () => {
    if (!session?.user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ sellerId: session.user.id });
      const res = await fetch(`/api/components?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch components");
      const json = (await res.json()) as { data: ApiComponent[] };
      setComponents((json.data ?? []).map(mapApiToSeller));
    } catch {
      setError("Failed to load components. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    void fetchComponents();
  }, [fetchComponents]);

  const toggleStatus = (id: string): void => {
    setComponents((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const next: StatusType = c.status === "Published" ? "Draft" : "Published";
        return { ...c, status: next };
      })
    );
  };

  const deleteComponent = (id: string): void => {
    setComponents((prev) => prev.filter((c) => c.id !== id));
    setDeleteConfirm(null);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">My Components</h1>
          <p className="mt-1 text-gray-400">
            {loading
              ? "Loading your components..."
              : `Manage your component listings — ${components.length} total`}
          </p>
        </div>
        <Link
          href="/dashboard/upload"
          className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 transition-colors shadow-lg shadow-violet-900/30"
        >
          + Upload Component
        </Link>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="h-10 w-10 rounded-full border-2 border-violet-600 border-t-transparent animate-spin mb-4" />
          <p className="text-gray-400 text-sm">Loading your components...</p>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-900/50 bg-red-900/10 py-16 text-center">
          <span className="text-4xl mb-4">⚠️</span>
          <h3 className="text-lg font-semibold text-white mb-2">Failed to load components</h3>
          <p className="text-gray-400 text-sm mb-6">{error}</p>
          <button
            onClick={() => void fetchComponents()}
            className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Content */}
      {!loading && !error && (
        <>
          {/* Summary badges */}
          {components.length > 0 && (
            <div className="mb-6 flex gap-3 flex-wrap">
              {(["Published", "Draft", "Under Review"] as const).map((status) => {
                const count = components.filter((c) => c.status === status).length;
                return (
                  <div
                    key={status}
                    className="flex items-center gap-2 rounded-lg border border-gray-800 bg-gray-900 px-3 py-1.5"
                  >
                    <Badge variant={statusVariant[status]}>{status}</Badge>
                    <span className="text-sm text-gray-400">{count}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Table */}
          {components.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-700 py-24 text-center">
              <span className="text-5xl mb-4">🧩</span>
              <h3 className="text-lg font-semibold text-white mb-2">No components yet</h3>
              <p className="text-gray-400 text-sm mb-6">
                Upload your first component to start selling on ComponentHub.
              </p>
              <Link
                href="/dashboard/upload"
                className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-700 transition-colors"
              >
                Upload Your First Component
              </Link>
            </div>
          ) : (
            <div className="rounded-xl border border-gray-800 bg-gray-900 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-800">
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                      Category
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">
                      Framework
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                      Sales
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {components.map((comp) => (
                    <tr key={comp.id} className="hover:bg-gray-800/40 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-sm text-white">{comp.name}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{comp.createdAt}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400 hidden md:table-cell">
                        {comp.category}
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        <Badge variant="secondary">{comp.framework}</Badge>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-white">{comp.price}</td>
                      <td className="px-6 py-4 text-sm text-gray-400 hidden md:table-cell">
                        {comp.sales.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={statusVariant[comp.status]}>{comp.status}</Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 justify-end">
                          <button className="rounded-lg border border-gray-700 px-3 py-1.5 text-xs font-medium text-gray-300 hover:bg-gray-800 hover:text-white transition-colors">
                            Edit
                          </button>
                          {(comp.status === "Published" || comp.status === "Draft") && (
                            <button
                              onClick={() => toggleStatus(comp.id)}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                                comp.status === "Published"
                                  ? "border-amber-700/50 text-amber-400 hover:bg-amber-700/20"
                                  : "border-green-700/50 text-green-400 hover:bg-green-700/20"
                              }`}
                            >
                              {comp.status === "Published" ? "Unpublish" : "Publish"}
                            </button>
                          )}
                          {deleteConfirm === comp.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => deleteComponent(comp.id)}
                                className="rounded-lg bg-red-700/30 border border-red-700/50 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-700/50 transition-colors"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(null)}
                                className="rounded-lg border border-gray-700 px-3 py-1.5 text-xs font-medium text-gray-400 hover:bg-gray-800 transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirm(comp.id)}
                              className="rounded-lg border border-red-900/50 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-700/20 hover:text-red-400 transition-colors"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Upload nudge */}
          {components.length > 0 && (
            <div className="mt-6 rounded-xl border border-dashed border-gray-700 p-6 text-center">
              <p className="text-sm text-gray-500 mb-3">
                Have another component to sell? Upload it and reach 2,000+ developers.
              </p>
              <Link
                href="/dashboard/upload"
                className="inline-flex items-center gap-2 rounded-lg border border-violet-700/50 bg-violet-600/10 px-4 py-2 text-sm font-medium text-violet-400 hover:bg-violet-600/20 transition-colors"
              >
                + Upload Another Component
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
