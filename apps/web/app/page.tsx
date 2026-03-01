import Link from "next/link";

const stats = [
  { value: "500+", label: "Components" },
  { value: "2,000+", label: "Developers" },
  { value: "4.9/5", label: "Rating" },
  { value: "$0", label: "To Start" },
];

const features = [
  {
    icon: "🧩",
    title: "Ready-to-Use",
    description:
      "shadcn-compatible components that plug straight into your project. Copy, paste, ship.",
  },
  {
    icon: "⚡",
    title: "Framework Agnostic",
    description:
      "Built for React, Next.js, and Remix. Works with your stack out of the box.",
  },
  {
    icon: "🏷️",
    title: "One-time Purchase",
    description:
      "Buy once, own forever. No per-component subscriptions. Pay for what you need.",
  },
];

const categories = [
  { label: "Dashboard", icon: "📊" },
  { label: "Forms", icon: "📝" },
  { label: "Charts", icon: "📈" },
  { label: "Navigation", icon: "🗺️" },
  { label: "Marketing", icon: "📣" },
  { label: "E-commerce", icon: "🛒" },
];

const mockComponents = [
  {
    name: "Dashboard Kit",
    price: "$29",
    gradient: "from-violet-600/30 to-blue-600/30",
    rating: 4.9,
    sales: 312,
  },
  {
    name: "Auth Forms",
    price: "Free",
    gradient: "from-emerald-600/30 to-teal-600/30",
    rating: 4.8,
    sales: 891,
  },
  {
    name: "Data Tables",
    price: "$19",
    gradient: "from-orange-600/30 to-red-600/30",
    rating: 4.7,
    sales: 204,
  },
];

export default function HomePage(): React.JSX.Element {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Nav */}
      <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold">
            Component<span className="text-violet-500">Hub</span>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm text-gray-400">
            <Link href="/marketplace" className="hover:text-white transition-colors">
              Marketplace
            </Link>
            <Link href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </Link>
            <Link href="#features" className="hover:text-white transition-colors">
              Features
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden py-24 md:py-32">
        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-[600px] w-[600px] rounded-full bg-violet-600/10 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-700/50 bg-violet-600/10 px-4 py-1.5 text-sm text-violet-400">
              <span>✨</span>
              <span>The React Component Marketplace for Indie Hackers</span>
            </div>

            <h1 className="mb-6 max-w-4xl text-5xl font-bold tracking-tight md:text-7xl">
              shadcn meets TailwindUI,{" "}
              <span className="text-violet-400">but $9/month</span>
            </h1>

            <p className="mb-10 max-w-2xl text-xl text-gray-400">
              Buy and sell beautiful React components. Ready-to-use, framework-agnostic, and priced for indie hackers.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/marketplace"
                className="rounded-xl bg-violet-600 px-8 py-4 text-base font-semibold text-white hover:bg-violet-700 transition-colors shadow-lg shadow-violet-900/30"
              >
                Browse Marketplace →
              </Link>
              <Link
                href="/signup"
                className="rounded-xl border border-gray-700 px-8 py-4 text-base font-semibold text-gray-300 hover:bg-gray-800 hover:border-gray-600 transition-colors"
              >
                Sell Components
              </Link>
            </div>

            {/* Hero mockup */}
            <div className="mt-16 w-full max-w-4xl">
              <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6 shadow-2xl shadow-black/50">
                <div className="mb-4 flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500" />
                  <div className="h-3 w-3 rounded-full bg-yellow-500" />
                  <div className="h-3 w-3 rounded-full bg-green-500" />
                  <div className="ml-4 flex-1 rounded-md border border-gray-700 bg-gray-800 px-3 py-1 text-xs text-gray-500">
                    componenthub.threestack.io/marketplace
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  {mockComponents.map((comp) => (
                    <div
                      key={comp.name}
                      className="rounded-xl border border-gray-800 bg-gray-950 overflow-hidden"
                    >
                      <div
                        className={`h-28 bg-gradient-to-br ${comp.gradient} flex items-center justify-center`}
                      >
                        <div className="h-8 w-8 rounded-lg bg-white/10 backdrop-blur" />
                      </div>
                      <div className="p-3">
                        <p className="font-semibold text-sm text-white">{comp.name}</p>
                        <div className="mt-1 flex items-center justify-between">
                          <span className="text-xs text-violet-400">{comp.price}</span>
                          <span className="text-xs text-gray-500">⭐ {comp.rating}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-gray-800 bg-gray-900/50">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-white">{stat.value}</div>
                <div className="mt-1 text-sm text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-16 text-center">
            <h2 className="text-4xl font-bold text-white">
              Everything you need to{" "}
              <span className="text-violet-400">ship faster</span>
            </h2>
            <p className="mt-4 text-lg text-gray-400">
              Stop rebuilding the same components. Buy once, use everywhere.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-gray-800 bg-gray-900 p-8"
              >
                <div className="mb-4 text-4xl">{feature.icon}</div>
                <h3 className="mb-2 text-xl font-bold text-white">
                  {feature.title}
                </h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-900/30">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="mb-10 text-center text-2xl font-bold text-white">
            Browse by Category
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
            {categories.map((cat) => (
              <Link
                key={cat.label}
                href={`/marketplace?category=${cat.label.toLowerCase()}`}
                className="group flex flex-col items-center gap-3 rounded-xl border border-gray-800 bg-gray-900 p-6 text-center hover:border-violet-700/50 hover:bg-gray-800 transition-all"
              >
                <span className="text-3xl">{cat.icon}</span>
                <span className="text-sm font-medium text-gray-400 group-hover:text-white transition-colors">
                  {cat.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-16 text-center">
            <h2 className="text-4xl font-bold text-white">
              Simple, transparent pricing
            </h2>
            <p className="mt-4 text-lg text-gray-400">
              Start for free. Upgrade when you&apos;re ready.
            </p>
          </div>

          <div className="mx-auto grid max-w-3xl gap-8 md:grid-cols-2">
            {/* Free tier */}
            <div className="rounded-2xl border border-gray-800 bg-gray-900 p-8">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-white">Free</h3>
                <div className="mt-2 text-4xl font-bold text-white">
                  $0
                  <span className="text-lg font-normal text-gray-400">/mo</span>
                </div>
                <p className="mt-2 text-sm text-gray-400">Perfect to get started</p>
              </div>
              <ul className="mb-8 space-y-3 text-sm text-gray-300">
                {[
                  "Sell unlimited components",
                  "30% platform fee",
                  "Standard listing placement",
                  "Basic analytics",
                  "Community support",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="block w-full rounded-xl border border-gray-700 py-3 text-center text-sm font-semibold text-white hover:bg-gray-800 transition-colors"
              >
                Get Started Free
              </Link>
            </div>

            {/* Pro tier */}
            <div className="relative rounded-2xl border border-violet-600/50 bg-gray-900 p-8">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="rounded-full bg-violet-600 px-4 py-1 text-xs font-semibold text-white">
                  MOST POPULAR
                </span>
              </div>
              <div className="mb-6">
                <h3 className="text-xl font-bold text-white">Pro</h3>
                <div className="mt-2 text-4xl font-bold text-white">
                  $9
                  <span className="text-lg font-normal text-gray-400">/mo</span>
                </div>
                <p className="mt-2 text-sm text-gray-400">For serious sellers</p>
              </div>
              <ul className="mb-8 space-y-3 text-sm text-gray-300">
                {[
                  "Sell unlimited components",
                  "15% platform fee",
                  "Priority listing placement",
                  "Advanced analytics",
                  "Priority support",
                  "Custom storefront",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="text-violet-400">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="block w-full rounded-xl bg-violet-600 py-3 text-center text-sm font-semibold text-white hover:bg-violet-700 transition-colors shadow-lg shadow-violet-900/30"
              >
                Start Pro Trial
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="border-t border-gray-800 bg-gray-900/50 py-24">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-4xl font-bold text-white">
            Ready to ship{" "}
            <span className="text-violet-400">faster?</span>
          </h2>
          <p className="mt-4 text-lg text-gray-400">
            Join 2,000+ developers who already use ComponentHub to build and sell React components.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="rounded-xl bg-violet-600 px-8 py-4 text-base font-semibold text-white hover:bg-violet-700 transition-colors shadow-lg shadow-violet-900/30"
            >
              Sign Up — It&apos;s Free
            </Link>
            <Link
              href="/marketplace"
              className="rounded-xl border border-gray-700 px-8 py-4 text-base font-semibold text-gray-300 hover:bg-gray-800 transition-colors"
            >
              Browse Marketplace
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-10">
        <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <span>
            Component<span className="text-violet-400">Hub</span> © 2026 ThreeStack
          </span>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-gray-300 transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-gray-300 transition-colors">Terms</Link>
            <Link href="#" className="hover:text-gray-300 transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
