import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const stats = [
  { label: "Total Revenue", value: "$2,340", change: "+12% this month", icon: "💰", positive: true },
  { label: "Components Sold", value: "47", change: "+8 this week", icon: "🛒", positive: true },
  { label: "Active Components", value: "8", change: "2 in review", icon: "🧩", positive: null },
  { label: "Avg Rating", value: "4.8", change: "Based on 234 reviews", icon: "⭐", positive: null },
];

const recentSales = [
  {
    id: "1",
    component: "Dashboard Kit",
    buyer: "alex.m****@gmail.com",
    amount: "$29",
    date: "2 hours ago",
    status: "completed" as const,
  },
  {
    id: "2",
    component: "Auth Forms",
    buyer: "sarah.c****@hey.com",
    amount: "Free",
    date: "5 hours ago",
    status: "completed" as const,
  },
  {
    id: "3",
    component: "Settings Pages",
    buyer: "mike.j****@outlook.com",
    amount: "$22",
    date: "1 day ago",
    status: "completed" as const,
  },
  {
    id: "4",
    component: "Data Tables Pro",
    buyer: "priya.s****@proton.me",
    amount: "$19",
    date: "2 days ago",
    status: "refunded" as const,
  },
  {
    id: "5",
    component: "Dashboard Kit",
    buyer: "tom.w****@gmail.com",
    amount: "$29",
    date: "3 days ago",
    status: "completed" as const,
  },
];

const myComponents = [
  {
    id: "1",
    name: "Dashboard Kit",
    category: "Dashboard",
    framework: "Next.js",
    price: "$29",
    sales: 31,
    status: "Published" as const,
    gradient: "from-violet-600/30 to-blue-600/20",
    rating: 4.9,
  },
  {
    id: "2",
    name: "Auth Forms",
    category: "Forms",
    framework: "React",
    price: "Free",
    sales: 128,
    status: "Published" as const,
    gradient: "from-emerald-600/30 to-teal-600/20",
    rating: 4.8,
  },
  {
    id: "3",
    name: "Settings Pages",
    category: "Dashboard",
    framework: "Next.js",
    price: "$22",
    sales: 18,
    status: "Published" as const,
    gradient: "from-teal-600/30 to-green-600/20",
    rating: 4.6,
  },
  {
    id: "4",
    name: "Data Tables Pro",
    category: "Dashboard",
    framework: "React",
    price: "$19",
    sales: 24,
    status: "Published" as const,
    gradient: "from-orange-600/30 to-red-600/20",
    rating: 4.7,
  },
  {
    id: "5",
    name: "Chart Widgets",
    category: "Charts",
    framework: "React",
    price: "$39",
    sales: 0,
    status: "Draft" as const,
    gradient: "from-cyan-600/30 to-blue-600/20",
    rating: 0,
  },
  {
    id: "6",
    name: "Pricing Tables",
    category: "Marketing",
    framework: "React",
    price: "$12",
    sales: 0,
    status: "Draft" as const,
    gradient: "from-indigo-600/30 to-violet-600/20",
    rating: 0,
  },
];

const statusVariant = {
  Published: "success",
  Draft: "secondary",
} as const;

export default function DashboardPage(): React.JSX.Element {
  // Revenue chart bars (mock 30 days of data)
  const revenueData = [
    12, 18, 8, 24, 35, 42, 28, 55, 38, 62, 71, 45, 52, 67, 44, 78, 85, 60,
    72, 48, 90, 83, 67, 95, 78, 88, 102, 94, 115, 98,
  ];
  const maxRevenue = Math.max(...revenueData);

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Seller Dashboard</h1>
          <p className="mt-1 text-gray-400">Your component sales and analytics</p>
        </div>
        <Link
          href="/dashboard/upload"
          className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 transition-colors shadow-lg shadow-violet-900/30"
        >
          + Upload New Component
        </Link>
      </div>

      {/* Stats row */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5">
                <span>{stat.icon}</span>
                {stat.label}
              </CardDescription>
              <CardTitle className="text-2xl font-bold">{stat.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <p
                className={`text-xs ${
                  stat.positive === true
                    ? "text-emerald-400"
                    : stat.positive === false
                    ? "text-red-400"
                    : "text-gray-500"
                }`}
              >
                {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue chart */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Revenue (Last 30 Days)</CardTitle>
          <CardDescription>Daily earnings from component sales</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative h-48">
            {/* Gradient area chart using CSS */}
            <div className="absolute inset-0 flex items-end gap-px">
              {revenueData.map((val, i) => (
                <div
                  key={i}
                  className="flex-1 relative group"
                >
                  <div
                    className="w-full rounded-t bg-gradient-to-t from-violet-600 to-violet-400 opacity-70 group-hover:opacity-100 transition-opacity"
                    style={{ height: `${(val / maxRevenue) * 100}%` }}
                  />
                </div>
              ))}
            </div>
            {/* Gradient overlay */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-gray-900/50 to-transparent rounded" />
            {/* Y labels */}
            <div className="absolute right-0 top-0 bottom-0 flex flex-col justify-between text-right">
              <span className="text-xs text-gray-600">${maxRevenue}</span>
              <span className="text-xs text-gray-600">$0</span>
            </div>
          </div>
          <div className="mt-2 flex justify-between text-xs text-gray-600">
            <span>30 days ago</span>
            <span>Today</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Recent sales */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
            <CardDescription>Latest transactions from buyers</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Component
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Buyer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {recentSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-white">{sale.component}</div>
                      <div className="text-xs text-gray-500">{sale.date}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">{sale.buyer}</td>
                    <td className="px-6 py-4 text-sm font-medium text-white">{sale.amount}</td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={sale.status === "completed" ? "success" : "destructive"}
                      >
                        {sale.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* My Components */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">My Components</h2>
            <Link
              href="/dashboard/components"
              className="text-sm text-violet-400 hover:text-violet-300 transition-colors"
            >
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {myComponents.slice(0, 4).map((comp) => (
              <div
                key={comp.id}
                className="flex items-center gap-4 rounded-xl border border-gray-800 bg-gray-900 p-4 hover:border-gray-700 transition-all"
              >
                {/* Mini preview */}
                <div
                  className={`h-12 w-12 rounded-lg bg-gradient-to-br ${comp.gradient} flex-shrink-0`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm text-white truncate">{comp.name}</span>
                    <Badge variant={statusVariant[comp.status]}>{comp.status}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span>{comp.framework}</span>
                    <span>·</span>
                    <span>{comp.sales} sold</span>
                    {comp.rating > 0 && (
                      <>
                        <span>·</span>
                        <span>⭐ {comp.rating}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-sm text-white">{comp.price}</div>
                  <div className="flex gap-1 mt-1">
                    <button className="rounded px-2 py-0.5 text-xs text-gray-400 hover:text-white hover:bg-gray-800 transition-colors">
                      Edit
                    </button>
                    <button className="rounded px-2 py-0.5 text-xs text-red-500 hover:text-red-400 hover:bg-gray-800 transition-colors">
                      Del
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <Link
              href="/dashboard/upload"
              className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-gray-700 p-4 text-sm text-gray-500 hover:border-violet-700/50 hover:text-violet-400 transition-colors"
            >
              <span>+</span> Upload new component
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
