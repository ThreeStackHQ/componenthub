"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ComponentItem {
  id: string;
  name: string;
  author: string;
  authorInitials: string;
  framework: string;
  category: string;
  price: number | null;
  rating: number;
  ratingCount: number;
  gradient: string;
  description: string;
}

const MOCK_COMPONENTS: ComponentItem[] = [
  {
    id: "1",
    name: "Dashboard Kit",
    author: "Alex Rivera",
    authorInitials: "AR",
    framework: "Next.js",
    category: "Dashboard",
    price: 29,
    rating: 4.9,
    ratingCount: 312,
    gradient: "from-violet-600/40 to-blue-600/30",
    description: "Complete admin dashboard with sidebar, stats cards, and charts.",
  },
  {
    id: "2",
    name: "Auth Forms",
    author: "Sarah Chen",
    authorInitials: "SC",
    framework: "React",
    category: "Forms",
    price: null,
    rating: 4.8,
    ratingCount: 891,
    gradient: "from-emerald-600/40 to-teal-600/30",
    description: "Login, signup, forgot password forms with validation.",
  },
  {
    id: "3",
    name: "Data Tables Pro",
    author: "Mike Johnson",
    authorInitials: "MJ",
    framework: "React",
    category: "Dashboard",
    price: 19,
    rating: 4.7,
    ratingCount: 204,
    gradient: "from-orange-600/40 to-red-600/30",
    description: "Sortable, filterable, paginated data tables with bulk actions.",
  },
  {
    id: "4",
    name: "Chart Components",
    author: "Luna Park",
    authorInitials: "LP",
    framework: "Next.js",
    category: "Charts",
    price: 39,
    rating: 4.9,
    ratingCount: 156,
    gradient: "from-cyan-600/40 to-blue-600/30",
    description: "Line, bar, pie, and area charts with dark theme support.",
  },
  {
    id: "5",
    name: "Navigation Mega Menu",
    author: "Tom Wright",
    authorInitials: "TW",
    framework: "Remix",
    category: "Navigation",
    price: 15,
    rating: 4.6,
    ratingCount: 98,
    gradient: "from-pink-600/40 to-purple-600/30",
    description: "Responsive mega menu with dropdowns, mobile drawer, and animations.",
  },
  {
    id: "6",
    name: "E-commerce Cards",
    author: "Emma Davis",
    authorInitials: "ED",
    framework: "Next.js",
    category: "E-commerce",
    price: null,
    rating: 4.8,
    ratingCount: 445,
    gradient: "from-yellow-600/40 to-orange-600/30",
    description: "Product cards, cart previews, and checkout UI components.",
  },
  {
    id: "7",
    name: "Pricing Tables",
    author: "Chris Lee",
    authorInitials: "CL",
    framework: "React",
    category: "Marketing",
    price: 12,
    rating: 4.7,
    ratingCount: 267,
    gradient: "from-indigo-600/40 to-violet-600/30",
    description: "Conversion-optimized pricing tables with toggle and comparison.",
  },
  {
    id: "8",
    name: "Hero Sections",
    author: "Priya Sharma",
    authorInitials: "PS",
    framework: "React",
    category: "Marketing",
    price: null,
    rating: 4.9,
    ratingCount: 512,
    gradient: "from-rose-600/40 to-pink-600/30",
    description: "8 hero section variants with animations, CTAs, and gradient backgrounds.",
  },
  {
    id: "9",
    name: "Settings Pages",
    author: "James O'Brien",
    authorInitials: "JO",
    framework: "Next.js",
    category: "Dashboard",
    price: 22,
    rating: 4.6,
    ratingCount: 133,
    gradient: "from-teal-600/40 to-green-600/30",
    description: "Profile, billing, team, and notification settings pages.",
  },
  {
    id: "10",
    name: "Form Builder",
    author: "Nadia Koch",
    authorInitials: "NK",
    framework: "React",
    category: "Forms",
    price: 45,
    rating: 4.8,
    ratingCount: 78,
    gradient: "from-amber-600/40 to-yellow-600/30",
    description: "Drag-and-drop form builder with 20+ field types and validation.",
  },
  {
    id: "11",
    name: "Onboarding Flow",
    author: "Felix Müller",
    authorInitials: "FM",
    framework: "Next.js",
    category: "Marketing",
    price: 34,
    rating: 4.7,
    ratingCount: 190,
    gradient: "from-blue-600/40 to-indigo-600/30",
    description: "Multi-step onboarding wizard with progress tracking and confetti.",
  },
  {
    id: "12",
    name: "Sidebar Navigation",
    author: "Yuki Tanaka",
    authorInitials: "YT",
    framework: "Remix",
    category: "Navigation",
    price: null,
    rating: 4.9,
    ratingCount: 634,
    gradient: "from-purple-600/40 to-pink-600/30",
    description: "Collapsible sidebar with nested menus, badges, and user card.",
  },
];

const CATEGORIES = ["All", "Dashboard", "Forms", "Charts", "Navigation", "Marketing", "E-commerce"];
const FRAMEWORKS = ["All", "React", "Next.js", "Remix"];
const PRICE_FILTERS = ["All", "Free", "Paid"];
const SORT_OPTIONS = ["Popular", "Newest", "Price: Low", "Price: High"];

function StarRating({ rating }: { rating: number }): React.JSX.Element {
  return (
    <span className="text-yellow-400 text-xs">
      {"★".repeat(Math.floor(rating))}
      {rating % 1 >= 0.5 ? "½" : ""}
    </span>
  );
}

export default function MarketplacePage(): React.JSX.Element {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedFramework, setSelectedFramework] = useState("All");
  const [priceFilter, setPriceFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Popular");
  const [currentPage, setCurrentPage] = useState(1);

  const perPage = 9;

  const filtered = MOCK_COMPONENTS.filter((c) => {
    const matchSearch =
      search === "" ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());
    const matchCategory =
      selectedCategory === "All" || c.category === selectedCategory;
    const matchFramework =
      selectedFramework === "All" || c.framework === selectedFramework;
    const matchPrice =
      priceFilter === "All" ||
      (priceFilter === "Free" && c.price === null) ||
      (priceFilter === "Paid" && c.price !== null);
    return matchSearch && matchCategory && matchFramework && matchPrice;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "Popular") return b.ratingCount - a.ratingCount;
    if (sortBy === "Price: Low") return (a.price ?? 0) - (b.price ?? 0);
    if (sortBy === "Price: High") return (b.price ?? 99) - (a.price ?? 99);
    return 0;
  });

  const totalPages = Math.ceil(sorted.length / perPage);
  const paginated = sorted.slice((currentPage - 1) * perPage, currentPage * perPage);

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

            {/* Rating filter */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-300 uppercase tracking-wider">
                Min Rating
              </h3>
              <div className="space-y-2">
                {[4.5, 4.0, 3.5].map((r) => (
                  <label key={r} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      name="rating"
                      className="accent-violet-600"
                    />
                    <span className="text-sm text-gray-400 group-hover:text-white transition-colors">
                      {r}+ ⭐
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
                {filtered.length} component{filtered.length !== 1 ? "s" : ""} found
              </p>
            </div>

            {paginated.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <span className="text-5xl mb-4">🔍</span>
                <h3 className="text-lg font-semibold text-white mb-2">No components found</h3>
                <p className="text-gray-400 text-sm">Try adjusting your filters or search term.</p>
                <Button
                  variant="outline"
                  className="mt-6"
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("All");
                    setSelectedFramework("All");
                    setPriceFilter("All");
                    setCurrentPage(1);
                  }}
                >
                  Clear filters
                </Button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {paginated.map((comp) => (
                  <div
                    key={comp.id}
                    className="group rounded-xl border border-gray-800 bg-gray-900 overflow-hidden hover:border-gray-700 transition-all"
                  >
                    {/* Preview */}
                    <div
                      className={`h-36 bg-gradient-to-br ${comp.gradient} relative overflow-hidden flex items-center justify-center`}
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
                        <h3 className="font-semibold text-white text-sm">{comp.name}</h3>
                        <span
                          className={`text-sm font-bold ${
                            comp.price === null ? "text-emerald-400" : "text-violet-400"
                          }`}
                        >
                          {comp.price === null ? "Free" : `$${comp.price}`}
                        </span>
                      </div>

                      <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                        {comp.description}
                      </p>

                      {/* Author */}
                      <div className="flex items-center gap-2 mb-3">
                        <div className="h-6 w-6 rounded-full bg-violet-600/30 border border-violet-700/50 flex items-center justify-center text-xs font-bold text-violet-400">
                          {comp.authorInitials}
                        </div>
                        <span className="text-xs text-gray-500">{comp.author}</span>
                      </div>

                      {/* Badges */}
                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="secondary" className="text-xs py-0">
                          {comp.framework}
                        </Badge>
                        <Badge variant="default" className="text-xs py-0">
                          {comp.category}
                        </Badge>
                      </div>

                      {/* Rating */}
                      <div className="flex items-center gap-1 mb-4">
                        <StarRating rating={comp.rating} />
                        <span className="text-xs text-gray-500 ml-1">
                          {comp.rating} ({comp.ratingCount.toLocaleString()})
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button className="flex-1 rounded-lg border border-gray-700 py-1.5 text-xs font-medium text-gray-300 hover:bg-gray-800 transition-colors">
                          Preview
                        </button>
                        <button
                          className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                            comp.price === null
                              ? "bg-emerald-700/30 text-emerald-400 border border-emerald-700/50 hover:bg-emerald-700/50"
                              : "bg-violet-600 text-white hover:bg-violet-700"
                          }`}
                        >
                          {comp.price === null ? "Download" : `Buy $${comp.price}`}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="rounded-lg border border-gray-700 px-3 py-1.5 text-sm text-gray-400 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  ← Prev
                </button>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                      currentPage === i + 1
                        ? "bg-violet-600 text-white"
                        : "border border-gray-700 text-gray-400 hover:bg-gray-800"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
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
