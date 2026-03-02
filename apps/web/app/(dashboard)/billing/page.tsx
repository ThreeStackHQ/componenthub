"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface CheckoutResponse {
  url?: string;
  error?: string;
}

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    description: "For individuals exploring the marketplace.",
    features: [
      "Browse all components",
      "Download free components",
      "Up to 3 component listings",
      "Basic analytics",
    ],
    cta: "Current plan",
    highlight: false,
  },
  {
    id: "pro",
    name: "Pro",
    price: "$29",
    period: "/ month",
    description: "For serious builders and sellers.",
    features: [
      "Everything in Free",
      "Unlimited component listings",
      "Advanced analytics & insights",
      "Priority marketplace placement",
      "Revenue dashboard",
      "Custom component preview",
    ],
    cta: "Upgrade to Pro",
    highlight: true,
  },
] as const;

export default function BillingPage(): React.JSX.Element {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentPlan = (session?.user as { plan?: string } | null)?.plan ?? "free";

  const handleUpgrade = async (planId: "pro"): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId }),
      });

      const data = (await res.json()) as CheckoutResponse;

      if (!res.ok || data.error) {
        throw new Error(data.error ?? "Failed to start checkout");
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Billing & Plans</h1>
        <p className="mt-1 text-gray-400">
          Manage your subscription and billing details.
        </p>
      </div>

      {/* Current plan banner */}
      <div className="mb-8 rounded-xl border border-gray-800 bg-gray-900 p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Current Plan</p>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-white capitalize">{currentPlan}</h2>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                  currentPlan === "pro"
                    ? "bg-violet-600/20 border-violet-700/50 text-violet-400"
                    : "bg-gray-800 border-gray-700 text-gray-400"
                }`}
              >
                {currentPlan === "pro" ? "✦ Pro" : "Free"}
              </span>
            </div>
            <p className="text-sm text-gray-400 mt-1">
              {currentPlan === "pro"
                ? "You have full access to all Pro features."
                : "Upgrade to unlock unlimited listings and advanced features."}
            </p>
          </div>
          {currentPlan === "pro" && (
            <a
              href="https://billing.stripe.com/p/login"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-gray-700 px-5 py-2.5 text-sm font-semibold text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
            >
              Manage Billing ↗
            </a>
          )}
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-700/50 bg-red-900/20 px-4 py-3 text-sm text-red-400">
          ⚠️ {error}
        </div>
      )}

      {/* Plans */}
      <div className="grid gap-6 sm:grid-cols-2">
        {PLANS.map((plan) => {
          const isCurrentPlan = currentPlan === plan.id;
          return (
            <div
              key={plan.id}
              className={`relative rounded-xl border p-6 transition-all ${
                plan.highlight
                  ? "border-violet-600/60 bg-violet-950/20 shadow-lg shadow-violet-900/20"
                  : "border-gray-800 bg-gray-900"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-6">
                  <span className="rounded-full bg-violet-600 px-3 py-1 text-xs font-semibold text-white">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="mb-4">
                <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-white">{plan.price}</span>
                  <span className="text-sm text-gray-400">{plan.period}</span>
                </div>
                <p className="mt-2 text-sm text-gray-400">{plan.description}</p>
              </div>

              <ul className="mb-6 space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-gray-300">
                    <span className="mt-0.5 text-emerald-400 shrink-0">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>

              {plan.id === "pro" ? (
                <button
                  onClick={() => void handleUpgrade("pro")}
                  disabled={loading || isCurrentPlan}
                  className={`w-full rounded-xl py-3 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    isCurrentPlan
                      ? "border border-violet-700/50 bg-violet-600/10 text-violet-400 cursor-default"
                      : "bg-violet-600 text-white hover:bg-violet-700 shadow-lg shadow-violet-900/30"
                  }`}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      Redirecting to Stripe...
                    </span>
                  ) : isCurrentPlan ? (
                    "✦ Current Plan"
                  ) : (
                    "Upgrade to Pro →"
                  )}
                </button>
              ) : (
                <button
                  disabled
                  className="w-full rounded-xl border border-gray-700 py-3 text-sm font-semibold text-gray-500 cursor-default"
                >
                  {isCurrentPlan ? "✓ Current Plan" : plan.cta}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* FAQ */}
      <div className="mt-10">
        <h2 className="text-lg font-semibold text-white mb-4">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {[
            {
              q: "Can I cancel anytime?",
              a: "Yes. Cancel your Pro subscription anytime from the billing portal and you won't be charged again.",
            },
            {
              q: "What payment methods do you accept?",
              a: "We accept all major credit and debit cards via Stripe. No PayPal at this time.",
            },
            {
              q: "Do I keep access after canceling?",
              a: "You'll retain Pro access until the end of your current billing period.",
            },
          ].map(({ q, a }) => (
            <div key={q} className="rounded-xl border border-gray-800 bg-gray-900 p-5">
              <p className="text-sm font-semibold text-white mb-1">{q}</p>
              <p className="text-sm text-gray-400">{a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Help link */}
      <p className="mt-8 text-center text-sm text-gray-500">
        Questions? <Link href="/marketplace" className="text-violet-400 hover:text-violet-300 underline">Browse the marketplace</Link> or contact support.
      </p>
    </div>
  );
}
