import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}): Promise<React.JSX.Element> {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-gray-950">
      {/* Sidebar */}
      <aside className="w-64 border-r border-gray-800 bg-gray-900 p-6">
        <div className="mb-8">
          <Link href="/" className="text-xl font-bold text-white">
            Component<span className="text-violet-500">Hub</span>
          </Link>
        </div>

        <nav className="space-y-1">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
          >
            📊 Dashboard
          </Link>
          <Link
            href="/dashboard/components"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
          >
            🧩 My Components
          </Link>
          <Link
            href="/dashboard/purchases"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
          >
            🛒 Purchases
          </Link>
          <Link
            href="/dashboard/billing"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
          >
            💳 Billing
          </Link>
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <div className="rounded-lg bg-gray-800 p-3">
            <p className="text-xs text-gray-400">Signed in as</p>
            <p className="text-sm font-medium text-white truncate">
              {session.user.email}
            </p>
            <span className="mt-1 inline-flex items-center rounded-full bg-violet-600/20 px-2 py-0.5 text-xs text-violet-400 border border-violet-700/50">
              {session.user.role}
            </span>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
