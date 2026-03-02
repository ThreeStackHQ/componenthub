"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ApiComponent {
  id: string;
  title: string;
  slug: string;
  description: string;
  previewImageUrl: string | null;
  priceCents: number;
  isFree: boolean;
  framework: string;
  tags: string[];
  downloadsCount: number;
  purchasesCount: number;
  createdAt: string;
  sellerName: string | null;
  sellerEmail: string | null;
  categoryName: string | null;
  categorySlug: string | null;
}

const GRADIENTS = [
  "from-violet-600/40 to-blue-600/30",
  "from-emerald-600/40 to-teal-600/30",
  "from-orange-600/40 to-red-600/30",
  "from-cyan-600/40 to-blue-600/30",
  "from-pink-600/40 to-purple-600/30",
  "from-yellow-600/40 to-orange-600/30",
  "from-indigo-600/40 to-violet-600/30",
  "from-rose-600/40 to-pink-600/30",
  "from-teal-600/40 to-green-600/30",
  "from-amber-600/40 to-yellow-600/30",
  "from-blue-600/40 to-indigo-600/30",
  "from-purple-600/40 to-pink-600/30",
];

const FRAMEWORK_TO_API: Record<string, string> = {
  "React": "react",
  "Next.js": "nextjs",
  "Vue": "vue",
  "Svelte": "svelte",
};

const CATEGORY_TO_SLUG: Record<string, string> = {
  "Dashboard": "dashboard",
  "Forms": "forms",
  "Charts": "charts",
  "Navigation": "navigation",
  "Marketing": "marketing",
  "E-commerce": "e-commerce",
};

const CATEGORIES = ["All", "Dashboard", "Forms", "Charts", "Navigation", "Marketing", "E-commerce"];
const FRAMEWORKS = ["All", "React", "Next.js", "Vue", "Svelte"];
const PRICE_FILTERS = ["All", "Free", "Paid"];
const SORT_OPTIONS = ["Popular", "Newest", "Price: Low", "Price: High"];

function getInitials(name: string | null | undefined): string {
  if (!name) return "??";
  return name
    .split(" ")
    .map((n) => n[0] ?? "")
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatPrice(priceCents: number, isFree: boolean): string {
  if (isFree || priceCents === 0) return "Free";
  return `$${Math.round(priceCents / 100)}`;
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

export default function MarketplacePage(): React.JSX.Element {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedFramework, setSelectedFramework] = useState("All");
  const [priceFilter, setPriceFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Popular");
  const [currentPage, setCurrentPage] = useState(1);

  const [components, setComponents] = useState<ApiComponent[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchComponents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (selectedFramework !== "All") {
        params.set("framework", FRAMEWORK_TO_API[selectedFramework] ?? selectedFramework.toLowerCase());
      }
      if (selectedCategory !== "All") {
        params.set("category", CATEGORY_TO_SLUG[selectedCategory] ?? selectedCategory.toLowerCase());
      }
      if (priceFilter === "Free") params.set("free", "true");
      params.set("page", String(currentPage));

      const res = await fetch(`/api/components?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch components");
      const json = (await res.json()) as {
        data: ApiComponent[];
        pagination: { totalPages: number; total: number };
      };
      setComponents(json.data ?? []);
      setTotalPages(json.pagination?.totalPages ?? 1);
      setTotalCount(json.pagination?.total ?? 0);
    } catch {
      setError("Failed to load components. Please try again.");
      setComponents([]);
    } finally {
      setLoading(false);
    }
  }, [search, selectedFramework, selectedCategory, priceFilter, currentPage]);

  useEffect(() => {
    void fetchComponents();
  }, [fetchComponents]);

  const sorted = [...components].sort((a, b) => {
    if (sortBy === "Price: Low") return a.priceCents - b.priceCents;
    if (sortBy === "Price: High") return b.priceCents - a.priceCents;
    if (sortBy === "Popular") return b.purchasesCount - a.purchasesCount;
    // Newest — API default
    return 0;
  });

  const resetFilters = (): void => {
    setSearch("");
    setSelectedCategory("All");
    setSelectedFramework("All");
    setPriceFilter("All");
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/50">
        <div className="mx-auto max-w-7xl px-6 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <Link href="/" className="text-lg font-bold text-white">
                Component<span className="text-violet-500">Hub</span>
              </Link>
              <span className="text-gray-600 mx-2">/</span>
              <span className="text-gray-400 text-sm">Marketplace</span>
            </div>
            <Link
              href="/dashboard"
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold hover:bg-violet-700 transition-colors"
            >
              Dashboard →
            </Link>
          </div>

          <h1 className="text-3xl font-bold mb-6">Browse Components</h1>

          {/* Search + sort bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">🔍</span>
              <Input
                placeholder="Search components..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9"
              />
            </div>
            <select
              value={selectedFramework}
              onChange={(e) => {
                setSelectedFramework(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {FRAMEWORKS.map((fw) => (
                <option key={fw} value={fw}>
                  {fw === "All" ? "All Frameworks" : fw}
                </option>
              ))}
            </select>
            <select
              value={priceFilter}
              onChange={(e) => {
                setPriceFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {PRICE_FILTERS.map((pf) => (
                <option key={pf} value={pf}>
                  {pf === "All" ? "All Prices" : pf}
                </option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {SORT_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  Sort: {s}
                </option>
              ))}
            </select>
          </div>

          {/* Category tabs */}
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setCurrentPage(1);
                }}
                className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  selectedCategory === cat
                    ? "bg-violet-600 text-white"
                    : "border border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex gap-8">
          {/* Sidebar */}
          <aside className="hidden lg:block w-56 shrink-0">
            {/* Category checklist */}
            <div className="mb-8">
              <h3 className="mb-3 text-sm font-semibold text-gray-300 uppercase tracking-wider">
                Category
              </h3>
              <div className="space-y-2">
                {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                  <label key={cat} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={selectedCategory === cat}
                      onChange={() => {
                        setSelectedCategory(selectedCategory === cat ? "All" : cat);
                        setCurrentPage(1);
                      }}
                      className="rounded border-gray-600 bg-gray-800 accent-violet-600"
                    />
                    <span className="text-sm text-gray-400 group-hover:text-white transition-colors">
                      {cat}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Framework checklist */}
            <div className="mb-8">
              <h3 className="mb-3 text-sm font-semibold text-gray-300 uppercase tracking-wider">
                Framework
              </h3>
              <div className="space-y-2">
                {FRAMEWORKS.filter((f) => f !== "All").map((fw) => (
                  <label key={fw} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={selectedFramework === fw}
                      onChange={() => {
                        setSelectedFramework(selectedFramework === fw ? "All" : fw);
                        setCurrentPage(1);
                      }}
                      className="rounded border-gray-600 bg-gray-800 accent-violet-600"
                    />
                    <span className="text-sm text-gray-400 group-hover:text-white transition-colors">
                      {fw}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price filter */}
            <div className="mb-8">
              <h3 className="mb-3 text-sm font-semibold text-gray-300 uppercase tracking-wider">
                Price
              </h3>
              <div className="space-y-2">
                {["All", "Free", "Paid"].map((p) => (
                  <label key={p} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      name="price"
                      checked={priceFilter === p}
                      onChange={() => {
                        setPriceFilter(p);
                        setCurrentPage(1);
                      }}
                      className="accent-violet-600"
                    />
                    <span className="text-sm text-gray-400 group-hover:text-white transition-colors">
                      {p}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Main grid */}
          <div className="flex-1">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-gray-400">
                {loading ? "Loading..." : `${totalCount} component${totalCount !== 1 ? "s" : ""} found`}
              </p>
            </div>

            {/* Loading state */}
            {loading && (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="h-10 w-10 rounded-full border-2 border-violet-600 border-t-transparent animate-spin mb-4" />
                <p className="text-gray-400 text-sm">Loading components...</p>
              </div>
            )}

            {/* Error state */}
            {!loading && error && (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <span className="text-5xl mb-4">⚠️</span>
                <h3 className="text-lg font-semibold text-white mb-2">Something went wrong</h3>
                <p className="text-gray-400 text-sm mb-6">{error}</p>
                <Button variant="outline" onClick={() => void fetchComponents()}>
                  Try again
                </Button>
              </div>
            )}

            {/* Empty state */}
            {!loading && !error && sorted.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <span className="text-5xl mb-4">🔍</span>
                <h3 className="text-lg font-semibold text-white mb-2">No components found</h3>
                <p className="text-gray-400 text-sm">Try adjusting your filters or search term.</p>
                <Button variant="outline" className="mt-6" onClick={resetFilters}>
                  Clear filters
                </Button>
              </div>
            )}

            {/* Components grid */}
            {!loading && !error && sorted.length > 0 && (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {sorted.map((comp, idx) => {
                  const gradient = GRADIENTS[idx % GRADIENTS.length] ?? GRADIENTS[0];
                  const initials = getInitials(comp.sellerName);
                  const price = formatPrice(comp.priceCents, comp.isFree);
                  const isFree = comp.isFree || comp.priceCents === 0;

                  return (
                    <div
                      key={comp.id}
                      className="group rounded-xl border border-gray-800 bg-gray-900 overflow-hidden hover:border-gray-700 transition-all"
                    >
                      {/* Preview */}
                      <div
                        className={`h-36 bg-gradient-to-br ${gradient} relative overflow-hidden flex items-center justify-center`}
                      >
                        <div className="grid grid-cols-3 gap-1.5 p-4 w-full">
                          {[...Array(6)].map((_, i) => (
                            <div
                              key={i}
                              className="h-4 rounded bg-white/10 backdrop-blur"
                              style={{ opacity: 0.4 + i * 0.1 }}
                            />
                          ))}
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                          <span className="text-sm font-medium">Preview ↗</span>
                        </div>
                      </div>

                      {/* Info */}
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-white text-sm">{comp.title}</h3>
                          <span
                            className={`text-sm font-bold ${
                              isFree ? "text-emerald-400" : "text-violet-400"
                            }`}
                          >
                            {price}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                          {comp.description}
                        </p>

                        {/* Author */}
                        <div className="flex items-center gap-2 mb-3">
                          <div className="h-6 w-6 rounded-full bg-violet-600/30 border border-violet-700/50 flex items-center justify-center text-xs font-bold text-violet-400">
                            {initials}
                          </div>
                          <span className="text-xs text-gray-500">{comp.sellerName ?? "Unknown"}</span>
                        </div>

                        {/* Badges */}
                        <div className="flex items-center gap-2 mb-3">
                          <Badge variant="secondary" className="text-xs py-0">
                            {formatFramework(comp.framework)}
                          </Badge>
                          {comp.categoryName && (
                            <Badge variant="default" className="text-xs py-0">
                              {comp.categoryName}
                            </Badge>
                          )}
                        </div>

                        {/* Downloads */}
                        {comp.purchasesCount > 0 && (
                          <div className="flex items-center gap-1 mb-4">
                            <span className="text-yellow-400 text-xs">★★★★★</span>
                            <span className="text-xs text-gray-500 ml-1">
                              ({comp.purchasesCount.toLocaleString()} purchases)
                            </span>
                          </div>
                        )}
                        {comp.purchasesCount === 0 && (
                          <div className="mb-4" />
                        )}

                        {/* Actions */}
                        <div className="flex gap-2">
                          <button className="flex-1 rounded-lg border border-gray-700 py-1.5 text-xs font-medium text-gray-300 hover:bg-gray-800 transition-colors">
                            Preview
                          </button>
                          <button
                            className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                              isFree
                                ? "bg-emerald-700/30 text-emerald-400 border border-emerald-700/50 hover:bg-emerald-700/50"
                                : "bg-violet-600 text-white hover:bg-violet-700"
                            }`}
                          >
                            {isFree ? "Download" : `Buy ${price}`}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="rounded-lg border border-gray-700 px-3 py-1.5 text-sm text-gray-400 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  ← Prev
                </button>
                {[...Array(Math.min(totalPages, 7))].map((_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                        currentPage === page
                          ? "bg-violet-600 text-white"
                          : "border border-gray-700 text-gray-400 hover:bg-gray-800"
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-gray-700 px-3 py-1.5 text-sm text-gray-400 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
