import { auth } from "@/lib/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getUserTier } from "@/lib/tier";

export default async function DashboardPage(): Promise<React.JSX.Element> {
  const session = await auth();

  if (!session?.user) {
    return <div>Not authenticated</div>;
  }

  const tier = await getUserTier(session.user.id);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="mt-1 text-gray-400">
          Welcome back, {session.user.name ?? session.user.email}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Current Plan</CardDescription>
            <CardTitle className="flex items-center gap-2">
              <Badge variant={tier === "pro" ? "default" : "secondary"}>
                {tier === "pro" ? "Pro" : "Free"}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-400">
              {tier === "pro"
                ? "Unlimited access to all components"
                : "Upgrade to Pro for $9/mo"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Role</CardDescription>
            <CardTitle>
              <Badge variant="secondary">{session.user.role}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-400">
              {session.user.role === "seller"
                ? "You can publish and sell components"
                : "Become a seller to publish components"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Quick Actions</CardDescription>
            <CardTitle>Get Started</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-gray-400">
              Browse components, make purchases, or start selling.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
